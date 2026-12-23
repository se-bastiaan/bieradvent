import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import ReviewForm from '@/components/ReviewForm.vue';
import { useAuthStore } from '@/stores/auth';
import { useReviewsStore } from '@/stores/reviews';
import { authService } from '@/services/auth';
import { mockUsers, mockReviews } from '../mocks/testData';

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
});
