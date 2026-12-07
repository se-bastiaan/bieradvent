import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import TodayBeerHero from '@/components/TodayBeerHero.vue';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { useAuthStore } from '@/stores/auth';
import { mockBeers, mockUsers } from '../mocks/testData';

const pushMock = vi.fn();
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: pushMock }),
}));

describe('TodayBeerHero.vue', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('does not render if no beer is unlocked', () => {
    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    // Set time before Dec 1
    beersStore.setSimulatedDate('2026-11-20');

    const wrapper = mount(TodayBeerHero, {
      global: {
        stubs: {
          'router-link': true,
        },
      },
    });

    expect(wrapper.find('section').exists()).toBe(false);
  });

  it('renders today beer card with details when unlocked', () => {
    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-05');

    const wrapper = mount(TodayBeerHero, {
      global: {
        stubs: {
          'router-link': true,
        },
      },
    });

    expect(wrapper.find('section').exists()).toBe(true);
    expect(wrapper.text()).toContain('Bier van vandaag');
    expect(wrapper.text()).toContain(mockBeers[4].name);
    expect(wrapper.text()).toContain(mockBeers[4].brewery);
  });

  it('displays "Nog niet geproefd!" badge when user is logged in but hasn\'t reviewed today\'s beer', () => {
    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-05');

    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;
    vi.spyOn(authStore, 'isAuthenticated', 'get').mockReturnValue(true);

    const wrapper = mount(TodayBeerHero, {
      global: {
        stubs: {
          'router-link': true,
        },
      },
    });

    expect(wrapper.text()).toContain('Nog niet geproefd!');
  });

  it("displays user score when review exists for today's beer", () => {
    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-05');

    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;
    vi.spyOn(authStore, 'isAuthenticated', 'get').mockReturnValue(true);

    const reviewsStore = useReviewsStore();
    reviewsStore.userReviewsByBeer[mockBeers[4].id] = {
      id: 'r_today',
      beer: mockBeers[4].id,
      user: mockUsers.user1.id,
      userName: mockUsers.user1.name,
      score: 9.2,
      created: '2026-12-05T20:00:00Z',
      updated: '2026-12-05T20:00:00Z',
    };

    const wrapper = mount(TodayBeerHero, {
      global: {
        stubs: {
          'router-link': true,
        },
      },
    });

    expect(wrapper.text()).toContain('Beoordeeld: 9.2/10');
  });

  it('applies image_focus inline styles to hero image when configured', () => {
    const beersStore = useBeersStore();
    beersStore.beers = mockBeers.map((b, idx) =>
      idx === 4 ? { ...b, image_focus: { x: 46, y: 62, zoom: 1.35 } } : b,
    );
    beersStore.setSimulatedDate('2026-12-05');

    const wrapper = mount(TodayBeerHero, {
      global: {
        stubs: {
          'router-link': true,
        },
      },
    });

    const style = wrapper.find('img').attributes('style') || '';
    expect(style).toContain('object-position: 46% 62%');
    expect(style).toContain('scale(1.35)');
  });
});
