import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SOURCE_URL,
  formatSourceDisplayUrl,
  resolveBuildSourceUrl,
  resolveSourceUrl,
} from '@/services/source';

describe('source URL helpers', () => {
  describe('resolveSourceUrl', () => {
    it('accepts valid http and https URLs and normalizes trailing slashes', () => {
      expect(resolveSourceUrl('https://git.wolkk.nl/sebastiaan/bieradvent')).toBe(
        'https://git.wolkk.nl/sebastiaan/bieradvent',
      );
      expect(resolveSourceUrl('  https://git.wolkk.nl/sebastiaan/bieradvent///  ')).toBe(
        'https://git.wolkk.nl/sebastiaan/bieradvent',
      );
      expect(resolveSourceUrl('http://localhost:3000/repo/')).toBe('http://localhost:3000/repo');
      expect(resolveSourceUrl('https://example.com/repo/?branch=main#src')).toBe(
        'https://example.com/repo/?branch=main#src',
      );
    });

    it('rejects empty, malformed, unsafe-scheme, and credentialed URLs', () => {
      expect(resolveSourceUrl(undefined)).toBeNull();
      expect(resolveSourceUrl(null)).toBeNull();
      expect(resolveSourceUrl('')).toBeNull();
      expect(resolveSourceUrl('   ')).toBeNull();
      expect(resolveSourceUrl('not a url')).toBeNull();
      expect(resolveSourceUrl('javascript:alert(1)')).toBeNull();
      expect(resolveSourceUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
      expect(resolveSourceUrl('ssh://git@git.wolkk.nl/sebastiaan/bieradvent.git')).toBeNull();
      expect(resolveSourceUrl('ftp://example.com/source')).toBeNull();
      expect(resolveSourceUrl('https://user:pass@example.com/repo')).toBeNull();
      expect(resolveSourceUrl('https://token@example.com/repo')).toBeNull();
    });
  });

  describe('resolveBuildSourceUrl', () => {
    it('returns the normalized URL when valid and falls back to DEFAULT_SOURCE_URL otherwise', () => {
      expect(resolveBuildSourceUrl('https://example.org/custom/bieradvent/')).toBe(
        'https://example.org/custom/bieradvent',
      );
      expect(resolveBuildSourceUrl(undefined)).toBe(DEFAULT_SOURCE_URL);
      expect(resolveBuildSourceUrl('')).toBe(DEFAULT_SOURCE_URL);
      expect(resolveBuildSourceUrl('javascript:alert(1)')).toBe(DEFAULT_SOURCE_URL);
    });
  });

  describe('formatSourceDisplayUrl', () => {
    it('strips the protocol and bare trailing slash', () => {
      expect(formatSourceDisplayUrl('https://git.wolkk.nl/sebastiaan/bieradvent')).toBe(
        'git.wolkk.nl/sebastiaan/bieradvent',
      );
      expect(formatSourceDisplayUrl('https://example.org/')).toBe('example.org');
      expect(formatSourceDisplayUrl('http://localhost:8080/repo/?ref=main#top')).toBe(
        'localhost:8080/repo?ref=main#top',
      );
      expect(formatSourceDisplayUrl('not-a-url')).toBe('not-a-url');
    });
  });
});
