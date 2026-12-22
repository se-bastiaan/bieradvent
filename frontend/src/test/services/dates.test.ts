import { describe, it, expect } from 'vitest';
import {
  nowZonedDateTime,
  nowPlainDate,
  plainDateToUnlockIso,
  parseToZonedDateTime,
  parseToPlainDate,
  getBeerDayNumber,
  getBeerDateKey,
  compareBeerUnlockDates,
  formatDate,
  getWrappedYear,
} from '@/services/dates';

describe('dates service', () => {
  describe('parseToZonedDateTime', () => {
    it('parses PocketBase UTC strings with space and converts to Europe/Amsterdam', () => {
      const zdt = parseToZonedDateTime('2026-11-30 23:00:00.000Z');
      expect(zdt).not.toBeNull();
      expect(zdt?.timeZoneId).toBe('Europe/Amsterdam');
      expect(zdt?.year).toBe(2026);
      expect(zdt?.month).toBe(12);
      expect(zdt?.day).toBe(1);
      expect(zdt?.hour).toBe(0);
      expect(zdt?.minute).toBe(0);
    });

    it('parses ISO8601 strings with timezone offset', () => {
      const zdt = parseToZonedDateTime('2026-12-01T00:00:00+01:00');
      expect(zdt).not.toBeNull();
      expect(zdt?.day).toBe(1);
      expect(zdt?.month).toBe(12);
    });

    it('parses pure calendar date strings YYYY-MM-DD', () => {
      const zdt = parseToZonedDateTime('2026-12-05');
      expect(zdt).not.toBeNull();
      expect(zdt?.day).toBe(5);
      expect(zdt?.month).toBe(12);
      expect(zdt?.hour).toBe(0);
    });

    it('parses bracketed IANA timezone strings and offset-less datetimes', () => {
      const bracketed = parseToZonedDateTime('2026-12-05T00:00:00+01:00[Europe/Amsterdam]');
      expect(bracketed?.toPlainDate().toString()).toBe('2026-12-05');
      expect(bracketed?.hour).toBe(0);

      const offsetLess = parseToZonedDateTime('2026-12-05 14:30:00');
      expect(offsetLess?.toPlainDate().toString()).toBe('2026-12-05');
      expect(offsetLess?.hour).toBe(14);
    });

    it('handles CET/CEST DST transitions accurately in Europe/Amsterdam', () => {
      // Summer (CEST = UTC+2): 22:30Z on July 1 is 00:30 on July 2 in Amsterdam
      const summer = parseToZonedDateTime('2026-07-01 22:30:00.000Z');
      expect(summer?.toPlainDate().toString()).toBe('2026-07-02');
      expect(summer?.hour).toBe(0);

      // Winter (CET = UTC+1): 22:30Z on Dec 1 is still 23:30 on Dec 1 in Amsterdam
      const winter = parseToZonedDateTime('2026-12-01 22:30:00.000Z');
      expect(winter?.toPlainDate().toString()).toBe('2026-12-01');
      expect(winter?.hour).toBe(23);
    });

    it('returns null for missing, empty, or invalid inputs', () => {
      expect(parseToZonedDateTime(undefined)).toBeNull();
      expect(parseToZonedDateTime(null)).toBeNull();
      expect(parseToZonedDateTime('')).toBeNull();
      expect(parseToZonedDateTime('   ')).toBeNull();
      expect(parseToZonedDateTime('invalid-format')).toBeNull();
    });
  });

  describe('parseToPlainDate', () => {
    it('resolves UTC timestamp crossing midnight to Europe/Amsterdam local date', () => {
      const pd = parseToPlainDate('2026-11-30 23:00:00.000Z');
      expect(pd).not.toBeNull();
      expect(pd?.toString()).toBe('2026-12-01');
      expect(pd?.day).toBe(1);
    });

    it('resolves Day 5 UTC timestamp to 2026-12-05', () => {
      const pd = parseToPlainDate('2026-12-04 23:00:00.000Z');
      expect(pd).not.toBeNull();
      expect(pd?.toString()).toBe('2026-12-05');
      expect(pd?.day).toBe(5);
    });

    it('returns null on invalid input', () => {
      expect(parseToPlainDate('not-a-date')).toBeNull();
    });
  });

  describe('getBeerDayNumber', () => {
    it('returns calendar day in Europe/Amsterdam timezone', () => {
      expect(getBeerDayNumber('2026-11-30 23:00:00.000Z')).toBe(1);
      expect(getBeerDayNumber('2026-12-04 23:00:00.000Z')).toBe(5);
      expect(getBeerDayNumber('2026-12-24 00:00:00.000Z')).toBe(24);
      expect(getBeerDayNumber('2026-12-05')).toBe(5);
    });

    it('returns fallback value on invalid input', () => {
      expect(getBeerDayNumber(undefined, 7)).toBe(7);
      expect(getBeerDayNumber('invalid', 3)).toBe(3);
    });
  });

  describe('getBeerDateKey', () => {
    it('returns YYYY-MM-DD in Europe/Amsterdam timezone', () => {
      expect(getBeerDateKey('2026-11-30 23:00:00.000Z')).toBe('2026-12-01');
      expect(getBeerDateKey('2026-12-04 23:00:00.000Z')).toBe('2026-12-05');
      expect(getBeerDateKey('2026-12-05')).toBe('2026-12-05');
    });

    it('returns empty string on invalid input', () => {
      expect(getBeerDateKey(undefined)).toBe('');
      expect(getBeerDateKey('invalid')).toBe('');
    });
  });

  describe('compareBeerUnlockDates', () => {
    it('sorts chronologically across mixed date formats', () => {
      const beerA = { unlock_date: '2026-12-01 23:00:00.000Z' }; // Dec 2 in Amsterdam
      const beerB = { unlock_date: '2026-11-30 23:00:00.000Z' }; // Dec 1 in Amsterdam
      const beerC = { unlock_date: '2026-12-03T00:00:00+01:00' }; // Dec 3 in Amsterdam
      const beerD = { unlock_date: '2026-12-04' }; // Dec 4 in Amsterdam

      const list = [beerC, beerA, beerD, beerB];
      list.sort(compareBeerUnlockDates);

      expect(list.map((b) => getBeerDayNumber(b.unlock_date))).toEqual([1, 2, 3, 4]);
    });
  });

  describe('formatDate', () => {
    it('returns "Onlangs" when date string is missing or undefined', () => {
      expect(formatDate(undefined)).toBe('Onlangs');
      expect(formatDate('')).toBe('Onlangs');
    });

    it('formats PocketBase UTC timestamp into Dutch long date in Europe/Amsterdam', () => {
      const formatted = formatDate('2026-11-30 23:00:00.000Z');
      expect(formatted).toBe('1 december 2026');
    });

    it('formats ISO instant timestamp into Dutch long date', () => {
      const formatted = formatDate('2026-12-01T14:30:00.000Z');
      expect(formatted).toBe('1 december 2026');
    });

    it('formats plain date string YYYY-MM-DD into Dutch long date', () => {
      const formatted = formatDate('2026-12-01');
      expect(formatted).toBe('1 december 2026');
    });

    it('falls back to raw string when format is not a valid date', () => {
      expect(formatDate('invalid-date-format')).toBe('invalid-date-format');
    });
  });

  describe('getWrappedYear', () => {
    it('determines dynamic year from beer unlock dates and falls back when empty/invalid', () => {
      expect(getWrappedYear([{ unlock_date: '2026-12-01' }, { unlock_date: '2026-12-24' }])).toBe(
        2026,
      );
      expect(getWrappedYear([{ unlock_date: '2027-12-01' }])).toBe(2027);

      const currentYear = Temporal.Now.zonedDateTimeISO('Europe/Amsterdam').year;
      expect(getWrappedYear([])).toBe(currentYear);
      expect(getWrappedYear([{ unlock_date: '' }, { unlock_date: 'not-a-date' }])).toBe(
        currentYear,
      );
    });
  });

  describe('non-Amsterdam timezone overrides', () => {
    it('supports nowZonedDateTime, nowPlainDate, and plainDateToUnlockIso across timezones', () => {
      expect(nowZonedDateTime('America/New_York').timeZoneId).toBe('America/New_York');
      expect(nowPlainDate('Asia/Tokyo').toString()).toBe(
        Temporal.Now.plainDateISO('Asia/Tokyo').toString(),
      );

      expect(plainDateToUnlockIso('2026-12-01', 'Europe/Amsterdam')).toBe(
        '2026-12-01T00:00:00+01:00',
      );
      expect(plainDateToUnlockIso('2026-12-01', 'America/New_York')).toBe(
        '2026-12-01T00:00:00-05:00',
      );
      expect(plainDateToUnlockIso('2026-12-01', 'Asia/Tokyo')).toBe('2026-12-01T00:00:00+09:00');
    });

    it('resolves UTC timestamps to the requested timezone calendar date', () => {
      expect(parseToPlainDate('2026-12-01 04:30:00.000Z', 'America/New_York')?.toString()).toBe(
        '2026-11-30',
      );
      expect(getBeerDayNumber('2026-12-01 04:30:00.000Z', 1, 'America/New_York')).toBe(30);
      expect(getBeerDateKey('2026-12-01 04:30:00.000Z', 'Europe/Amsterdam')).toBe('2026-12-01');
      expect(getBeerDateKey('2026-11-30 15:00:00.000Z', 'Asia/Tokyo')).toBe('2026-12-01');
    });
  });
});
