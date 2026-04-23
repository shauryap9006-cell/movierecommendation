import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface MoodCardProps {
  title: string;
  index: number;
  description: string;
  onClick: () => void;
  variant?: 'happy' | 'sad' | 'angry' | 'romantic' | 'scared' | 'bored' | 'relaxed' | 'motivated';
  cardRef?: (node: HTMLButtonElement | null) => void;
  className?: string;
}

const colorConfig = {
  happy: {
    // Pantone 106 C - Sunny Yellow
    badge: "#F7E017",
    gradient: "from-[#F7E017]/25 via-[#F7E017]/5",
  },
  sad: {
    // Pantone Classic Blue 19-4052
    badge: "#0F4C81",
    gradient: "from-[#0F4C81]/25 via-[#0F4C81]/5",
  },
  angry: {
    // Pantone 18-1662 Fiery Red
    badge: "#D62027",
    gradient: "from-[#D62027]/25 via-[#D62027]/5",
  },
  romantic: {
    // Pantone 18-1750 Viva Magenta
    badge: "#BB2649",
    gradient: "from-[#BB2649]/25 via-[#BB2649]/5",
  },
  scared: {
    // Pantone 19-3520 Ultra Violet
    badge: "#5F4B8B",
    gradient: "from-[#5F4B8B]/25 via-[#5F4B8B]/5",
  },
  bored: {
    // Pantone 16-1364 Vibrant Orange
    badge: "#FF671F",
    gradient: "from-[#FF671F]/25 via-[#FF671F]/5",
  },
  relaxed: {
    // Pantone 13-0117 Green Ash
    badge: "#A0DAA9",
    gradient: "from-[#A0DAA9]/25 via-[#A0DAA9]/5",
  },
  motivated: {
    // Pantone 17-4540 Hawaiian Ocean
    badge: "#008BB0",
    gradient: "from-[#008BB0]/25 via-[#008BB0]/5",
  },
};

const MoodCard: React.FC<MoodCardProps> = ({
  title,
  index,
  description,
  onClick,
  variant = 'happy',
  cardRef,
  className = '',
}) => {
  const { badge: badgeColor, gradient: gradientClasses } = colorConfig[variant];
  
  return (
    <motion.button
      ref={cardRef}
      type="button"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      whileHover={{ y: -6, scale: 1.015 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      onClick={onClick}
      className={cn(
        "group relative flex min-h-[160px] flex-col justify-between overflow-hidden rounded-3xl border border-white/10 p-6 text-left backdrop-blur-sm shadow-xl transition-[border-color,background-color,box-shadow] duration-300 will-change-transform",
        "bg-black/40 bg-gradient-to-br to-transparent hover:border-white/20",
        gradientClasses,
        className
      )}
    >
      {/* Intense glow matched to badge color - Optimized with opacity only */}
      <div 
        className="absolute -inset-1 opacity-0 group-hover:opacity-20 transition-opacity duration-700 blur-2xl pointer-events-none"
        style={{ backgroundColor: badgeColor }}
      />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col justify-between">
        <div className="space-y-4">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white/90 border border-white/10 w-fit">
            <span 
              className="h-2 w-2 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.5)]" 
              style={{ backgroundColor: badgeColor }}
            />
            Mood {String(index + 1).padStart(2, '0')}
          </div>

          <div className="space-y-1">
            <h3 className="text-2xl font-black tracking-tight text-white">{title}</h3>
            <p className="text-xs font-medium leading-relaxed text-white/50 line-clamp-2 max-w-[200px]">
              {description}
            </p>
          </div>
        </div>

        {/* Action Icon */}
        <div className="mt-4 flex items-center justify-end">
          <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center border border-white/10 group-hover:bg-white group-hover:text-black transition-all duration-300">
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </div>
        </div>
      </div>
    </motion.button>
  );
};

export default MoodCard;
