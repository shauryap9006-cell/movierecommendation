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
          className="relative flex w-full max-w-6xl items-center justify-between pl-3 pr-6 py-1.5 rounded-2xl liquid-glass-shadow bg-transparent backdrop-blur-2xl border border-white/10"
        >
          {/* Liquid Glass Background Layers */}
          <div className="liquid-layer-pro" />

          {/* Logo / Home */}
          <button
            onClick={onNavigateHome}
            className="relative z-10 group flex items-center pl-1.5 pr-4 py-2 rounded-[20px] bg-[#0f141a] shadow-[0_10px_30px_rgba(0,0,0,0.6),inset_0_0_0.5px_rgba(255,255,255,0.05)] transition-all duration-500 hover:scale-[1.02] active:scale-95"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0c1117] shadow-[inset_0_0_10px_rgba(255,255,255,0.03)] mr-3 transition-transform duration-500 group-hover:scale-110">
              <div 
                className="w-3 h-3" 
                style={{ 
                  background: 'linear-gradient(135deg, #ff8c00, #ffb300)',
                  clipPath: 'polygon(0 0, 100% 50%, 0 100%)'
                }} 
              />
            </div>
            <span className="text-base font-medium tracking-wide text-[#d1d5db] font-['Inter',sans-serif]">MoodFlick</span>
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


