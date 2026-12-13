const STORAGE_KEY = 'egelbier_opened_doors';

function readOpenedSet(): Set<string> {
  if (typeof window === 'undefined' || !window.localStorage) return new Set();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((v) => typeof v === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

export function isDoorOpened(beerId: string): boolean {
  if (!beerId) return true;
  return readOpenedSet().has(beerId);
}

export function markDoorOpened(beerId: string): void {
  if (!beerId || typeof window === 'undefined' || !window.localStorage) return;
  try {
    const set = readOpenedSet();
    if (set.has(beerId)) return;
    set.add(beerId);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
