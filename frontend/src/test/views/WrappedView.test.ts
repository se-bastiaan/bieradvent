import { describe, it, expect, vi, beforeEach } from 'vitest';
import { reactive } from 'vue';
import { mount, flushPromises } from '@vue/test-utils';
import WrappedView from '@/views/WrappedView.vue';
import WrappedLockedState from '@/components/wrapped/WrappedLockedState.vue';
import WrappedStoryViewer from '@/components/wrapped/WrappedStoryViewer.vue';
import WrappedOverview from '@/components/wrapped/WrappedOverview.vue';
import { useAuthStore } from '@/stores/auth';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { mockBeers, mockUsers } from '../mocks/testData';
import type { Review } from '@/types';

const mockRoute = reactive<{ query: Record<string, string | undefined> }>({ query: {} });
const replaceMock = vi.fn((location: { query?: Record<string, string | undefined> }) => {
  mockRoute.query = { ...(location.query ?? {}) };
  return Promise.resolve();
});

const generateImageMock = vi.fn(() => Promise.resolve(new Blob(['png'], { type: 'image/png' })));
const downloadBlobMock = vi.fn();

vi.mock('@/services/wrappedShareImage', () => ({
  generateWrappedShareImage: (...args: unknown[]) => generateImageMock(...args),
  downloadBlob: (...args: unknown[]) => downloadBlobMock(...args),
}));

vi.mock('vue-router', () => ({
  useRoute: () => mockRoute,
  useRouter: () => ({ replace: replaceMock, push: vi.fn() }),
}));

const mountOptions = {
  global: {
    stubs: {
      RouterLink: {
        props: ['to'],
        template: '<a :href="to"><slot /></a>',
      },
    },
  },
};

function makeAllUserReviews(userId: string): Record<string, Review> {
  const map: Record<string, Review> = {};
  mockBeers.forEach((beer, idx) => {
    const day = String(idx + 1).padStart(2, '0');
    map[beer.id] = {
      id: `rev_u_${idx + 1}`,
      beer: beer.id,
      user: userId,
      userName: 'Tom Proever',
      score: idx === 0 ? 9.5 : 7.5,
      taste_aroma: idx < 3 ? 'Citrus, Hoppig' : '',
      created: `2026-12-${day}T18:00:00.000Z`,
      updated: `2026-12-${day}T18:00:00.000Z`,
    };
  });
  return map;
}

