import { getIntlLocale, t } from '@/i18n';
import { brandConfig } from '@/services/brand';

export const APP_TIMEZONE = brandConfig.timezone;

/**
 * Returns the current instant as a Temporal.ZonedDateTime in the application timezone.
 */
export function nowZonedDateTime(timeZone = APP_TIMEZONE): Temporal.ZonedDateTime {
  return Temporal.Now.zonedDateTimeISO(timeZone);
}

/**
 * Returns today's calendar date in the application timezone.
 */
export function nowPlainDate(timeZone = APP_TIMEZONE): Temporal.PlainDate {
  return Temporal.Now.plainDateISO(timeZone);
}

/**
 * Converts a calendar date "YYYY-MM-DD" to a midnight ISO8601 string with offset in the application timezone.
 */
export function plainDateToUnlockIso(dateStr: string, timeZone = APP_TIMEZONE): string {
  return Temporal.PlainDate.from(dateStr)
    .toZonedDateTime({ plainTime: '00:00', timeZone })
    .toString({ timeZoneName: 'never' });
}

/**
 * Parses any date string (ISO8601 with offset, PocketBase UTC string with space or T,
 * or plain YYYY-MM-DD date) into a Temporal.ZonedDateTime in the application timezone.
 */
export function parseToZonedDateTime(
  dateStr?: string | null,
  timeZone = APP_TIMEZONE,
): Temporal.ZonedDateTime | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const trimmed = dateStr.trim();
  if (!trimmed) return null;

  try {
    // 1. Pure calendar date "YYYY-MM-DD"
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return Temporal.PlainDate.from(trimmed).toZonedDateTime({
        plainTime: '00:00',
        timeZone,
      });
    }

    // 2. Normalize space to T for PocketBase UTC strings: "2026-11-30 23:00:00.000Z"
    const normalized = trimmed.includes(' ') ? trimmed.replace(' ', 'T') : trimmed;

    // 3. Bracketed timezone
    if (normalized.includes('[')) {
      try {
        return Temporal.ZonedDateTime.from(normalized).withTimeZone(timeZone);
      } catch {
        // continue
      }
    }

    // 4. ISO8601 with Z or offset
    try {
      return Temporal.Instant.from(normalized).toZonedDateTimeISO(timeZone);
    } catch {
      // 5. ISO8601 without offset
      return Temporal.PlainDateTime.from(normalized).toZonedDateTime(timeZone);
    }
  } catch {
    return null;
  }
}

/**
 * Parses any date string into a Temporal.PlainDate in the application timezone.
 */
export function parseToPlainDate(
  dateStr?: string | null,
  timeZone = APP_TIMEZONE,
): Temporal.PlainDate | null {
  const zdt = parseToZonedDateTime(dateStr, timeZone);
  return zdt ? zdt.toPlainDate() : null;
}

/**
 * Extracts the calendar day number (1–31) in the application timezone.
 */
export function getBeerDayNumber(
  dateStr?: string | null,
  fallback = 1,
  timeZone = APP_TIMEZONE,
): number {
  const pd = parseToPlainDate(dateStr, timeZone);
  return pd ? pd.day : fallback;
}

/**
 * Extracts the calendar date key "YYYY-MM-DD" in the application timezone.
 */
export function getBeerDateKey(dateStr?: string | null, timeZone = APP_TIMEZONE): string {
  const pd = parseToPlainDate(dateStr, timeZone);
  return pd ? pd.toString() : '';
}

/**
 * Chronologically compares two records by their unlock_date.
 */
export function compareBeerUnlockDates(
  a: { unlock_date?: string | null },
  b: { unlock_date?: string | null },
  timeZone = APP_TIMEZONE,
): number {
  const zdtA = parseToZonedDateTime(a.unlock_date, timeZone);
  const zdtB = parseToZonedDateTime(b.unlock_date, timeZone);
  if (!zdtA && !zdtB) return 0;
  if (!zdtA) return 1;
  if (!zdtB) return -1;
  return Temporal.ZonedDateTime.compare(zdtA, zdtB);
}

/**
 * Formats date into a localized long date representation (e.g. "1 december 2026") in the application timezone.
 */
export function formatDate(dateStr?: string | null, timeZone = APP_TIMEZONE): string {
  if (!dateStr) return t('common.recently');
  const pd = parseToPlainDate(dateStr, timeZone);
  if (!pd) return dateStr;
  return pd.toLocaleString(getIntlLocale(), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Derives the Advent calendar year from the first beer's unlock_date (or current year in the application timezone).
 */
export function getWrappedYear(
  beers: Array<{ unlock_date?: string | null }>,
  timeZone = APP_TIMEZONE,
): number {
  if (!beers || beers.length === 0 || !beers[0].unlock_date) {
    return nowZonedDateTime(timeZone).year;
  }
  const pd = parseToPlainDate(beers[0].unlock_date, timeZone);
  return pd ? pd.year : nowZonedDateTime(timeZone).year;
}
