export interface ReviewerPreview {
  id: string;
  user: string;
  userName: string;
  userAvatar?: string;
}

export interface Review extends ReviewerPreview {
  beer: string;
  score: number;
  comment?: string;
  taste_aroma?: string;
  created: string;
  updated: string;
}
