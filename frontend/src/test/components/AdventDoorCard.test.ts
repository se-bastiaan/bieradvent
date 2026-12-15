import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import AdventDoorCard from '@/components/AdventDoorCard.vue';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { useAuthStore } from '@/stores/auth';
import { mockBeers } from '../mocks/testData';

const pushMock = vi.fn();
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: pushMock }),
}));

describe('AdventDoorCard.vue', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    pushMock.mockClear();
  });

  it('renders locked card state when beer is locked', () => {
    const beersStore = useBeersStore();
    // Simulate before Dec 1
    beersStore.setSimulatedDate('2026-11-20');

    const wrapper = mount(AdventDoorCard, {
      props: {
        day: 1,
        beer: mockBeers[0],
      },
    });

    expect(wrapper.text()).toContain('1');
    // Lock icon exists, beer name and brewery are hidden
    expect(wrapper.find('svg').exists()).toBe(true);
    expect(wrapper.text()).not.toContain(mockBeers[0].name);
    expect(wrapper.text()).not.toContain(mockBeers[0].brewery);
  });

  it('renders unlocked card with beer details when door is unlocked', () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-05');

    const wrapper = mount(AdventDoorCard, {
      props: {
        day: 1,
        beer: mockBeers[0],
      },
    });

    expect(wrapper.text()).toContain('1');
    expect(wrapper.text()).toContain(mockBeers[0].name);
    expect(wrapper.text()).toContain(mockBeers[0].brewery);
    expect(wrapper.text()).toContain(mockBeers[0].style);
    expect(wrapper.find('img').exists()).toBe(true);
    expect(wrapper.text()).toContain('Proef nu');
  });

  it('displays user review score badge when user has reviewed the beer', () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-05');
    const reviewsStore = useReviewsStore();
    reviewsStore.userReviewsByBeer[mockBeers[0].id] = {
      id: 'rev_1',
      beer: mockBeers[0].id,
      user: 'u1',
      userName: 'Tester',
      score: 8.5,
      created: '2026-12-01T20:00:00Z',
      updated: '2026-12-01T20:00:00Z',
    };

    const wrapper = mount(AdventDoorCard, {
      props: {
        day: 1,
        beer: mockBeers[0],
      },
    });

    expect(wrapper.text()).toContain('8.5');
    expect(wrapper.text()).not.toContain('Proef nu');
  });

  it('displays "Vandaag!" badge when simulated date matches door unlock date', () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-01');

    const wrapper = mount(AdventDoorCard, {
      props: {
        day: 1,
        beer: mockBeers[0], // 2026-12-01
      },
    });

    expect(wrapper.text()).toContain('Vandaag!');
  });

  it('navigates to /bier/:id on click when beer is present', async () => {
    const wrapper = mount(AdventDoorCard, {
      props: {
        day: 3,
        beer: mockBeers[2],
      },
    });

    await wrapper.trigger('click');
    expect(pushMock).toHaveBeenCalledWith('/bier/beer_03');
  });

  it('navigates to /bier/:day on click when beer has no id', async () => {
    const wrapper = mount(AdventDoorCard, {
      props: {
        day: 3,
        beer: undefined,
      },
    });

    await wrapper.trigger('click');
    expect(pushMock).toHaveBeenCalledWith('/bier/3');
  });

  it('displays Admin Preview badge on locked door card when user is admin', () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-11-20'); // All beers locked

    const authStore = useAuthStore();
    authStore.user = { id: 'admin1', email: 'admin@example.com', name: 'Admin', role: 'admin' };

    const wrapper = mount(AdventDoorCard, {
      props: {
        day: 5,
        beer: mockBeers[4],
      },
    });

    expect(wrapper.text()).toContain('Voorvertonen als admin');
  });

  it('applies custom image_focus styles when present and leaves inline style empty when unset', () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-05');

    const defaultWrapper = mount(AdventDoorCard, {
      props: {
        day: 1,
        beer: { ...mockBeers[0], image_focus: null },
      },
    });
    expect(defaultWrapper.find('img').attributes('style')).toBeUndefined();

    const focusedWrapper = mount(AdventDoorCard, {
      props: {
        day: 1,
        beer: { ...mockBeers[0], image_focus: { x: 48, y: 64, zoom: 1.4 } },
      },
    });
    const style = focusedWrapper.find('img').attributes('style') || '';
    expect(style).toContain('object-position: 48% 64%');
    expect(style).toContain('scale(1.4)');
  });
});
