import { describe, it, expect } from 'vitest';
import { formatDate } from '@/services/dates';

describe('dates service', () => {
  it('returns "Onlangs" when date string is missing or undefined', () => {
    expect(formatDate(undefined)).toBe('Onlangs');
    expect(formatDate('')).toBe('Onlangs');
  });

  it('formats ISO instant timestamp into Dutch long date', () => {
    const formatted = formatDate('2026-12-01T14:30:00.000Z');
    expect(formatted).toContain('december');
    expect(formatted).toContain('2026');
  });

  it('formats plain date string YYYY-MM-DD into Dutch long date', () => {
    const formatted = formatDate('2026-12-01');
    expect(formatted).toContain('1');
    expect(formatted).toContain('december');
    expect(formatted).toContain('2026');
  });

  it('falls back to raw string when format is not a valid instant', () => {
    expect(formatDate('invalid-date-format')).toBe('invalid-date-format');
  });
});
