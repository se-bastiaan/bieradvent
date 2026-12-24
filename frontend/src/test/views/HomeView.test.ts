import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import HomeView from '@/views/HomeView.vue';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { brandConfig } from '@/services/brand';
import { mockBeers } from '../mocks/testData';

describe('HomeView.vue', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  function mountHome() {
    return mount(HomeView, {
      global: {
        stubs: {
          TitleBanner: { template: '<div class="title-banner-stub" />' },
          WrappedHero: { template: '<div class="wrapped-hero-stub" />' },
          TodayBeerHero: { template: '<div class="today-hero-stub" />' },
          AdventGrid: { template: '<div class="advent-grid-stub" />' },
          AdventCountdown: { template: '<div class="countdown-stub" />' },
        },
      },
    });
  }

  it('shows error state with retry button when beers fail to load', async () => {
    const beersStore = useBeersStore();
    beersStore.beers = [];
    beersStore.error = 'Server onbereikbaar';
    const fetchSpy = vi.spyOn(beersStore, 'fetchBeers').mockResolvedValue();

    const wrapper = mountHome();
    expect(wrapper.text()).toContain('Kon de Adventbox niet laden');
    await wrapper.find('button').trigger('click');
    expect(fetchSpy).toHaveBeenCalled();
  });

  it('keeps TodayBeerHero visible on December 24 and hides it on December 25 in live mode', async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-12-24T12:00:00Z'));
      const { createPinia, setActivePinia } = await import('pinia');
      setActivePinia(createPinia());

      const beersStore = useBeersStore();
      const reviewsStore = useReviewsStore();
      beersStore.beers = mockBeers.map((b) => ({ ...b }));
      vi.spyOn(beersStore, 'fetchBeers').mockResolvedValue();
      beersStore.resetSimulation();

      const wrapper = mountHome();
      expect(wrapper.find('.today-hero-stub').exists()).toBe(true);
      expect(wrapper.find('.wrapped-hero-stub').exists()).toBe(false);

      // Once user reviews all 24 beers on Dec 24, WrappedHero also becomes visible
      for (const b of beersStore.beers) {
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
      await wrapper.vm.$nextTick();
      expect(wrapper.find('.wrapped-hero-stub').exists()).toBe(true);

      // Advance past Amsterdam midnight into Dec 25 -> midnight rollover ticks and hides TodayBeerHero
      await vi.advanceTimersByTimeAsync(13 * 60 * 60 * 1000);
      await wrapper.vm.$nextTick();
      expect(wrapper.find('.today-hero-stub').exists()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('hides TodayBeerHero when simulated date is after the final day', () => {
    const beersStore = useBeersStore();
    beersStore.beers = mockBeers.map((b) => ({ ...b }));
    beersStore.setSimulatedDate('2026-12-25');

    const wrapper = mountHome();
    expect(wrapper.find('.today-hero-stub').exists()).toBe(false);
  });

  it('hides WrappedHero when wrapped is disabled in brandConfig even after all reviews are completed', () => {
    brandConfig.wrapped = false;
    try {
      const beersStore = useBeersStore();
      const reviewsStore = useReviewsStore();
      beersStore.beers = mockBeers.map((b) => ({ ...b }));
      beersStore.setSimulatedDate('2026-12-24');
      for (const b of beersStore.beers) {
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

      const wrapper = mountHome();
      expect(wrapper.find('.wrapped-hero-stub').exists()).toBe(false);
    } finally {
      brandConfig.wrapped = true;
    }
  });
});