describe('WrappedView.vue', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockRoute.query = {};
    replaceMock.mockClear();
    generateImageMock.mockClear();
    downloadBlobMock.mockClear();
  });

  it('shows a loading state while fetching wrapped data', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;

    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];

    let resolveReviews: () => void = () => {};
    const reviewsStore = useReviewsStore();
    vi.spyOn(reviewsStore, 'fetchAllReviews').mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveReviews = resolve;
        }),
    );

    const wrapper = mount(WrappedView, mountOptions);
    expect(wrapper.text()).toContain('Jouw Wrapped wordt samengesteld');

    resolveReviews();
    await flushPromises();
    expect(wrapper.text()).not.toContain('Jouw Wrapped wordt samengesteld');
  });

  it('locks Wrapped when doors are unlocked but user has not reviewed all beers, showing both progress bars', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;

    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-25');
    beersStore.setForceWrapped(false);

    const reviewsStore = useReviewsStore();
    vi.spyOn(reviewsStore, 'fetchAllReviews').mockResolvedValue();
    // Only reviewed 20 of 24 beers
    const partial = makeAllUserReviews(mockUsers.user1.id);
    delete partial['beer_21'];
    delete partial['beer_22'];
    delete partial['beer_23'];
    delete partial['beer_24'];
    reviewsStore.userReviewsByBeer = partial;

    const wrapper = mount(WrappedView, mountOptions);
    await flushPromises();

    expect(wrapper.findComponent(WrappedLockedState).exists()).toBe(true);
    expect(wrapper.text()).toContain('24 / 24');
    expect(wrapper.text()).toContain('20 / 24');
    expect(wrapper.text()).toContain('Beoordeel nog 4 bieren');
  });

  it('allows admins to bypass the Wrapped lock gate', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.admin;

    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-05');
    beersStore.setForceWrapped(false);

    const reviewsStore = useReviewsStore();
    vi.spyOn(reviewsStore, 'fetchAllReviews').mockResolvedValue();

    const wrapper = mount(WrappedView, mountOptions);
    await flushPromises();

    expect(wrapper.findComponent(WrappedLockedState).exists()).toBe(false);
    expect(wrapper.findComponent(WrappedStoryViewer).exists()).toBe(true);
  });

  it('skips empty data slides dynamically and navigates via buttons and keyboard', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;

    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-25');

    const reviewsStore = useReviewsStore();
    vi.spyOn(reviewsStore, 'fetchAllReviews').mockResolvedValue();
    const userRevs = makeAllUserReviews(mockUsers.user1.id);
    // Remove all aroma tags and leave no other users' reviews
    Object.values(userRevs).forEach((r) => {
      r.taste_aroma = '';
    });
    reviewsStore.userReviewsByBeer = userRevs;
    const allByBeer: Record<string, Review[]> = {};
    Object.entries(userRevs).forEach(([beerId, rev]) => {
      allByBeer[beerId] = [rev];
    });
    reviewsStore.reviewsByBeer = allByBeer;

    const wrapper = mount(WrappedView, mountOptions);
    await flushPromises();

    const story = wrapper.findComponent(WrappedStoryViewer);
    expect(story.exists()).toBe(true);

    // Without aroma tags or other users, tasting-profile, punctuality, generosity, beer-buddy, and community slides are skipped
    const slides = (story.vm as unknown as { visibleSlides: string[] }).visibleSlides;
    expect(slides).not.toContain('tasting-profile');
    expect(slides).not.toContain('punctuality');
    expect(slides).not.toContain('generosity');
    expect(slides).not.toContain('beer-buddy');

    // Personal-first story arc without redundant overview:
    // Intro -> Act 1 Chapter -> Taste Verdict -> Top 5 -> Lowest Rated -> Beer Age -> Act 2 Chapter -> Streak -> Daily Pace -> Earliest -> Summary
    expect(slides).not.toContain('overview');
    expect(slides).not.toContain('chapter-group');
    expect(slides).toEqual([
      'intro',
      'chapter-taste',
      'act-taste',
      'top-five',
      'lowest-rated',
      'beer-age',
      'chapter-journey',
      'advent-streak',
      'daily-pace',
      'earliest-beer',
      'summary',
    ]);

    // Click Start CTA on intro slide -> moves to Hoofdstuk 1 Chapter Opener
    await wrapper.find('button.btn-primary').trigger('click');
    expect(wrapper.text()).toContain('Hoofdstuk 1 · Jouw Smaak');
    expect(wrapper.text()).toContain('jouw smaak');

    // Keyboard ArrowLeft returns to intro
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    await flushPromises();
    expect(wrapper.text()).toContain('Start jouw Wrapped');
  });

  it('renders complete Overview Mode without bogus generosity card when no_data and supports sharing', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;

    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-25');

    const reviewsStore = useReviewsStore();
    vi.spyOn(reviewsStore, 'fetchAllReviews').mockResolvedValue();
    const userRevs = makeAllUserReviews(mockUsers.user1.id);
    reviewsStore.userReviewsByBeer = userRevs;
    const allByBeer: Record<string, Review[]> = {};
    Object.entries(userRevs).forEach(([beerId, rev]) => {
      allByBeer[beerId] = [rev];
    });
    reviewsStore.reviewsByBeer = allByBeer;

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const wrapper = mount(WrappedView, mountOptions);
    await flushPromises();

    // Switch to Overview tab
    const overviewTab = wrapper.findAll('button[role="tab"]')[1];
    await overviewTab.trigger('click');

    const overview = wrapper.findComponent(WrappedOverview);
    expect(overview.exists()).toBe(true);
    expect(overview.text()).toContain('Jouw Smaak');
    expect(overview.text()).toContain('Jouw Reis');
    expect(overview.text()).toContain('Jouw top 5 bieren');
    expect(overview.text()).toContain('De tegenvaller');
    expect(overview.text()).toContain('Jouw smaakprofiel');
    // Generosity must not render when there are no other reviewers
    expect(overview.text()).not.toContain('Jij vs. de rest');

    // Share button generates and downloads PNG image on desktop fallback
    const shareBtn = overview.findAll('button').find((b) => b.text().includes('Deel jouw Wrapped'));
    expect(shareBtn).toBeDefined();
    await shareBtn!.trigger('click');
    await flushPromises();

    expect(generateImageMock).toHaveBeenCalledTimes(1);
    expect(downloadBlobMock).toHaveBeenCalledTimes(1);
    expect(overview.text()).toContain('Afbeelding opgeslagen!');

    // Secondary button copies plain-text summary with #1 beer
    const copyBtn = overview.findAll('button').find((b) => b.text().includes('Kopieer tekst'));
    expect(copyBtn).toBeDefined();
    await copyBtn!.trigger('click');
    await flushPromises();

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0][0]).toContain('#1 Bier: Advent Bier #1 (9,5)');
    expect(overview.text()).toContain('Tekst gekopieerd!');
  });

  it('restores slide and overview mode from URL query params and syncs slide changes via router.replace', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;

    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-25');

    const reviewsStore = useReviewsStore();
    vi.spyOn(reviewsStore, 'fetchAllReviews').mockResolvedValue();
    const userRevs = makeAllUserReviews(mockUsers.user1.id);
    reviewsStore.userReviewsByBeer = userRevs;
    const allByBeer: Record<string, Review[]> = {};
    Object.entries(userRevs).forEach(([beerId, rev]) => {
      allByBeer[beerId] = [rev];
    });
    reviewsStore.reviewsByBeer = allByBeer;

    // 1. Direct return to a specific slide via ?slide=lowest-rated
    mockRoute.query = { slide: 'lowest-rated' };
    const wrapper = mount(WrappedView, mountOptions);
    await flushPromises();

    expect(wrapper.text()).toContain('Elke proever heeft een grens.');

    // Advancing to the next slide updates the URL query via router.replace
    await wrapper.find('button[aria-label="Volgende kaart"]').trigger('click');
    expect(replaceMock).toHaveBeenCalledWith({ query: { slide: 'tasting-profile' } });

    // 2. Switching to Overview updates URL to ?view=overview
    const overviewTab = wrapper.findAll('button[role="tab"]')[1];
    await overviewTab.trigger('click');
    expect(replaceMock).toHaveBeenLastCalledWith({ query: { view: 'overview' } });
    expect(wrapper.findComponent(WrappedOverview).exists()).toBe(true);
  });
});
