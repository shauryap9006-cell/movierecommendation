import { motion } from 'framer-motion';
import { useRef, useState } from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
}

export const GlassCard = ({ children, className = '' }: GlassCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setRotate({ x: y * -8, y: x * 8 });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setRotate({ x: 0, y: 0 })}
      animate={{ rotateX: rotate.x, rotateY: rotate.y }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      style={{ transformStyle: 'preserve-3d', transformPerspective: 1000 }}
      className={`relative group ${className}`}
    >
      {/* Outer glow */}
      <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-cyan-500/10 to-rose-500/20 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-700" />
      
      {/* Glass body */}
      <div
        className="relative rounded-2xl overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(28,28,40,0.65) 0%, rgba(18,18,26,0.45) 100%)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: `
            0 1px 0 0 rgba(255,255,255,0.12) inset,
            0 -1px 0 0 rgba(0,0,0,0.3) inset,
            0 20px 40px -15px rgba(0,0,0,0.7),
            0 8px 16px -8px rgba(0,0,0,0.5)
          `,
        }}
      >
        {/* Top highlight sheen */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
        
        {/* Inner light refraction */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.04] via-transparent to-transparent pointer-events-none" />
        
        {/* Content */}
        <div className="relative z-10 p-6">{children}</div>

        {/* Bottom shadow ridge */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-black/60 to-transparent" />
      </div>
    </motion.div>
  );
};
