import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Movie } from '../types';
import { useFavorites } from '../hooks/useFavorites';

interface HeartButtonProps {
  movie: Movie;
  className?: string;
}

export const HeartButton: React.FC<HeartButtonProps> = ({ movie, className = '' }) => {
  const { toggleFavorite, isFavorited } = useFavorites();
  const favorited = isFavorited(movie.tmdb_id);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isDebouncing, setIsDebouncing] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    if (isDebouncing) return;
    
    setIsDebouncing(true);
    setIsAnimating(true);
    toggleFavorite(movie);
    
    setTimeout(() => {
      setIsAnimating(false);
    }, 300);

    setTimeout(() => {
      setIsDebouncing(false);
    }, 300);
  };

  return (
    <button
      onClick={handleClick}
      className={`icon-well panel-interactive flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(11,15,20,0.62)] text-[color:var(--color-text-light)] backdrop-blur-sm transition-all hover:bg-[rgba(255,255,255,0.08)] ${className}`}
      title={favorited ? 'Remove from Favorites' : 'Add to Favorites'}
    >
      <motion.div
        animate={isAnimating ? { scale: [0.8, 1.2, 1.0] } : { scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Heart
          className={`h-4 w-4 transition-colors duration-300 ${favorited ? 'fill-red-500 text-red-500' : 'text-white'}`}
        />
      </motion.div>
    </button>
  );
};
