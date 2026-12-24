import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import DOMPurify from 'dompurify';
import BeerDetailView from '@/views/BeerDetailView.vue';
import { useBeersStore } from '@/stores/beers';
import { useAuthStore } from '@/stores/auth';
import { useReviewsStore } from '@/stores/reviews';
import { authService } from '@/services/auth';
import { brandConfig } from '@/services/brand';
import { mockBeers } from '../mocks/testData';

let mockRouteParams = { day: '5' };
vi.mock('vue-router', () => ({
  useRoute: () => ({ params: mockRouteParams }),
}));

describe('BeerDetailView.vue', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockRouteParams = { day: '5' };
  });

  function mountView(props = { day: '5' }, customBeers?: typeof mockBeers) {
    const beersStore = useBeersStore();
    beersStore.beers = (customBeers || mockBeers).map((b) => ({ ...b }));
    vi.spyOn(beersStore, 'fetchBeers').mockResolvedValue();

    const reviewsStore = useReviewsStore();
    vi.spyOn(reviewsStore, 'fetchUserReviews').mockResolvedValue();
    vi.spyOn(reviewsStore, 'fetchReviewsForBeer').mockResolvedValue();
    vi.spyOn(reviewsStore, 'fetchReviewersForBeer').mockResolvedValue();

    return mount(BeerDetailView, {
      props,
      global: {
        stubs: {
          BeerSpecsBadge: {
            props: ['beer'],
            template: '<div class="specs-stub" />',
          },
          BlindReviewPrompt: {
            template: '<div class="blind-prompt-stub" />',
          },
          ReviewForm: {
            name: 'ReviewForm',
            emits: ['submitted'],
            template: '<div class="review-form-stub" />',
          },
          CommunityScoreCard: {
            template: '<div class="score-card-stub" />',
          },
          ReviewList: {
            template: '<div class="review-list-stub" />',
          },
          WrappedHero: {
            template: '<div class="wrapped-hero-stub" />',
          },
        },
      },
    });
  }

  it('renders locked card screen for regular user when beer is locked', async () => {
    const beersStore = useBeersStore();
    // Simulate before Dec 5
    beersStore.setSimulatedDate('2026-12-01');

    const authStore = useAuthStore();
    authStore.user = null; // Unauthenticated regular user

    const wrapper = mountView({ day: '5' });
    await new Promise((r) => setTimeout(r, 0));

    expect(wrapper.text()).toContain('Dag 5 is vergrendeld');
    expect(wrapper.text()).toContain('Nog Even Geduld');
    // Does NOT render beer name or admin preview banner
    expect(wrapper.text()).not.toContain(mockBeers[4].name);
    expect(wrapper.text()).not.toContain('Admin Voorvertoning');
  });

  it('shows the correct day number on the locked screen when opened by PocketBase beer ID', async () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-01');

    const authStore = useAuthStore();
    authStore.user = null;

    // mockBeers[14] has id 'beer_15' and unlock_date '2026-12-15'
    const wrapper = mountView({ day: mockBeers[14].id });
    await new Promise((r) => setTimeout(r, 0));

    expect(wrapper.text()).toContain('Dag 15 is vergrendeld');
    expect(wrapper.text()).toContain('15 / 24');
    expect(wrapper.text()).not.toContain('Dag 1 is vergrendeld');
  });

  it('renders full beer details when beer is unlocked', async () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-10'); // Dec 5 is unlocked

    const authStore = useAuthStore();
    authStore.user = null;

    const wrapper = mountView({ day: '5' });
    await new Promise((r) => setTimeout(r, 0));

    expect(wrapper.text()).toContain(mockBeers[4].name);
    expect(wrapper.text()).toContain(mockBeers[4].brewery);
    expect(wrapper.text()).not.toContain('Admin Voorvertoning');
    expect(wrapper.text()).not.toContain('is vergrendeld');

    // Untappd Action Button
    const untappdLink = wrapper.find('a[aria-label="Bekijk dit bier op Untappd"]');
    expect(untappdLink.exists()).toBe(true);
    expect(untappdLink.text()).toContain('Zoek op Untappd');
    const expectedQuery = encodeURIComponent(`${mockBeers[4].brewery} ${mockBeers[4].name}`);
    expect(untappdLink.attributes('href')).toBe(`https://untappd.com/search?q=${expectedQuery}`);
    expect(untappdLink.attributes('target')).toBe('_blank');
    expect(untappdLink.attributes('rel')).toBe('noopener noreferrer');
  });

  it('allows admin to preview locked beer with Admin Preview banner', async () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-01'); // Day 5 is locked!

    const authStore = useAuthStore();
    authStore.user = { id: 'admin1', email: 'admin@example.com', name: 'Admin', role: 'admin' };

    const wrapper = mountView({ day: '5' });
    await new Promise((r) => setTimeout(r, 0));

    // Admin CAN see the locked beer details
    expect(wrapper.text()).toContain(mockBeers[4].name);
    expect(wrapper.text()).toContain(mockBeers[4].brewery);
    // Shows Admin Preview banner and link to edit
    expect(wrapper.text()).toContain('Admin Voorvertoning');
    expect(wrapper.text()).toContain('Bewerken in Beheer');
    expect(wrapper.text()).not.toContain('is vergrendeld');
  });

  it('shows multi-beer tabs for admin on locked day with multiple beers', async () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-01'); // Locked

    // Add a second beer for day 5
    const extraBeer = {
      ...mockBeers[4],
      id: 'beer_05_bonus',
      name: 'Bonus Winter Ale',
      unlock_date: '2026-12-05T00:00:00.000Z',
    };
    const allBeers = [...mockBeers, extraBeer];
    const authStore = useAuthStore();
    authStore.user = { id: 'admin1', email: 'admin@example.com', name: 'Admin', role: 'admin' };

    mockRouteParams = { day: '5' };
    const wrapper = mountView({ day: '5' }, allBeers);
    await new Promise((r) => setTimeout(r, 0));

    // Both beers appear in the tabs for admin
    expect(wrapper.text()).toContain(mockBeers[4].name);
    expect(wrapper.text()).toContain('Bonus Winter Ale');
  });

  it('renders rich-text Bierverhaal with rich-text-content class and trims edge spacer paragraphs', async () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-10');

    const authStore = useAuthStore();
    authStore.user = null;

    const sanitizeSpy = vi.spyOn(DOMPurify, 'sanitize');

    const storyHtml = [
      '<p>&nbsp;</p>',
      '<h2>Het Welkomstbier</h2>',
      '<p>Welkom bij de <strong>Egel Bier Adventbox</strong>!</p>',
      '<p>&nbsp;</p>',
      '<h3>Dag 1: P&eacute;lican Blonde</h3>',
      '<p><strong>De Schenktip</strong><br>Drink op <em>6 tot 8 &deg;C</em>.</p>',
      '<p>&nbsp;</p>',
      '<p><br></p>',
    ].join('');

    const customBeers = mockBeers.map((b, idx) =>
      idx === 4 ? { ...b, description: storyHtml } : { ...b },
    );

    const wrapper = mountView({ day: '5' }, customBeers);
    await new Promise((r) => setTimeout(r, 0));

    expect(sanitizeSpy).toHaveBeenCalledWith(storyHtml);

    const storyContainer = wrapper.find('.rich-text-content');
    expect(storyContainer.exists()).toBe(true);
    expect(storyContainer.find('h2').text()).toBe('Het Welkomstbier');
    expect(storyContainer.find('h3').text()).toContain('Pélican Blonde');
    expect(storyContainer.find('strong').text()).toBe('Egel Bier Adventbox');
    expect(storyContainer.find('em').text()).toContain('6 tot 8 °C');

    // Leading and trailing empty paragraphs are stripped, while mid-story structure remains
    const children = Array.from(storyContainer.element.children);
    expect(children[0].tagName).toBe('H2');
    expect(children[children.length - 1].tagName).toBe('P');
    expect(children[children.length - 1].textContent).toContain('De Schenktip');
  });

  it('fetches score-free reviewer previews when authenticated user has not reviewed yet', async () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-10');

    const authStore = useAuthStore();
    authStore.user = { id: 'user1', email: 'user1@example.com', name: 'Jan', role: 'user' };
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

    const wrapper = mountView({ day: '5' });
    const reviewsStore = useReviewsStore();
    await new Promise((r) => setTimeout(r, 0));

    expect(reviewsStore.fetchReviewersForBeer).toHaveBeenCalledWith(mockBeers[4].id);
    expect(reviewsStore.fetchReviewsForBeer).not.toHaveBeenCalled();
    expect(wrapper.find('.blind-prompt-stub').exists()).toBe(true);
  });

  it('shows error retry state when beersStore fails to load instead of locked screen', async () => {
    const beersStore = useBeersStore();
    beersStore.beers = [];
    beersStore.error = 'Netwerkfout';
    vi.spyOn(beersStore, 'fetchBeers').mockResolvedValue();
    vi.spyOn(beersStore, 'getBeerByDay').mockResolvedValue(null);

    const wrapper = mountView({ day: '5' }, []);
    beersStore.error = 'Netwerkfout';
    await new Promise((r) => setTimeout(r, 0));

    expect(wrapper.text()).toContain('Kon het bier niet laden');
    expect(wrapper.text()).toContain('Opnieuw proberen');
  });

  it('reloads full beer record when cached entry is a locked stub and shows review error alert', async () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-10');

    const authStore = useAuthStore();
    authStore.user = { id: 'user1', email: 'user1@example.com', name: 'Jan', role: 'user' };
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

    const stubBeer = { id: mockBeers[4].id, unlock_date: mockBeers[4].unlock_date } as never;
    const getOneSpy = vi.spyOn(beersStore, 'getBeerById').mockResolvedValue(mockBeers[4]);

    const wrapper = mountView({ day: '5' }, [stubBeer]);
    const reviewsStore = useReviewsStore();
    reviewsStore.beerReviewsError = 'Kon proevers niet ophalen';
    await new Promise((r) => setTimeout(r, 0));

    expect(getOneSpy).toHaveBeenCalledWith(mockBeers[4].id);
    expect(wrapper.text()).toContain(mockBeers[4].name);
    expect(wrapper.text()).toContain('Kon proevers niet ophalen');
  });

  it('bounds the day switcher to known beers for 12-day, 25-day, and non-contiguous calendars', async () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-25');
    const authStore = useAuthStore();
    authStore.user = null;

    // 12-day calendar: day 5 shows 5 / 12; day 12 hides next arrow
    const twelveWrapper = mountView({ day: '5' }, mockBeers.slice(0, 12));
    await new Promise((r) => setTimeout(r, 0));
    expect(twelveWrapper.text()).toContain('5 / 12');
    expect(twelveWrapper.find('a[aria-label="Volgende dag"]').attributes('href')).toBe(
      '/beer/beer_06',
    );

    const lastTwelveWrapper = mountView({ day: '12' }, mockBeers.slice(0, 12));
    await new Promise((r) => setTimeout(r, 0));
    expect(lastTwelveWrapper.text()).toContain('12 / 12');
    expect(lastTwelveWrapper.find('a[aria-label="Volgende dag"]').exists()).toBe(false);

    // 25-day calendar: day 24 links forward to beer_25
    const twentyFiveBeers = [
      ...mockBeers,
      { ...mockBeers[23], id: 'beer_25', name: 'Bonus Kerstbier', unlock_date: '2026-12-25' },
    ];
    const day24Wrapper = mountView({ day: '24' }, twentyFiveBeers);
    await new Promise((r) => setTimeout(r, 0));
    expect(day24Wrapper.text()).toContain('24 / 25');
    expect(day24Wrapper.find('a[aria-label="Volgende dag"]').attributes('href')).toBe(
      '/beer/beer_25',
    );

    // Non-contiguous calendar (Dec 13–24): Dec 13 is 1 / 12 with next /beer/beer_14 and no prev link
    const lateWrapper = mountView({ day: '13' }, mockBeers.slice(12, 24));
    await new Promise((r) => setTimeout(r, 0));
    expect(lateWrapper.text()).toContain('1 / 12');
    expect(lateWrapper.find('a[aria-label="Vorige dag"]').exists()).toBe(false);
    expect(lateWrapper.find('a[aria-label="Volgende dag"]').attributes('href')).toBe(
      '/beer/beer_14',
    );

    // Cross-month calendar (Nov 30 + Dec 1–12): unmatched day 15 shows Dag 15 and hides both arrows
    const crossMonthBeers = [
      { ...mockBeers[0], id: 'beer_nov30', unlock_date: '2026-11-30' },
      ...mockBeers.slice(0, 12),
    ];
    const unmatchedWrapper = mountView({ day: '15' }, crossMonthBeers);
    await new Promise((r) => setTimeout(r, 0));
    expect(unmatchedWrapper.text()).toContain('Dag 15');
    expect(unmatchedWrapper.find('a[aria-label="Vorige dag"]').exists()).toBe(false);
    expect(unmatchedWrapper.find('a[aria-label="Volgende dag"]').exists()).toBe(false);
  });

  it('keeps beers on the same day number in different months separate in navigation and tabs', async () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2027-01-05');
    const authStore = useAuthStore();
    authStore.user = null;

    const dec1 = {
      ...mockBeers[0],
      id: 'dec_01',
      name: 'December First Beer',
      unlock_date: '2026-12-01',
    };
    const jan1 = {
      ...mockBeers[1],
      id: 'jan_01',
      name: 'January First Beer',
      unlock_date: '2027-01-01',
    };

    const wrapper = mountView({ day: 'dec_01' }, [dec1, jan1]);
    await new Promise((r) => setTimeout(r, 0));

    expect(wrapper.text()).toContain('1 / 2');
    expect(wrapper.find('a[aria-label="Volgende dag"]').attributes('href')).toBe('/beer/jan_01');
    expect(wrapper.text()).not.toContain('January First Beer');
  });

  it('automatically unlocks a locked beer view when effectiveDate advances', async () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-01');
    const authStore = useAuthStore();
    authStore.user = null;

    const wrapper = mountView({ day: '5' });
    await new Promise((r) => setTimeout(r, 0));
    expect(wrapper.text()).toContain('Dag 5 is vergrendeld');

    beersStore.setSimulatedDate('2026-12-05');
    await wrapper.vm.$nextTick();
    await new Promise((r) => setTimeout(r, 0));
    expect(wrapper.text()).toContain(mockBeers[4].name);
  });

  it('shows WrappedHero only right after submitting the final review, not when merely visiting a beer', async () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-24');

    const authStore = useAuthStore();
    authStore.user = {
      id: 'u1',
      name: 'Jan',
      email: 'jan@example.com',
      role: 'user',
    } as never;
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

    const reviewsStore = useReviewsStore();
    for (const b of mockBeers.slice(0, 23)) {
      reviewsStore.userReviewsByBeer[b.id] = {
        id: `r_${b.id}`,
        beer: b.id,
        user: 'u1',
        userName: 'Jan',
        score: 8,
        created: '2026-12-24T10:00:00Z',
        updated: '2026-12-24T10:00:00Z',
      };
    }

    const wrapper = mountView({ day: '24' });
    await new Promise((r) => setTimeout(r, 0));

    // Before rating beer 24, WrappedHero is hidden
    expect(wrapper.find('.wrapped-hero-stub').exists()).toBe(false);

    // Rate the final beer and emit submitted({ isFirstReview: true })
    reviewsStore.userReviewsByBeer['beer_24'] = {
      id: 'r_beer_24',
      beer: 'beer_24',
      user: 'u1',
      userName: 'Jan',
      score: 9,
      created: '2026-12-24T12:00:00Z',
      updated: '2026-12-24T12:00:00Z',
    };
    wrapper.findComponent({ name: 'ReviewForm' }).vm.$emit('submitted', { isFirstReview: true });
    await wrapper.vm.$nextTick();
    await new Promise((r) => setTimeout(r, 0));

    const anchor = wrapper.find('#community-score-anchor');
    expect(anchor.find('.wrapped-hero-stub').exists()).toBe(true);
    expect(anchor.find('.score-card-stub').exists()).toBe(true);

    // Visiting a beer when already completed does NOT show WrappedHero
    const revisited = mountView({ day: '5' });
    await new Promise((r) => setTimeout(r, 0));
    expect(revisited.find('.wrapped-hero-stub').exists()).toBe(false);
  });

  it('does not show WrappedHero after final review when wrapped is disabled in brandConfig', async () => {
    brandConfig.wrapped = false;
    try {
      const beersStore = useBeersStore();
      beersStore.setSimulatedDate('2026-12-24');

      const authStore = useAuthStore();
      authStore.user = {
        id: 'u1',
        name: 'Jan',
        email: 'jan@example.com',
        role: 'user',
      } as never;
      vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

      const reviewsStore = useReviewsStore();
      for (const b of mockBeers.slice(0, 23)) {
        reviewsStore.userReviewsByBeer[b.id] = {
          id: `r_${b.id}`,
          beer: b.id,
          user: 'u1',
          userName: 'Jan',
          score: 8,
          created: '2026-12-24T10:00:00Z',
          updated: '2026-12-24T10:00:00Z',
        };
      }

      const wrapper = mountView({ day: '24' });
      await new Promise((r) => setTimeout(r, 0));

      reviewsStore.userReviewsByBeer['beer_24'] = {
        id: 'r_beer_24',
        beer: 'beer_24',
        user: 'u1',
        userName: 'Jan',
        score: 9,
        created: '2026-12-24T12:00:00Z',
        updated: '2026-12-24T12:00:00Z',
      };
      wrapper.findComponent({ name: 'ReviewForm' }).vm.$emit('submitted', { isFirstReview: true });
      await wrapper.vm.$nextTick();
      await new Promise((r) => setTimeout(r, 0));

      expect(wrapper.find('.wrapped-hero-stub').exists()).toBe(false);
      expect(wrapper.find('.score-card-stub').exists()).toBe(true);
    } finally {
      brandConfig.wrapped = true;
    }
  });
});
