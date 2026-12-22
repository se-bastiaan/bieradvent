export const DEFAULT_SOURCE_URL = 'https://git.wolkk.nl/sebastiaan/bieradvent';
export const AGPL_LICENSE_URL = 'https://www.gnu.org/licenses/agpl-3.0.html';

export function resolveSourceUrl(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (trimmed.length === 0) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
  if (!parsed.hostname) return null;
  if (parsed.username || parsed.password) return null;

  if (!parsed.search && !parsed.hash) {
    return parsed.href.replace(/\/+$/, '');
  }
  return parsed.href;
}

export function resolveBuildSourceUrl(val: unknown): string {
  return resolveSourceUrl(val) ?? DEFAULT_SOURCE_URL;
}

export function formatSourceDisplayUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const pathname = parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/+$/, '');
    return `${parsed.host}${pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return url;
  }
}

declare const __SOURCE_URL__: string | undefined;

export const SOURCE_URL: string =
  typeof __SOURCE_URL__ === 'string' ? resolveBuildSourceUrl(__SOURCE_URL__) : DEFAULT_SOURCE_URL;
