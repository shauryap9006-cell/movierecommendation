import React from 'react';
import { motion } from 'framer-motion';
import { Film, Heart } from 'lucide-react';
import { useFavorites } from '../hooks/useFavorites';

interface NavbarProps {
  onNavigateHome: () => void;
  onNavigateFavorites?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onNavigateHome, onNavigateFavorites }) => {
  const { favorites } = useFavorites();
  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <filter
            id="container-glass"
            x="-10%"
            y="-10%"
            width="120%"
            height="120%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.01 0.02"
              numOctaves="2"
              seed="1"
              result="turbulence"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="turbulence"
              scale="8"
              xChannelSelector="R"
              yChannelSelector="G"
              result="displaced"
            />
          </filter>
        </defs>
      </svg>

      <nav className="fixed left-0 right-0 top-2 z-[100] flex justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex w-full max-w-6xl items-center justify-between px-6 py-1.5 rounded-2xl liquid-glass-shadow bg-transparent backdrop-blur-2xl border border-white/10"
        >
          {/* Liquid Glass Background Layers */}
          <div className="liquid-layer-pro" />
          
          {/* Logo / Home */}
          <button
            onClick={onNavigateHome}
            className="relative z-10 group flex items-center gap-3 pl-2 pr-4 h-11 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all duration-500"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-transform group-hover:scale-110 group-hover:rotate-3">
              <Film className="h-4 w-4 text-black" strokeWidth={2.5} />
            </div>
            <span className="text-sm font-bold tracking-tight text-white/90">MoodFlick</span>
          </button>


          {/* Heart Nav Icon */}
          {onNavigateFavorites && (
            <button
              onClick={onNavigateFavorites}
              className="relative z-10 flex items-center justify-center h-10 w-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
              title="Favorites"
            >
              <Heart className="h-4 w-4 text-white/80" />
              {favorites.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white shadow-sm">
                  {favorites.length}
                </span>
              )}
            </button>
          )}

          {/* Subtle Shine Sweep */}
          <div className="shimmer-sweep-minimal" />
        </motion.div>
      </nav>
    </>
  );
};

export default Navbar;


