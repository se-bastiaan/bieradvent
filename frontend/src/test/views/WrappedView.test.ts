import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { reactive } from 'vue';
import { mount, flushPromises, enableAutoUnmount } from '@vue/test-utils';
import WrappedView from '@/views/WrappedView.vue';
import WrappedLockedState from '@/components/wrapped/WrappedLockedState.vue';
import WrappedStoryViewer from '@/components/wrapped/WrappedStoryViewer.vue';
import { useAuthStore } from '@/stores/auth';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { mockBeers, mockUsers } from '../mocks/testData';
import type { Review } from '@/types';

const mockRoute = reactive<{ params: Record<string, string | undefined> }>({ params: {} });
const replaceMock = vi.fn((location: { params?: Record<string, string | undefined> }) => {
  mockRoute.params = { ...(location.params ?? {}) };
  return Promise.resolve();
});

const generateImageMock = vi.fn((..._args: unknown[]) =>
  Promise.resolve(new Blob(['png'], { type: 'image/png' })),
);
const downloadBlobMock = vi.fn((..._args: unknown[]) => undefined);

vi.mock('@/services/wrappedShareImage', () => ({
  generateWrappedShareImage: (...args: unknown[]) => generateImageMock(...args),
  downloadBlob: (...args: unknown[]) => downloadBlobMock(...args),
}));

vi.mock('vue-router', () => ({
  useRoute: () => mockRoute,
  useRouter: () => ({ replace: replaceMock, push: vi.fn() }),
}));

