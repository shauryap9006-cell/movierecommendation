import { useState, useEffect, useCallback } from 'react';
import { Movie } from '../types';
import { useToast } from '../context/ToastContext';

export interface FavoritedMovie {
  id: string;
  title: string;
  year: string;
  genre: string[];
  rating: string;
  poster: string;
  description: string;
  savedAt: number;
}

const STORAGE_KEY = 'fav_movies';
const MAX_FAVORITES = 50;

export const useFavorites = () => {
  const { showToast } = useToast();
  
  // Custom event approach for multi-component sync
  const getStoredFavorites = (): FavoritedMovie[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Failed to parse favorites', e);
      return [];
    }
  };

  const [favorites, setFavorites] = useState<FavoritedMovie[]>(getStoredFavorites());

  useEffect(() => {
    const handleStorageChange = () => {
      setFavorites(getStoredFavorites());
    };
    window.addEventListener('favorites-updated', handleStorageChange);
    // Also listen to actual storage events from other tabs
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('favorites-updated', handleStorageChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const addFavorite = useCallback((movie: Movie) => {
    try {
      const currentFavs = getStoredFavorites();
      
      if (currentFavs.length >= MAX_FAVORITES) {
        showToast('Storage full — remove some favorites first');
        return;
      }
      
      const id = String(movie.tmdb_id);
      if (currentFavs.some(f => f.id === id)) return;

      const newFavorite: FavoritedMovie = {
        id,
        title: movie.title,
        year: movie.release_date ? new Date(movie.release_date).getFullYear().toString() : 'N/A',
        genre: movie.genres || [],
        rating: movie.vote_average ? movie.vote_average.toString() : '0',
        poster: movie.poster_url || movie.poster_path || '',
        description: movie.overview || '',
        savedAt: Date.now()
      };

      const updated = [...currentFavs, newFavorite];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setFavorites(updated);
      window.dispatchEvent(new Event('favorites-updated'));
      showToast('Added to Favorites');
    } catch (error) {
      console.error('Failed to add favorite', error);
      showToast('Failed to save favorite');
    }
  }, [showToast]);

  const removeFavorite = useCallback((tmdb_id: number | string) => {
    try {
      const idStr = String(tmdb_id);
      const currentFavs = getStoredFavorites();
      const updated = currentFavs.filter(f => f.id !== idStr);
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setFavorites(updated);
      window.dispatchEvent(new Event('favorites-updated'));
      showToast('Removed from Favorites');
    } catch (error) {
      console.error('Failed to remove favorite', error);
    }
  }, [showToast]);

  const toggleFavorite = useCallback((movie: Movie) => {
    const id = String(movie.tmdb_id);
    const isFav = getStoredFavorites().some(f => f.id === id);
    if (isFav) {
      removeFavorite(movie.tmdb_id);
    } else {
      addFavorite(movie);
    }
  }, [addFavorite, removeFavorite]);

  const isFavorited = useCallback((tmdb_id: number | string) => {
    return favorites.some(f => f.id === String(tmdb_id));
  }, [favorites]);

  return {
    favorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorited
  };
};
