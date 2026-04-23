import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PreloaderProps {
  onComplete: () => void;
  onSplitStart: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete, onSplitStart }) => {
  const [phase, setPhase] = useState<'loading' | 'prepare' | 'transform' | 'split' | 'reveal' | 'done'>('loading');

  useEffect(() => {
    // 1. Loading (0 - 2.5s)
    const prepareTimer = setTimeout(() => {
      setPhase('prepare');
    }, 2500);

    // 2. Prepare (2.5s - 3s)
    const transformTimer = setTimeout(() => {
      setPhase('transform');
    }, 3000);

    // 3. Transform (3s - 3.6s)
    const splitTimer = setTimeout(() => {
      setPhase('split');
      onSplitStart(); // Trigger AppShell reveal sequence
    }, 3600);

    // 4. Split (3.6s - 4.4s)
    const revealTimer = setTimeout(() => {
      setPhase('reveal');
    }, 4400);

    // 5. Reveal (4.4s - 5s)
    const doneTimer = setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 5000);

    return () => {
      clearTimeout(prepareTimer);
      clearTimeout(transformTimer);
      clearTimeout(splitTimer);
      clearTimeout(revealTimer);
      clearTimeout(doneTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === 'done') return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center overflow-hidden pointer-events-none">

      {/* Background Panels */}
      <motion.div
        className="absolute left-0 top-0 h-full w-1/2 bg-[#05080c]"
        initial={{ x: 0 }}
        animate={{ x: (phase === 'split' || phase === 'reveal') ? '-100%' : 0 }}
        transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
      />

      <motion.div
        className="absolute right-0 top-0 h-full w-1/2 bg-[#05080c]"
        initial={{ x: 0 }}
        animate={{ x: (phase === 'split' || phase === 'reveal') ? '100%' : 0 }}
        transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
      />

      {/* Floating Particles */}
      <div className="absolute inset-0 z-30 overflow-hidden pointer-events-none mix-blend-screen">
        {[...Array(25)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-amber-400"
            style={{
              width: Math.random() * 3 + 1,
              height: Math.random() * 3 + 1,
              left: "50%",
              top: "50%",
              boxShadow: "0 0 10px 2px rgba(245, 158, 11, 0.8)"
            }}
            initial={{
              x: `${(Math.random() - 0.5) * 20}vw`,
              y: `${(Math.random() - 0.5) * 20}vh`,
              opacity: 0
            }}
            animate={{
              x: `${(Math.random() - 0.5) * 100}vw`,
              y: `${(Math.random() - 0.5) * 100}vh`,
              opacity: (phase === 'loading' || phase === 'prepare') ? [0, 0.8, 0] : 0,
              scale: phase === 'prepare' ? 1.5 : 1
            }}
            transition={{
              duration: Math.random() * 4 + 3,
              repeat: phase === 'loading' ? Infinity : 0,
              ease: "linear"
            }}
          />
        ))}
      </div>



      {/* Portal Ring & Light Rays */}
      <motion.div
        className="absolute z-20 flex items-center justify-center"
        initial={{ scale: 1, opacity: 1 }}
        animate={{
          scale: phase === 'prepare' ? 0.9 : phase === 'transform' || phase === 'split' || phase === 'reveal' ? 0 : 1,
          opacity: phase === 'transform' || phase === 'split' || phase === 'reveal' ? 0 : 1,
        }}
        transition={{ duration: phase === 'prepare' ? 0.5 : 0.4, ease: "backIn" }}
      >
        {/* Light Rays */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center pointer-events-none mix-blend-screen"
          animate={{
            rotate: phase === 'loading' ? 360 : phase === 'prepare' ? 360 + 45 : 0,
            opacity: phase === 'prepare' ? 1 : phase === 'loading' ? 0.4 : 0
          }}
          transition={{
            rotate: { duration: phase === 'loading' ? 20 : 2, ease: "linear", repeat: phase === 'loading' ? Infinity : 0 },
            opacity: { duration: 0.5 }
          }}
        >
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute w-[2px] h-[400px] bg-gradient-to-t from-transparent via-amber-500/40 to-transparent"
              style={{ transform: `rotate(${i * 30}deg)` }}
            />
          ))}
        </motion.div>

        {/* Portal Ring */}
        <motion.div
          className="absolute w-24 h-24 rounded-full border-[2px] border-amber-500/80 mix-blend-screen"
          style={{
            boxShadow: "0 0 40px 10px rgba(245, 158, 11, 0.4), inset 0 0 20px 5px rgba(245, 158, 11, 0.3)",
          }}
          animate={{
            rotate: phase === 'loading' ? -360 : 0,
            opacity: phase === 'prepare' ? 1 : phase === 'loading' ? 0.8 : 0,
            boxShadow: phase === 'prepare'
              ? "0 0 80px 25px rgba(245, 158, 11, 0.9), inset 0 0 40px 15px rgba(245, 158, 11, 0.7)"
              : "0 0 40px 10px rgba(245, 158, 11, 0.4), inset 0 0 20px 5px rgba(245, 158, 11, 0.3)"
          }}
          transition={{
            rotate: { duration: 12, repeat: Infinity, ease: "linear" },
            boxShadow: { duration: 0.5 }
          }}
        >
          {/* Subtle inner dashed ring for detail */}
          <div className="absolute inset-2 rounded-full border border-dashed border-amber-400/40" />
        </motion.div>
      </motion.div>

      {/* Center Logo (Stays through split, shrinks at reveal) */}
      <motion.div
        className="absolute z-40 flex items-center justify-center"
        animate={{
          scale: phase === 'reveal' || phase === 'done' ? 0 : phase === 'prepare' ? 0.9 : 1,
          opacity: phase === 'reveal' || phase === 'done' ? 0 : 1,
        }}
        transition={{ duration: 0.5, ease: "backIn" }}
      >
        <svg width="48" height="48" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_0_15px_rgba(245,158,11,1)]">
          <path d="M50 10 L10 85 L25 85 L50 35 L75 85 L90 85 L50 10Z" fill="#f59e0b" />
          <path d="M50 50 L35 75 L65 75 L50 50Z" fill="#f59e0b" />
        </svg>
      </motion.div>

    </div>
  );
};

export default Preloader;
