// components/ui/gradient-card.tsx

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { cn } from "../../lib/utils"; // Updated to relative path

// Define variants for the card's overall style using cva
const cardVariants = cva(
  "relative flex flex-col justify-between h-full w-full overflow-hidden rounded-3xl p-6 border border-white/10 shadow-2xl transition-all duration-500 group backdrop-blur-xl",
  {
    variants: {
      gradient: {
        orange: "bg-gradient-to-br from-[#F7E017]/25 via-[#F7E017]/5 to-transparent", // Pantone Sunny Yellow
        gray: "bg-gradient-to-br from-slate-400/20 via-slate-500/10 to-transparent",
        purple: "bg-gradient-to-br from-[#5F4B8B]/25 via-[#5F4B8B]/5 to-transparent", // Pantone Ultra Violet
        green: "bg-gradient-to-br from-[#A0DAA9]/25 via-[#A0DAA9]/5 to-transparent", // Pantone Green Ash
      },
    },
    defaultVariants: {
      gradient: "gray",
    },
  }
);

// Define the props interface for type safety and reusability
export interface GradientCardProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof cardVariants> {
  badgeText: string;
  badgeColor: string;
  title: string;
  description: string;
  ctaText: string;
  ctaHref?: string;
  imageUrl: string;
}

const GradientCard = React.forwardRef<HTMLDivElement, GradientCardProps>(
  ({ className, gradient, badgeText, badgeColor, title, description, ctaText, ctaHref = "#", imageUrl, ...props }, ref) => {
    
    const cardAnimation = {
      rest: { scale: 1, y: 0 },
      hover: { scale: 1.02, y: -8 },
    };

    const imageAnimation = {
      rest: { scale: 1, rotate: 0, y: 0 },
      hover: { scale: 1.1, rotate: -4, y: -4 },
    };

    return (
      <motion.div
        variants={cardAnimation}
        initial="rest"
        whileHover="hover"
        animate="rest"
        className="h-full"
        ref={ref}
      >
        <div
          className={cn(cardVariants({ gradient }), className)}
          {...props}
        >
          {/* Subtle outer glow matched to badge color */}
          <div 
            className="absolute -inset-1 opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-2xl pointer-events-none"
            style={{ backgroundColor: badgeColor }}
          />

          {/* Square Image Thumbnail */}
          <div className="absolute -bottom-2 -right-2 w-32 h-32 md:w-36 md:h-36 z-0">
            <motion.div
              variants={imageAnimation}
              className="w-full h-full rounded-2xl overflow-hidden border border-white/20 shadow-2xl"
            >
              <img
                src={imageUrl}
                alt={title}
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>

          {/* Card Content */}
          <div className="z-10 flex flex-col h-full relative">
            {/* Badge */}
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white/90 border border-white/10 backdrop-blur-md w-fit">
              <span 
                className="h-2 w-2 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.5)]" 
                style={{ backgroundColor: badgeColor }}
              />
              {badgeText}
            </div>

            {/* Title and Description */}
            <div className="flex-grow">
              <h3 className="text-3xl font-black text-white mb-2 tracking-tight">{title}</h3>
              <p className="text-white/60 text-xs leading-relaxed max-w-[160px] md:max-w-[180px] font-medium">{description}</p>
            </div>
            
            {/* Call to Action */}
            <div className="mt-auto pt-6 flex items-center gap-2 text-xs font-bold text-white group-hover:text-white transition-colors">
              <span className="opacity-70 group-hover:opacity-100 transition-opacity">{ctaText}</span>
              <div className="h-6 w-6 rounded-full bg-white/10 flex items-center justify-center border border-white/10 group-hover:bg-white group-hover:text-black transition-all">
                <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }
);
GradientCard.displayName = "GradientCard";

export { GradientCard, cardVariants };
