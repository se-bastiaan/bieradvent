import { ref } from 'vue';

const STORAGE_KEY = 'egelbier_opened_doors';
const openedCache = ref<Set<string> | null>(null);

function getOpenedSet(): Set<string> {
  if (openedCache.value) return openedCache.value;
  if (typeof window === 'undefined' || !window.localStorage) {
    return new Set();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    openedCache.value = Array.isArray(parsed)
      ? new Set(parsed.filter((v): v is string => typeof v === 'string'))
      : new Set();
  } catch {
    openedCache.value = new Set();
  }
  return openedCache.value;
}

export function isDoorOpened(beerId: string): boolean {
  if (!beerId) return true;
  return getOpenedSet().has(beerId);
}

export function markDoorOpened(beerId: string): void {
  if (!beerId || typeof window === 'undefined' || !window.localStorage) return;
  try {
    const set = getOpenedSet();
    if (set.has(beerId)) return;
    const next = new Set(set);
    next.add(beerId);
    openedCache.value = next;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
