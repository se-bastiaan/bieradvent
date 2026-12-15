import type { Beer, User, Review } from '@/types';

export const mockUsers: Record<string, User> = {
  admin: {
    id: 'usr_admin',
    email: 'bierista@example.com',
    name: 'Bierista Admin',
    role: 'admin',
    created: '2026-11-01T10:00:00.000Z',
    updated: '2026-11-01T10:00:00.000Z',
  },
  user1: {
    id: 'usr_tom',
    email: 'tom@example.com',
    name: 'Tom Proever',
    role: 'user',
    created: '2026-11-15T12:00:00.000Z',
    updated: '2026-11-15T12:00:00.000Z',
  },
  user2: {
    id: 'usr_emma',
    email: 'emma@example.com',
    name: 'Emma Smaakmaker',
    role: 'user',
    created: '2026-11-20T14:30:00.000Z',
    updated: '2026-11-20T14:30:00.000Z',
  },
};

export const mockBeers: Beer[] = Array.from({ length: 24 }, (_, i) => {
  const day = i + 1;
  const dayStr = day.toString().padStart(2, '0');
  return {
    id: `beer_${dayStr}`,
    unlock_date: `2026-12-${dayStr} 00:00:00.000Z`,
    name: `Advent Bier #${day}`,
    brewery: day % 2 === 0 ? 'Brouwerij De Egel' : 'Noorderbrouwers',
    style: day % 3 === 0 ? 'Tripel' : day % 2 === 0 ? 'Stout' : 'IPA',
    abv: 5.5 + (day % 5) * 0.8,
    ibu: 20 + day * 2,
    ebc: 10 + day * 3,
    serving_temp: '6-8°C',
    tasting_notes: 'Kruidig, toetsen van karamel en citrus.',
    image: `beer_${dayStr}.png`,
    description: `<p>Het heerlijke bier van dag ${day}.</p>`,
    created: '2026-11-01T10:00:00.000Z',
    updated: '2026-11-01T10:00:00.000Z',
  };
});

export const mockReviews: Review[] = [
  {
    id: 'rev_1',
    beer: 'beer_01',
    user: 'usr_emma',
    userName: 'Emma Smaakmaker',
    score: 8.5,
    comment: 'Fantastische fruitige opening van de kalender!',
    taste_aroma: 'Citrus, mango, fijne hopbitterheid.',
    created: '2026-12-01T19:00:00.000Z',
    updated: '2026-12-01T19:00:00.000Z',
  },
  {
    id: 'rev_2',
    beer: 'beer_01',
    user: 'usr_admin',
    userName: 'Bierista Admin',
    score: 9.0,
    comment: 'Uitstekende balans, mooie schuimkraag.',
    taste_aroma: 'Bloemig en hoppig.',
    created: '2026-12-01T20:00:00.000Z',
    updated: '2026-12-01T20:00:00.000Z',
  },
  {
    id: 'rev_3',
    beer: 'beer_02',
    user: 'usr_emma',
    userName: 'Emma Smaakmaker',
    score: 7.0,
    comment: 'Lekkere moutige smaak, tikje zoet.',
    taste_aroma: 'Koffie en chocolade.',
    created: '2026-12-02T19:30:00.000Z',
    updated: '2026-12-02T19:30:00.000Z',
  },
];