const mountOptions = {};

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
  enableAutoUnmount(afterEach);

  beforeEach(() => {
    vi.restoreAllMocks();
    mockRoute.params = {};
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

    // Secret 5-tap on the Hedgehog mascot unlocks Wrapped preview
    const mascot = wrapper.find('[data-testid="locked-mascot"]');
    for (let i = 0; i < 4; i++) {
      await mascot.trigger('click');
    }
    expect(wrapper.findComponent(WrappedLockedState).exists()).toBe(true);

    await mascot.trigger('click');
    expect(wrapper.findComponent(WrappedLockedState).exists()).toBe(false);
    expect(wrapper.findComponent(WrappedStoryViewer).exists()).toBe(true);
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

    const slides = (story.vm as unknown as { visibleSlides: string[] }).visibleSlides;
    expect(slides).toEqual([
      'intro',
      'chapter-taste',
      'act-taste',
      'top-five',
      'lowest-rated',
      'soul-colour',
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

  it('restores slide from URL path param, syncs changes via router.replace, and supports PNG + text sharing', async () => {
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

    // 1. Direct return to a specific slide via /wrapped/lowest-rated
    mockRoute.params = { slide: 'lowest-rated' };
    const wrapper = mount(WrappedView, mountOptions);
    await flushPromises();

    expect(wrapper.text()).toContain('Elke proever heeft een grens.');

    // Advancing updates the path param via router.replace
    await wrapper.find('button[aria-label="Volgende kaart"]').trigger('click');
    expect(replaceMock).toHaveBeenCalledWith({
      name: 'wrapped',
      params: { slide: 'tasting-profile' },
    });

    // 2. Direct jump to /wrapped/summary -> test PNG share + text copy
    mockRoute.params = { slide: 'summary' };
    await flushPromises();

    const shareBtn = wrapper.findAll('button').find((b) => b.text().includes('Deel jouw Wrapped'));
    expect(shareBtn).toBeDefined();
    await shareBtn!.trigger('click');
    await flushPromises();

    expect(generateImageMock).toHaveBeenCalledTimes(1);
    expect(downloadBlobMock).toHaveBeenCalledTimes(1);
    expect(wrapper.text()).toContain('Afbeelding opgeslagen!');

    const copyBtn = wrapper.findAll('button').find((b) => b.text().includes('Kopieer tekst'));
    expect(copyBtn).toBeDefined();
    await copyBtn!.trigger('click');
    await flushPromises();

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0][0]).toContain('#1 Bier: Advent Bier #1 (9,5)');
    expect(wrapper.text()).toContain('Tekst gekopieerd!');
  });

  it('pre-generates PNG on summary slide and invokes native file share synchronously for mobile apps', async () => {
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

    const shareMock = vi.fn().mockResolvedValue(undefined);
    const canShareMock = vi.fn().mockReturnValue(true);
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: shareMock,
    });
    Object.defineProperty(navigator, 'canShare', {
      configurable: true,
      value: canShareMock,
    });

    mockRoute.params = { slide: 'summary' };
    const wrapper = mount(WrappedView, mountOptions);
    await flushPromises();

    // PNG should already be pre-generated upon reaching summary
    expect(generateImageMock).toHaveBeenCalledTimes(1);

    const shareBtn = wrapper.findAll('button').find((b) => b.text().includes('Deel jouw Wrapped'));
    await shareBtn!.trigger('click');
    await flushPromises();

    expect(shareMock).toHaveBeenCalledTimes(1);
    const sharePayload = shareMock.mock.calls[0][0];
    expect(sharePayload.files).toHaveLength(1);
    expect(sharePayload.files[0]).toBeInstanceOf(File);
    expect(sharePayload.text).toBeUndefined();
    expect(downloadBlobMock).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('Gedeeld!');
  });

  it('animates the story card height between slides and clears inline height on transitionend', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;

    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-25');

    const reviewsStore = useReviewsStore();
    vi.spyOn(reviewsStore, 'fetchAllReviews').mockResolvedValue();
    const userRevs = makeAllUserReviews(mockUsers.user1.id);
    reviewsStore.userReviewsByBeer = userRevs;

    const wrapper = mount(WrappedView, {
      global: { stubs: { transition: false } },
    });
    await flushPromises();

    const cardEl = wrapper.find('.story-card').element as HTMLElement;
    const heights = [560, 560, 720];
    vi.spyOn(cardEl, 'getBoundingClientRect').mockImplementation(
      () => ({ height: heights.shift() ?? 720 }) as DOMRect,
    );

    await wrapper.find('button[aria-label="Volgende kaart"]').trigger('click');
    expect(cardEl.style.height).toBe('560px');

    await vi.waitFor(() => {
      expect(cardEl.style.height).toBe('720px');
    });

    const endEvent = new Event('transitionend');
    Object.defineProperty(endEvent, 'propertyName', { value: 'height' });
    cardEl.dispatchEvent(endEvent);
    expect(cardEl.style.height).toBe('');
  });

  it('fetches all reviews when unlocked mid-session even if one beer was already cached', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;

    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-25');
    beersStore.setForceWrapped(false);

    const reviewsStore = useReviewsStore();
    const userRevs = makeAllUserReviews(mockUsers.user1.id);
    delete userRevs['beer_24'];
    reviewsStore.userReviewsByBeer = userRevs;
    // Simulate having visited 1 beer page earlier in the session
    reviewsStore.reviewsByBeer = { beer_01: [userRevs['beer_01']] };
    vi.spyOn(reviewsStore, 'fetchUserReviews').mockResolvedValue();
    const fetchAllSpy = vi.spyOn(reviewsStore, 'fetchAllReviews').mockResolvedValue();

    const wrapper = mount(WrappedView, mountOptions);
    await flushPromises();
    expect(wrapper.findComponent(WrappedLockedState).exists()).toBe(true);
    expect(fetchAllSpy).not.toHaveBeenCalled();

    const mascot = wrapper.find('[data-testid="locked-mascot"]');
    for (let i = 0; i < 5; i++) {
      await mascot.trigger('click');
    }
    await flushPromises();

    expect(fetchAllSpy).toHaveBeenCalledTimes(1);
  });

  it('shows error retry state instead of locked screen when fetchUserReviews fails', async () => {
    const authStore = useAuthStore();
    authStore.user = mockUsers.user1;
    vi.spyOn(authStore, 'isAuthenticated', 'get').mockReturnValue(true);

    const beersStore = useBeersStore();
    beersStore.beers = [...mockBeers];
    beersStore.setSimulatedDate('2026-12-25');
    beersStore.setForceWrapped(false);

    const reviewsStore = useReviewsStore();
    vi.spyOn(reviewsStore, 'fetchUserReviews').mockImplementation(async () => {
      reviewsStore.error = 'Netwerkverbinding verbroken';
    });

    const wrapper = mount(WrappedView, mountOptions);
    await flushPromises();

    expect(wrapper.findComponent(WrappedLockedState).exists()).toBe(false);
    expect(wrapper.text()).toContain('Netwerkverbinding verbroken');
    expect(wrapper.text()).toContain('Opnieuw proberen');
  });
});
