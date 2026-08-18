import PocketBase from 'pocketbase';

const PB_URL =
  import.meta.env.VITE_PB_URL ||
  (import.meta.env.PROD ? window.location.origin : 'http://127.0.0.1:8090');

export const pb = new PocketBase(PB_URL);

// Helper to get image URL for a beer record
export function getBeerImageUrl(beer: {
  id: string;
  image?: string;
  image_url?: string;
  collectionId?: string;
}): string {
  if (beer.image) {
    return pb.files.getURL(beer as any, beer.image);
  }
  if (beer.image_url) {
    return beer.image_url;
  }
  // Festive fallback image
  return 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=800&auto=format&fit=crop&q=80';
}
