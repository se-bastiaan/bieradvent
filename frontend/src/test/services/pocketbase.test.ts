import { describe, it, expect, vi } from 'vitest';
import { getBeerImageUrl, pb } from '@/services/pocketbase';

describe('pocketbase helper service', () => {
  it('returns fallback Unsplash image when beer has no image', () => {
    const url = getBeerImageUrl({ id: 'beer_01' });
    expect(url).toContain('images.unsplash.com');
  });

  it('delegates to pb.files.getURL when beer has an image', () => {
    const spy = vi
      .spyOn(pb.files, 'getURL')
      .mockReturnValue('http://127.0.0.1:8090/api/files/beer_01/label.png');

    const beer = { id: 'beer_01', image: 'label.png' };
    const url = getBeerImageUrl(beer, '600x0');

    expect(spy).toHaveBeenCalledWith(beer, 'label.png', { thumb: '600x0' });
    expect(url).toBe('http://127.0.0.1:8090/api/files/beer_01/label.png');
  });
});
