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
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: (index % 5) * 0.05 }}
      whileHover={{ y: -6, scale: 1.02 }}
      onClick={() => onClick(movie)}
      className="group relative flex cursor-pointer flex-col gap-3 transition-all duration-300"
    >
      {/* Poster Container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-[#0b0f14] shadow-[0_8px_30px_rgba(0,0,0,0.5),inset_0_0_0.5px_rgba(255,255,255,0.1)] border border-white/5 group-hover:border-white/10 transition-colors duration-300">
        {movie.poster_url || movie.poster_path ? (
          <img 
            src={movie.poster_url || movie.poster_path} 
            alt={movie.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-zinc-900/50 text-xl font-bold text-zinc-600 uppercase tracking-tighter">
            {movie.title.split(' ').map(n => n[0]).join('').slice(0, 3)}
          </div>
        )}
        
        {/* Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Top Info (Rating) */}
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold text-white border border-white/10 shadow-lg">
          <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
          <span>{movie.vote_average?.toFixed(1) || '0.0'}</span>
        </div>

        {/* Hover Actions */}
        <div className="absolute right-3 top-3 flex flex-col gap-2 translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
          <HeartButton movie={movie} />
          <button 
            onClick={handleShareClick}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 backdrop-blur-md text-white hover:bg-white/20 transition-all border border-white/10 shadow-lg"
            title="Share Movie"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Info Overlay on Hover */}
        <div className="absolute inset-x-0 bottom-0 p-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 flex flex-col gap-2">
          {movie.reason ? (
            <p className="text-[11px] text-white/90 line-clamp-3 leading-relaxed drop-shadow-md font-['Inter',sans-serif]">
              <span className="text-amber-400 font-semibold mr-1.5 uppercase tracking-wider text-[9px]">Match:</span>
              {movie.reason}
            </p>
          ) : (
            <p className="text-[11px] text-white/80 line-clamp-3 leading-relaxed drop-shadow-md font-['Inter',sans-serif]">
              {movie.overview}
            </p>
          )}
          <button 
            onClick={handleInfoClick}
            className="mt-1 flex items-center justify-center gap-2 w-full py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white text-xs font-medium backdrop-blur-md transition-colors"
          >
            <Info className="h-3.5 w-3.5" />
            More Details
          </button>
        </div>
      </div>

      {/* Persistent Info Below Poster */}
      <div className="flex flex-col px-1">
        <h3 className="truncate text-[15px] font-semibold text-[#d1d5db] group-hover:text-white transition-colors font-['Inter',sans-serif]">
          {movie.title}
        </h3>
        <div className="flex items-center justify-between mt-1">
          <p className="text-[11px] font-medium tracking-wider text-[#d1d5db]/40 uppercase">
            {movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A'}
          </p>
          <div className="flex gap-1.5 overflow-hidden">
            {movie.genres?.slice(0, 2).map((genre) => (
              <span
                key={genre}
                className="rounded px-1.5 py-0.5 text-[9px] font-medium tracking-widest uppercase text-[#d1d5db]/30 border border-white/5 whitespace-nowrap"
              >
                {genre}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default MovieCard;
