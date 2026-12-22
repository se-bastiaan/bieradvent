import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import AdventGrid from '@/components/AdventGrid.vue';
import AdventDoorCard from '@/components/AdventDoorCard.vue';
import { useBeersStore } from '@/stores/beers';
import { mockBeers } from '../mocks/testData';

const pushMock = vi.fn();
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: pushMock }),
}));

function mockMatchMedia(initialMatches: boolean) {
  let matches = initialMatches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  const mql = {
    get matches() {
      return matches;
    },
    media: '(max-width: 639px)',
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn((event: string, cb: (e: MediaQueryListEvent) => void) => {
      if (event === 'change') listeners.add(cb);
    }),
    removeEventListener: vi.fn((event: string, cb: (e: MediaQueryListEvent) => void) => {
      if (event === 'change') listeners.delete(cb);
    }),
    dispatchEvent: vi.fn(),
  };

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockReturnValue(mql),
  });

  return {
    setMatches(next: boolean) {
      matches = next;
      for (const cb of listeners) {
        cb({ matches: next, media: mql.media } as MediaQueryListEvent);
      }
    },
  };
}

describe('AdventGrid.vue', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    pushMock.mockClear();
  });

  it('renders all 24 doors chronologically on desktop without a collapsible section', () => {
    mockMatchMedia(false);
    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-05');

    const wrapper = mount(AdventGrid);

    expect(wrapper.find('details').exists()).toBe(false);
    const cards = wrapper.findAllComponents(AdventDoorCard);
    expect(cards).toHaveLength(24);
    expect(cards.map((c) => c.props('day'))).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
  });

  it('renders unlocked doors in reverse order and closed doors in a collapsed section on mobile', () => {
    mockMatchMedia(true);
    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-05');

    const wrapper = mount(AdventGrid);

    const details = wrapper.find('details');
    expect(details.exists()).toBe(true);
    expect(details.attributes('open')).toBeUndefined();
    expect(details.find('summary').text()).toContain('Nog 19 gesloten deurtjes');

    const allCards = wrapper.findAllComponents(AdventDoorCard);
    const unlockedCards = allCards.slice(0, 5);
    const lockedCards = details.findAllComponents(AdventDoorCard);

    expect(unlockedCards.map((c) => c.props('day'))).toEqual([5, 4, 3, 2, 1]);
    expect(lockedCards.map((c: { props: (k: string) => unknown }) => c.props('day'))).toEqual(
      Array.from({ length: 19 }, (_, i) => i + 6),
    );
  });

  it('uses singular Dutch copy when only 1 closed door remains on mobile', () => {
    mockMatchMedia(true);
    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-23');

    const wrapper = mount(AdventGrid);

    const details = wrapper.find('details');
    expect(details.exists()).toBe(true);
    expect(details.find('summary').text()).toContain('Nog 1 gesloten deurtje');
    expect(
      details
        .findAllComponents(AdventDoorCard)
        .map((c: { props: (k: string) => unknown }) => c.props('day')),
    ).toEqual([24]);
  });

  it('hides the collapsible section on mobile when all doors are unlocked', () => {
    mockMatchMedia(true);
    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-24');

    const wrapper = mount(AdventGrid);

    expect(wrapper.find('details').exists()).toBe(false);
    const cards = wrapper.findAllComponents(AdventDoorCard);
    expect(cards.map((c) => c.props('day'))).toEqual(Array.from({ length: 24 }, (_, i) => 24 - i));
  });

  it('reacts to viewport media query changes between desktop and mobile', async () => {
    const media = mockMatchMedia(false);
    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-03');

    const wrapper = mount(AdventGrid);
    expect(wrapper.find('details').exists()).toBe(false);
    expect(
      wrapper
        .findAllComponents(AdventDoorCard)
        .slice(0, 3)
        .map((c) => c.props('day')),
    ).toEqual([1, 2, 3]);

    media.setMatches(true);
    await nextTick();

    expect(wrapper.find('details').exists()).toBe(true);
    expect(
      wrapper
        .findAllComponents(AdventDoorCard)
        .slice(0, 3)
        .map((c) => c.props('day')),
    ).toEqual([3, 2, 1]);
  });

  it('uses the known beers count instead of 24 for shorter calendars and renders no fake doors when empty', () => {
    mockMatchMedia(false);
    const beersStore = useBeersStore();
    beersStore.beers = mockBeers.slice(0, 12);
    beersStore.setSimulatedDate('2026-12-05');

    const wrapper = mount(AdventGrid);
    expect(wrapper.text()).toContain('van 12 bieren ontgrendeld');
    expect(wrapper.findAllComponents(AdventDoorCard)).toHaveLength(12);

    beersStore.beers = [];
    const emptyWrapper = mount(AdventGrid);
    expect(emptyWrapper.text()).toContain('van 0 bieren ontgrendeld');
    expect(emptyWrapper.findAllComponents(AdventDoorCard)).toHaveLength(0);
  });
});
