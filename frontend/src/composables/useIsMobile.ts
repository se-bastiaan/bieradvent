import { ref, onMounted, onUnmounted } from 'vue';

const MOBILE_MEDIA_QUERY = '(max-width: 639px)';

export function useIsMobile(query = MOBILE_MEDIA_QUERY) {
  const getInitialMatches = () =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false;

  const isMobile = ref(getInitialMatches());
  let mediaQueryList: MediaQueryList | null = null;

  function handleChange(event: MediaQueryListEvent) {
    isMobile.value = event.matches;
  }

  onMounted(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    mediaQueryList = window.matchMedia(query);
    isMobile.value = mediaQueryList.matches;
    mediaQueryList.addEventListener('change', handleChange);
  });

  onUnmounted(() => {
    mediaQueryList?.removeEventListener('change', handleChange);
  });

  return { isMobile };
}
