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

export interface BeerStats {
  beerId: string;
  averageScore: number;
  totalReviews: number;
  scoreDistribution: { [range: string]: number };
}
