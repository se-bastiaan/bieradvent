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
