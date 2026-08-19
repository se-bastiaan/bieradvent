export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'admin' | 'user';
  created?: string;
  updated?: string;
}

export interface Beer {
  id: string;
  unlock_date: string;
  name: string;
  brewery: string;
  style: string;
  abv: number;
  ibu?: number;
  ebc?: number;
  serving_temp?: string;
  tasting_notes?: string;
  image?: string;
  description?: string;
  created?: string;
  updated?: string;
}

export interface Review {
  id: string;
  beer: string;
  user: string;
  userName: string;
  userAvatar?: string;
  score: number;
  comment?: string;
  taste_aroma?: string;
  created: string;
  updated: string;
}

export interface BeerStats {
  beerId: string;
  averageScore: number;
  totalReviews: number;
  scoreDistribution: { [range: string]: number };
}
