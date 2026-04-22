import { motion } from 'framer-motion';

interface SkeuoButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
  className?: string;
  type?: 'button' | 'submit';
}

export const SkeuoButton = ({ children, onClick, variant = 'primary', className = '', type = 'button' }: SkeuoButtonProps) => {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ y: 1, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={`relative group px-7 py-3.5 rounded-xl font-medium text-white/90 overflow-hidden ${className}`}
      style={{
        background: variant === 'primary'
          ? 'linear-gradient(180deg, #2a2a3a 0%, #14141c 100%)'
          : 'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)',
        boxShadow: `
          0 1px 0 0 rgba(255,255,255,0.15) inset,
          0 -1px 2px 0 rgba(0,0,0,0.4) inset,
          0 2px 0 0 rgba(0,0,0,0.5),
          0 4px 6px -1px rgba(0,0,0,0.3)
        `,
      }}
    >
      {/* Content */}
      <div className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </div>
      
      {/* Glossy Overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.04] to-transparent pointer-events-none" />
      
      {/* Inner Rim Light */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      
      {/* Pressure/Glow on hover */}
      <div 
        className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
          variant === 'primary' ? 'bg-indigo-500/10' : 'bg-white/5'
        }`} 
      />
      
      {/* Refraction effect on hover */}
      <div className="absolute -inset-x-20 -inset-y-10 group-hover:translate-x-[120%] transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12" />
    </motion.button>
  );
};
