export interface Movie {
  tmdb_id: number;
  title: string;
  reason?: string;
  poster_path?: string;
  poster_url?: string;
  vote_average: number;
  release_date?: string;
  overview?: string;
  genres?: string[];
}

interface RecommendationBaseResponse {
  recommendations: Movie[];
}

export interface RecommendationResponse extends RecommendationBaseResponse {
  mood: string;
}

export interface SimilarDiscoveryResponse extends RecommendationBaseResponse {
  reference_movie: string;
}

export interface Review {
  tmdb_id: number;
  session_id: string;
  rating: number;
  review_text: string;
  created_at: string;
}

export interface ReviewStats {
  average_rating: number;
  total_reviews: number;
  reviews: Review[];
}

export interface Favourite {
  _id?: string;
  session_id: string;
  tmdb_id: number;
  title: string;
  poster_path?: string;
  poster_url?: string;
  vote_average: number;
  overview?: string;
  genres?: string[];
  saved_at: string;
}
