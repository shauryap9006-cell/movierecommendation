import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Calendar, Share2 } from 'lucide-react';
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
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xl"
          />

          <div className="fixed inset-0 flex items-center justify-center z-[101] p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 18 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="glass-nav-pro liquid-glass-shadow pointer-events-auto relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[2rem] md:flex-row bg-gradient-to-br from-slate-400/10 via-slate-500/5 to-transparent"
            >
              {/* EXIT BUTTON - Highly Visible */}
              <button 
                onClick={onClose}
                className="absolute right-6 top-6 z-[110] flex h-12 w-12 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md border border-white/20 transition-all hover:bg-white/20 hover:scale-105 hover:border-white/40 shadow-2xl"
                title="Close"
              >
                <X className="w-6 h-6" />
              </button>

              {/* POSTER SIDE */}
              <div className="relative w-full overflow-hidden md:w-[42%] shrink-0">
                <img 
                  src={movie.poster_url || 'https://via.placeholder.com/500x750?text=No+Poster'} 
                  alt={movie.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent md:bg-gradient-to-r md:from-transparent md:via-black/20 md:to-[#0a0a10]" />
              </div>

              {/* CONTENT SIDE */}
              <div className="flex w-full flex-col gap-8 overflow-y-auto overflow-x-hidden p-8 md:w-[58%] md:p-12 relative z-10 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {/* Subtle outer glow matched to purple vibe */}
                <div className="absolute -inset-1 opacity-20 blur-3xl pointer-events-none bg-[#5F4B8B]/30" />

                <div className="space-y-5 relative z-10 shrink-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white/90 border border-white/10 backdrop-blur-md">
                      <span className="h-2 w-2 rounded-full bg-[#5F4B8B] shadow-[0_0_8px_rgba(95,75,139,0.8)]" />
                      Movie Detail
                    </div>
                    {movie.release_date && (
                      <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white/60">
                        <Calendar className="h-3 w-3" />
                        {new Date(movie.release_date).getFullYear()}
                      </span>
                    )}
                  </div>
                  <h2 className="text-4xl leading-none md:text-6xl font-black text-white tracking-tight">
                    {movie.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3 relative z-10 shrink-0">
                  <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md px-4 py-2 shadow-lg">
                    <Star className="h-4 w-4 fill-current text-[#F7E017]" />
                    <span className="font-bold text-white">{movie.vote_average.toFixed(1)}</span>
                    <span className="text-xs text-white/60 font-medium">/ 10</span>
                  </div>
                  
                  <div className="flex gap-2 flex-wrap">
                    {movie.genres?.map(genre => (
                      <span
                        key={genre}
                        className="rounded-full border border-white/10 bg-white/5 backdrop-blur-md px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white/80 shadow-lg"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                </div>

                {movie.reason && (
                  <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 p-6 text-left backdrop-blur-xl shadow-2xl transition-all duration-500 bg-black/40 bg-gradient-to-br from-[#5F4B8B]/25 via-[#5F4B8B]/5 to-transparent hover:border-white/20 shrink-0">
                    <div className="absolute -inset-1 opacity-0 group-hover:opacity-20 transition-opacity duration-700 blur-2xl pointer-events-none bg-[#5F4B8B]" />
                    <div className="relative z-10">
                      <h4 className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#a89fd1]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#5F4B8B] shadow-[0_0_8px_rgba(95,75,139,0.8)]" />
                        Why it fits
                      </h4>
                      <p className="text-base leading-relaxed text-white/90 font-medium">
                        {movie.reason}
                      </p>
                    </div>
                  </div>
                )}

                <div className="space-y-4 relative z-10 shrink-0">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/50">
                    Storyline
                  </h4>
                  <p className="text-sm leading-relaxed text-white/70 font-medium">
                    {movie.overview}
                  </p>
                </div>

                <div className="mt-auto flex items-center gap-4 pt-6 relative z-10 shrink-0">
                  <HeartButton movie={movie} className="!h-14 !w-14 !bg-white/10 hover:!bg-white/20 !border !border-white/10 !shadow-xl backdrop-blur-md transition-all" />
                  <button 
                    onClick={() => onShare(movie)}
                    className="flex flex-1 h-14 items-center justify-center gap-3 rounded-2xl bg-white/10 text-white border border-white/10 backdrop-blur-md shadow-xl hover:bg-white/20 hover:scale-[1.02] transition-all font-bold group"
                    title="Share Movie"
                  >
                    <Share2 className="h-5 w-5 transition-transform group-hover:scale-110" />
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
