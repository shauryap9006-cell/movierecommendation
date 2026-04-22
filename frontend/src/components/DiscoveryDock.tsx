import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, Sparkles, X } from 'lucide-react';

interface DiscoveryDockProps {
  onSearch: (query: string) => void;
}

const DiscoveryDock: React.FC<DiscoveryDockProps> = ({ onSearch }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1280);
  const inputRef = useRef<HTMLInputElement>(null);

  // Track window width for responsive expanded size
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-focus input when expanded
  useEffect(() => {
    if (isExpanded) {
      setTimeout(() => inputRef.current?.focus(), 120);
    } else {
      setQuery('');
    }
  }, [isExpanded]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsExpanded(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!query.trim()) return;
      onSearch(query.trim());
      setIsExpanded(false);
    },
    [query, onSearch]
  );

  return (
    <>
      {/* Backdrop — fades in when expanded */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            key="dock-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[29] bg-black/40 backdrop-blur-sm"
            onClick={() => setIsExpanded(false)}
          />
        )}
      </AnimatePresence>

      {/* Dock pill */}
      <div className="fixed bottom-6 left-0 right-0 flex justify-center z-30 pointer-events-none">
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 380, damping: 36 }}
          className="pointer-events-auto panel flex items-center overflow-hidden bg-[#030305]/80 backdrop-blur-2xl border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.65)]"
          style={{
            height: 94,
            borderRadius: 47,
            width: isExpanded ? Math.min(windowWidth - 48, 680) : 305,
          }}
        >
          {/* ── Compact State ── */}
          <AnimatePresence mode="wait">
            {!isExpanded ? (
              <motion.div
                key="compact"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="flex w-full items-center justify-between px-8 h-full cursor-pointer"
                onClick={() => setIsExpanded(true)}
              >
                <div className="flex flex-col items-start gap-0.5 text-left">
                  <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-[color:var(--color-muted)]">
                    Quick Access
                  </span>
                  <span className="text-base font-medium text-[color:var(--text-pearl)]">
                    Search Movies
                  </span>
                </div>

                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.94 }}
                  className="h-12 w-12 icon-well flex items-center justify-center rounded-full text-[color:var(--color-accent)] shadow-lg shrink-0"
                >
                  <Search className="h-5 w-5" />
                </motion.div>
              </motion.div>
            ) : (
              /* ── Expanded Search State ── */
              <motion.form
                key="expanded"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onSubmit={handleSubmit}
                className="flex w-full items-center gap-3 px-8"
              >
                <Sparkles className="h-5 w-5 text-[color:var(--color-accent)] shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search movies, moods, directors…"
                  className="min-w-0 flex-1 bg-transparent text-base text-[color:var(--text-pearl)] placeholder:text-[color:var(--text-mist)] outline-none"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <motion.button
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.94 }}
                    type="submit"
                    className="h-11 w-11 icon-well flex items-center justify-center rounded-full text-[color:var(--color-accent)] shadow-lg"
                  >
                    <ArrowRight className="h-5 w-5" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsExpanded(false);
                    }}
                    className="h-11 w-11 flex items-center justify-center rounded-full text-[color:var(--color-muted)] hover:text-[color:var(--text-pearl)] transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </motion.button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </>
  );
};

export default DiscoveryDock;
