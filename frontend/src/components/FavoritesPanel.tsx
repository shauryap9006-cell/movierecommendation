import React from 'react';
import { motion } from 'framer-motion';
import { Heart, ChevronLeft } from 'lucide-react';
import { useFavorites } from '../hooks/useFavorites';
import MovieCard from './MovieCard';
import { Movie } from '../types';

interface FavoritesPanelProps {
  onBack: () => void;
  onSelectMovie: (movie: Movie) => void;
  onShare: (movie: Movie) => void;
}

const FavoritesPanel: React.FC<FavoritesPanelProps> = ({ onBack, onSelectMovie, onShare }) => {
  const { favorites } = useFavorites();

  // Convert favorited movies back to Movie type for MovieCard
  const mappedMovies: Movie[] = [...favorites]
    .sort((a, b) => b.savedAt - a.savedAt)
    .map((f) => ({
      tmdb_id: Number(f.id),
      title: f.title,
      release_date: f.year !== 'N/A' ? f.year : undefined,
      genres: f.genre,
      vote_average: Number(f.rating),
      poster_url: f.poster,
      overview: f.description,
    }));

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      className="mx-auto max-w-6xl px-4 space-y-8 py-6 md:px-6 md:space-y-10 md:py-10"
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="space-y-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-[color:var(--color-text)] transition-all hover:bg-white/10"
          >
            <ChevronLeft className="h-4 w-4" />
            Back home
          </button>

          <div className="space-y-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--color-muted)]">
              Your Library
            </p>
            <h2 className="text-4xl leading-none md:text-6xl">
              Saved <span className="gold-gradient-text text-red-500">Favorites</span>
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="label-pill">
            <Heart className="h-3 w-3 inline mr-1 fill-current text-red-500" />
            {favorites.length} saved
          </span>
        </div>
      </div>

      {favorites.length > 0 ? (
        <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {mappedMovies.map((movie, index) => (
            <MovieCard
              key={movie.tmdb_id}
              movie={movie}
              index={index}
              onClick={onSelectMovie}
              onShare={onShare}
              onInfo={onSelectMovie}
            />
          ))}
        </div>
      ) : (
        <div className="panel flex flex-col items-center justify-center gap-5 py-24 text-center">
          <Heart className="h-10 w-10 text-white/10" />
          <div className="space-y-3">
            <h3 className="text-3xl">Nothing saved yet</h3>
            <p className="max-w-xl text-sm leading-7 text-[color:var(--color-text)]">
              Tap the ♥ on any movie to save it to your personal favorites list.
            </p>
          </div>
        </div>
      )}
    </motion.section>
  );
};

export default FavoritesPanel;
