import axios from 'axios';
import type {
  RecommendationResponse,
  SimilarDiscoveryResponse,
  Movie,
  Favourite,
  ReviewStats,
} from '../types';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Session ID Management
const getSessionId = (): string => {
  let sessionId = localStorage.getItem('moodflick_session_id');
  if (!sessionId) {
    try {
      sessionId = crypto.randomUUID();
    } catch (e) {
      console.warn("crypto.randomUUID failed, falling back to math.random", e);
      sessionId = Math.random().toString(36).substring(2, 11) +
        Math.random().toString(36).substring(2, 11);
    }
    localStorage.setItem('moodflick_session_id', sessionId);
  }
  return sessionId;
};

// Interceptor to add Session ID to headers
api.interceptors.request.use((config) => {
  const sessionId = getSessionId();
  config.headers['X-Session-ID'] = sessionId;
  return config;
});

// Local Storage Helpers
const STORAGE_KEY = 'moodflick_favourites';

const getLocalFavourites = (): Movie[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const parsed = JSON.parse(data);
    const favs = Array.isArray(parsed) ? parsed : [];
    
    // Automatic Migration & Cleaning
    return favs.map(f => {
      const normalized = normalizeMovie(f);
      // If we recovered a missing ID, we should ideally save it back, 
      // but mapping here ensures the runtime is clean.
      return normalized;
    }).filter(f => f.tmdb_id != null);
  } catch (e) {
    console.error("Failed to parse local favourites", e);
    return [];
  }
};

const saveLocalFavourites = (favs: Movie[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favs));
  } catch (e) {
    console.error("Failed to save favourites", e);
  }
};

// Helper to ensure movie has a consistent TMDB ID - checks ALL possible keys
const normalizeMovie = (movie: any): Movie => {
  if (!movie) return movie;
  
  // Aggressive ID recovery: check every possible variant
  const rawId = movie.tmdb_id || movie.id || movie.movie_id || movie.tmdb || movie._id;
  const tmdb_id = rawId ? Number(rawId) : undefined;
  
  // Ensure the poster URL is absolutely correct
  let poster_url = movie.poster_url;
  if (!poster_url && movie.poster_path) {
    poster_url = `https://image.tmdb.org/t/p/w500${movie.poster_path}`;
  }

  return {
    ...movie,
    tmdb_id: (tmdb_id != null && !isNaN(tmdb_id)) ? tmdb_id : undefined,
    poster_url: poster_url || movie.poster_url
  };
};

export const apiService = {
  // Recommendations
  getRecommendations: async (mood: string): Promise<RecommendationResponse> => {
    const response = await api.get<RecommendationResponse>(`/recommend`, {
      params: { mood },
    });
    if (response.data.recommendations) {
      response.data.recommendations = response.data.recommendations.map(normalizeMovie);
    }
    return response.data;
  },

  getSimilarDiscovery: async (title: string): Promise<SimilarDiscoveryResponse> => {
    const response = await api.get<SimilarDiscoveryResponse>(`/similar-discovery`, {
      params: { title },
    });
    if (response.data.recommendations) {
      response.data.recommendations = response.data.recommendations.map(normalizeMovie);
    }
    return response.data;
  },

  // Trending
  getTrendingMovies: async (): Promise<Movie[]> => {
    const response = await api.get<Movie[]>(`/trending`);
    return response.data.map(normalizeMovie);
  },

  // Search
  searchMovies: async (query: string): Promise<Movie[]> => {
    const response = await api.get<Movie[]>(`/search`, {
      params: { q: query },
    });
    return response.data.map(normalizeMovie);
  },

  // Favourites / Collection
  getFavourites: async (): Promise<Movie[]> => {
    return getLocalFavourites();
  },

  addFavourite: async (movie: Movie): Promise<{ message: string }> => {
    const normalized = normalizeMovie(movie);
    if (!normalized.tmdb_id) {
      console.error("Add failed: No valid ID found in movie object", movie);
      throw new Error("Missing TMDB ID");
    }
    
    const favs = getLocalFavourites();
    const alreadyExists = favs.some(f => f.tmdb_id === normalized.tmdb_id);
    
    if (!alreadyExists) {
      console.log("Adding to collection:", normalized.title, normalized.tmdb_id);
      saveLocalFavourites([normalized, ...favs]);
    }
    return { message: "Added to collection" };
  },

  removeFavourite: async (tmdbId: number): Promise<{ message: string }> => {
    const favs = getLocalFavourites();
    const filtered = favs.filter(f => f.tmdb_id !== tmdbId);
    saveLocalFavourites(filtered);
    return { message: "Removed from collection" };
  },

  // Reviews
  getReviews: async (tmdbId: number): Promise<ReviewStats> => {
    const response = await api.get<ReviewStats>(`/reviews/${tmdbId}`);
    return response.data;
  },

  submitReview: async (tmdbId: number, rating: number, text: string): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>(`/reviews`, {
      tmdb_id: tmdbId,
      rating,
      review_text: text,
      session_id: 'temp', // Backend will replace with header value
    });
    return response.data;
  },
};
