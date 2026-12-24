import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import ReviewForm from '@/components/ReviewForm.vue';
import { useAuthStore } from '@/stores/auth';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { useToast } from '@/composables/useToast';
import { authService } from '@/services/auth';
import { brandConfig } from '@/services/brand';
import { mockBeers, mockUsers, mockReviews } from '../mocks/testData';

vi.mock('vue-router', () => ({
  useRoute: () => ({ fullPath: '/beer/beer_01' }),
}));

vi.mock('@/services/motion', () => ({
  prefersReducedMotion: () => true,
  triggerConfetti: vi.fn().mockResolvedValue(undefined),
}));

const mountOptions = {
  global: {
    stubs: {
      RouterLink: {
        props: ['to'],
        template: '<a :data-to="JSON.stringify(to)"><slot /></a>',
      },
    },
  },
};

describe('ReviewForm.vue', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    const { toasts, dismissToast } = useToast();
    toasts.value.forEach((item) => dismissToast(item.id));
  });

  it('shows login callout preserving fullPath redirect when unauthenticated', () => {
    const authStore = useAuthStore();
    authStore.user = null;
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(false);

    const wrapper = mount(ReviewForm, {
      ...mountOptions,
      props: { beerId: 'beer_01', beerDay: 1 },
    });

    expect(wrapper.text()).toContain('Log in om te beoordelen');
    const link = wrapper.find('a');
    expect(link.attributes('data-to')).toContain('"/login"');
    expect(link.attributes('data-to')).toContain('/beer/beer_01');
  });

  it('toggles aroma tags with aria-pressed and submits a first review', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

    const reviewsStore = useReviewsStore();
    const submitSpy = vi
      .spyOn(reviewsStore, 'submitReview')
      .mockResolvedValue({ success: true, review: mockReviews[0] });

    const wrapper = mount(ReviewForm, {
      ...mountOptions,
      props: { beerId: 'beer_01', beerDay: 1 },
    });

    const citrusBtn = wrapper.findAll('button').find((b) => b.text().includes('Citrus'));
    expect(citrusBtn).toBeDefined();
    expect(citrusBtn!.attributes('aria-pressed')).toBe('false');

    await citrusBtn!.trigger('click');
    expect(citrusBtn!.attributes('aria-pressed')).toBe('true');

    await wrapper.find('textarea').setValue('Heerlijk winterbier');
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    expect(submitSpy).toHaveBeenCalledWith({
      beerId: 'beer_01',
      score: 8,
      comment: 'Heerlijk winterbier',
      taste_aroma: '🍋 Citrus',
    });
    expect(wrapper.emitted('submitted')?.[0]).toEqual([{ isFirstReview: true }]);
  });

  it('prefills existing review and emits isFirstReview: false on update', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

    const reviewsStore = useReviewsStore();
    reviewsStore.userReviewsByBeer = {
      beer_01: { ...mockReviews[0], user: mockUsers.user1.id, score: 9.0, comment: 'Top!' },
    };
    vi.spyOn(reviewsStore, 'submitReview').mockResolvedValue({
      success: true,
      review: mockReviews[0],
    });

    const wrapper = mount(ReviewForm, {
      ...mountOptions,
      props: { beerId: 'beer_01', beerDay: 1 },
    });
    await flushPromises();

    expect(wrapper.text()).toContain('Beoordeling bewerken');
    expect((wrapper.find('textarea').element as HTMLTextAreaElement).value).toBe('Top!');

    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    expect(wrapper.emitted('submitted')?.[0]).toEqual([{ isFirstReview: false }]);
  });

  it('shows the Wrapped unlocked toast when the final beer review completes the advent', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

    const beersStore = useBeersStore();
    beersStore.beers = mockBeers.map((b) => ({ ...b }));
    beersStore.setSimulatedDate('2026-12-24');

    const reviewsStore = useReviewsStore();
    for (const b of beersStore.beers.slice(0, 23)) {
      reviewsStore.userReviewsByBeer[b.id] = {
        id: `r_${b.id}`,
        beer: b.id,
        user: mockUsers.user1.id,
        userName: mockUsers.user1.name,
        score: 8,
        created: '2026-12-24T10:00:00Z',
        updated: '2026-12-24T10:00:00Z',
      };
    }
    vi.spyOn(reviewsStore, 'submitReview').mockImplementation(async () => {
      const saved = {
        ...mockReviews[0],
        id: 'r_beer_24',
        beer: 'beer_24',
        user: mockUsers.user1.id,
      };
      reviewsStore.userReviewsByBeer['beer_24'] = saved;
      return { success: true, review: saved };
    });

    const wrapper = mount(ReviewForm, {
      ...mountOptions,
      props: { beerId: 'beer_24', beerDay: 24 },
    });

    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    const { toasts } = useToast();
    expect(toasts.value.some((t) => t.message.includes('Advent Wrapped staat klaar'))).toBe(true);
    expect(wrapper.emitted('submitted')?.[0]).toEqual([{ isFirstReview: true }]);
  });

  it('shows the regular saved toast on final beer review when wrapped is disabled in brandConfig', async () => {
    brandConfig.wrapped = false;
    try {
      const authStore = useAuthStore();
      authStore.user = mockUsers.user1;
      vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);

      const beersStore = useBeersStore();
      beersStore.beers = mockBeers.map((b) => ({ ...b }));
      beersStore.setSimulatedDate('2026-12-24');

      const reviewsStore = useReviewsStore();
      for (const b of beersStore.beers.slice(0, 23)) {
        reviewsStore.userReviewsByBeer[b.id] = {
          id: `r_${b.id}`,
          beer: b.id,
          user: mockUsers.user1.id,
          userName: mockUsers.user1.name,
          score: 8,
          created: '2026-12-24T10:00:00Z',
          updated: '2026-12-24T10:00:00Z',
        };
      }
      vi.spyOn(reviewsStore, 'submitReview').mockImplementation(async () => {
        const saved = {
          ...mockReviews[0],
          id: 'r_beer_24',
          beer: 'beer_24',
          user: mockUsers.user1.id,
        };
        reviewsStore.userReviewsByBeer['beer_24'] = saved;
        return { success: true, review: saved };
      });

      const { toasts } = useToast();
      toasts.value = [];

      const wrapper = mount(ReviewForm, {
        ...mountOptions,
        props: { beerId: 'beer_24', beerDay: 24 },
      });

      await wrapper.find('form').trigger('submit.prevent');
      await flushPromises();

      expect(toasts.value.some((t) => t.message.includes('Advent Wrapped staat klaar'))).toBe(
        false,
      );
      expect(toasts.value.some((t) => t.message.includes('Beoordeling opgeslagen'))).toBe(true);
      expect(wrapper.emitted('submitted')?.[0]).toEqual([{ isFirstReview: true }]);
    } finally {
      brandConfig.wrapped = true;
    }
  });
});
