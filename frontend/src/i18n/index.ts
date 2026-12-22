import { createI18n } from 'vue-i18n';
import { brandConfig, INTL_LOCALE_MAP, type BrandLocale } from '@/services/brand';
import nl from '@/locales/nl.json';
import en from '@/locales/en.json';

export const i18n = createI18n({
  legacy: false,
  locale: brandConfig.locale,
  fallbackLocale: 'nl',
  messages: {
    nl,
    en,
  },
});

export function t(key: string, params?: Record<string, unknown> | number): string {
  if (typeof params === 'number') {
    return i18n.global.t(key, params);
  }
  return params ? i18n.global.t(key, params) : i18n.global.t(key);
}

export function getIntlLocale(): string {
  const active = i18n.global.locale.value as BrandLocale;
  return INTL_LOCALE_MAP[active] ?? INTL_LOCALE_MAP.nl;
}
