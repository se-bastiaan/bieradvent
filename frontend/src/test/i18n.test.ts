import { describe, it, expect } from 'vitest';
import nl from '@/locales/nl.json';
import en from '@/locales/en.json';
import { i18n } from '@/i18n';
import { resolveBrandLocale } from '@/services/brand';

function flattenKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...flattenKeys(v as Record<string, unknown>, next));
    } else {
      keys.push(next);
    }
  }
  return keys.sort();
}

describe('i18n locale parity & BRAND_LOCALE resolution', () => {
  it('keeps nl.json and en.json keys in exact parity and valid syntax', () => {
    const nlKeys = flattenKeys(nl);
    const enKeys = flattenKeys(en);
    expect(enKeys).toEqual(nlKeys);

    for (const locale of ['nl', 'en'] as const) {
      i18n.global.locale.value = locale;
      for (const key of nlKeys) {
        expect(() => i18n.global.t(key)).not.toThrow();
      }
    }
  });

  it('resolves supported locales and falls back to nl', () => {
    expect(resolveBrandLocale('en')).toBe('en');
    expect(resolveBrandLocale('EN-US')).toBe('en');
    expect(resolveBrandLocale('nl-NL')).toBe('nl');
    expect(resolveBrandLocale('de')).toBe('nl');
    expect(resolveBrandLocale(undefined)).toBe('nl');
  });
});
