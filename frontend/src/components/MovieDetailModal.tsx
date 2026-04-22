import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Calendar, Share2, Heart } from 'lucide-react';
import { HeartButton } from './HeartButton';
import { Movie } from '../types';
import { cn } from '../lib/utils';

interface MovieDetailModalProps {
  movie: Movie | null;
  isOpen: boolean;
  onClose: () => void;
  onShare: (movie: Movie) => void;
}

const MovieDetailModal: React.FC<MovieDetailModalProps> = ({ 
  movie, 
  isOpen, 
  onClose, 
  onShare
}) => {
  if (!movie) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-[rgba(4,7,11,0.82)] backdrop-blur-md"
          />

          <div className="fixed inset-0 flex items-center justify-center z-[101] p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 18 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="panel cinematic-glow pointer-events-auto relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden md:flex-row"
            >
              <button 
                onClick={onClose}
                className="icon-well panel-interactive absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full text-[color:var(--color-text-light)] hover:bg-[rgba(255,255,255,0.08)]"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative w-full overflow-hidden md:w-[42%]">
                <img 
                  src={movie.poster_url || 'https://via.placeholder.com/500x750?text=No+Poster'} 
                  alt={movie.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(7,10,15,0.92)] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[rgba(7,10,15,0.2)]" />
              </div>

              <div className="flex w-full flex-col gap-7 overflow-y-auto p-7 md:w-[58%] md:p-10">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--color-muted)]">
                    <span className="label-pill">Movie Detail</span>
                    {movie.release_date && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(movie.release_date).getFullYear()}
                      </span>
                    )}
                  </div>
                  <h2 className="text-4xl leading-none md:text-6xl">
                    {movie.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 rounded-full border border-white/8 bg-white/[0.03] px-3 py-1.5">
                    <Star className="h-4 w-4 fill-current text-[color:var(--color-accent)]" />
                    <span className="font-semibold text-[color:var(--color-text-light)]">{movie.vote_average.toFixed(1)}</span>
                    <span className="text-xs text-[color:var(--color-muted)]">/ 10</span>
                  </div>
                  
                  <div className="flex gap-2">
                    {movie.genres?.map(genre => (
                      <span
                        key={genre}
                        className="rounded-full border border-white/8 px-3 py-1.5 text-xs uppercase tracking-[0.16em] text-[color:var(--color-muted)]"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                </div>

                {movie.reason && (
                  <div className="rounded-3xl border border-white/8 bg-white/[0.03] p-5">
                    <h4 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--color-muted)]">
                      Why it fits
                    </h4>
                    <p className="text-sm leading-7 text-[color:var(--color-text-light)]/85">
                      {movie.reason}
                    </p>
                  </div>
                )}

                <div className="space-y-4">
                  <h4 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--color-muted)]">
                    Storyline
                  </h4>
                  <p className="text-sm leading-7 text-[color:var(--color-text)]">
                    {movie.overview}
                  </p>
                </div>

                  <div className="mt-auto flex items-center gap-4 pt-4">
                    <HeartButton movie={movie} className="!h-14 !w-14 !bg-white/[0.03] hover:!bg-white/[0.06]" />
                    <button 
                      onClick={() => onShare(movie)}
                      className="icon-well panel-interactive flex flex-1 h-14 items-center justify-center gap-2 rounded-2xl bg-white/[0.03] text-[color:var(--color-text-light)] hover:bg-white/[0.06] font-bold"
                      title="Share Movie"
                    >
                      <Share2 className="h-5 w-5" />
                      <span>Share with Friends</span>
                    </button>
                  </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default MovieDetailModal;
