import React from 'react';
import { motion } from 'framer-motion';
import { Star, Share2, Info } from 'lucide-react';
import { HeartButton } from './HeartButton';
import { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
  onClick: (movie: Movie) => void;
  onShare: (movie: Movie) => void;
  onInfo: (movie: Movie) => void;
  index: number;
}

const MovieCard: React.FC<MovieCardProps> = ({ 
  movie, 
  onClick, 
  onShare,
  onInfo,
  index 
}) => {

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onShare(movie);
  };

  const handleInfoClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onInfo(movie);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55, delay: (index % 4) * 0.08 }}
      whileHover={{ y: -10, scale: 1.01, rotateX: 2.2, rotateY: -1.6 }}
      onClick={() => onClick(movie)}
      style={{ transformPerspective: 1400, transformStyle: 'preserve-3d' }}
      className="panel panel-interactive group relative flex h-full cursor-pointer flex-col overflow-hidden transition-all duration-300"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[color:var(--color-panel)] flex items-center justify-center">
        {movie.poster_url || movie.poster_path ? (
          <img 
            src={movie.poster_url || movie.poster_path} 
            alt={movie.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-zinc-900 text-2xl font-bold text-zinc-700 uppercase tracking-tighter">
            {movie.title.split(' ').map(n => n[0]).join('').slice(0, 3)}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(11,15,20,0.92)] via-[rgba(11,15,20,0.14)] to-transparent" />

        <div className="icon-well absolute left-4 top-4 flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium text-[color:var(--color-text-light)] backdrop-blur-sm">
          <Star className="h-3 w-3 fill-current text-[color:var(--color-accent)]" />
          <span>{movie.vote_average?.toFixed(1) || '0.0'}</span>
        </div>

        <div className="absolute right-4 top-4 flex flex-col gap-2">
          <HeartButton movie={movie} />
          <button 
            onClick={handleShareClick}
            className="icon-well panel-interactive flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(11,15,20,0.62)] text-[color:var(--color-text-light)] backdrop-blur-sm transition-all hover:bg-[rgba(255,255,255,0.08)]"
            title="Share Movie"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>

        <div className="absolute inset-0 flex items-center justify-center bg-[rgba(5,8,12,0.18)] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <button 
            onClick={handleInfoClick}
            className="icon-well panel-interactive flex h-14 w-14 items-center justify-center rounded-full text-[color:var(--color-text-light)] backdrop-blur-sm transition-transform duration-300 group-hover:scale-100"
          >
            <Info className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="space-y-2">
          <h3 className="min-h-[3rem] text-2xl leading-tight text-[color:var(--color-text-light)]">
            {movie.title}
          </h3>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--color-muted)]">
            {movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A'}
          </p>
        </div>

        {movie.reason && (
          <p className="border-l border-[color:var(--color-accent)] pl-4 text-xs leading-6 text-[color:var(--color-text-light)]/82 line-clamp-3">
            {movie.reason}
          </p>
        )}

        <p className="line-clamp-3 text-sm leading-6 text-[color:var(--color-text)]">
          {movie.overview}
        </p>

        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          {movie.genres?.slice(0, 3)?.map((genre) => (
            <span
              key={genre}
              className="rounded-full border border-white/8 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-muted)]"
            >
              {genre}
            </span>
          ))}
        </div>
      </div>
    </motion.article>
  );
};

export default MovieCard;
