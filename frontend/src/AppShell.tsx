import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, Film, LayoutGrid, Loader2 } from 'lucide-react';
import MovieCard from './components/MovieCard';
import MovieDetailModal from './components/MovieDetailModal';
import MoodCard from './components/MoodCard';
import { UnicornBackground } from './components/UnicornBackground';
import { SkeuoButton } from './components/SkeuoButton';
import { GradientCard } from './components/ui/gradient-card';
import DiscoveryDock from './components/DiscoveryDock';
import Navbar from './components/Navbar';
import FavoritesPanel from './components/FavoritesPanel';
import Preloader from './components/Preloader';
import { apiService } from './services/api';

import type { Movie } from './types';

const MOODS = [
  {
    mood: 'Happy/Excited',
    label: 'Happy / Excited',
    note: 'Fast, upbeat, and easy to ride with.',
    variant: 'happy',
  },
  {
    mood: 'Sad/Melancholy',
    label: 'Sad / Melancholy',
    note: 'Tender dramas and softer emotional arcs.',
    variant: 'sad',
  },
  {
    mood: 'Angry/Frustrated',
    label: 'Angry / Frustrated',
    note: 'Lean action, tension, and hard momentum.',
    variant: 'angry',
  },
  {
    mood: 'Romantic/Lovey',
    label: 'Romantic / Lovey',
    note: 'Warm chemistry and intimate storytelling.',
    variant: 'romantic',
  },
  {
    mood: 'Scared/Thriller-seeking',
    label: 'Scared / Thriller-Seeking',
    note: 'Thrillers and horror with tight pacing.',
    variant: 'scared',
  },
  {
    mood: 'Bored/Need Adventure',
    label: 'Bored / Need Adventure',
    note: 'Bigger worlds, scale, and movement.',
    variant: 'bored',
  },
  {
    mood: 'Relaxed/Chill',
    label: 'Relaxed / Chill',
    note: 'Gentle viewing with lighter emotional weight.',
    variant: 'relaxed',
  },
  {
    mood: 'Motivated/Inspired',
    label: 'Motivated / Inspired',
    note: 'Stories built on drive, discipline, and lift.',
    variant: 'motivated',
  },
] as const;


const HOME_CARDS = [
  {
    id: 'mood',
    title: 'Mood',
    eyebrow: 'Eight tuned lanes',
    description: 'Pick the emotional direction first, then let the engine tighten the list.',
    icon: LayoutGrid,
  },
  {
    id: 'surprise',
    title: 'Surprise',
    eyebrow: 'One click',
    description: 'Skip the debate and get a fresh random recommendation set instantly.',
    icon: Film,
  },
] as const;

type View = 'home' | 'recommendations' | 'search' | 'favorites';

function AppShell() {
  const [view, setView] = useState<View>('home');
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMovieForDetail, setSelectedMovieForDetail] = useState<Movie | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  const [preloaderActive, setPreloaderActive] = useState(true);
  const [appVisible, setAppVisible] = useState(false);


  const homeSceneRef = useRef<HTMLDivElement | null>(null);
  const homeCardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const moodOptionRefs = useRef<Array<HTMLButtonElement | null>>([]);




  useEffect(() => {
    if (view !== 'home') return;

    const ctx = gsap.context(() => {
      const cards = homeCardRefs.current.filter(Boolean);

      gsap.fromTo(
        cards,
        { autoAlpha: 0, y: 32 },
        { autoAlpha: 1, y: 0, duration: 0.85, ease: 'power3.out', stagger: 0.1 }
      );
    }, homeSceneRef);

    return () => ctx.revert();
  }, [view]);

  useEffect(() => {
    if (!showMoodPicker || view !== 'home') return;

    const buttons = moodOptionRefs.current.filter(Boolean);
    gsap.fromTo(
      buttons,
      { autoAlpha: 0, y: 16 },
      { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', stagger: 0.05 }
    );
  }, [showMoodPicker, view]);


  const handleMoodSelect = async (mood: string, label: string) => {
    setSelectedMood(label);
    setErrorMessage(null);
    setShowMoodPicker(false);
    setLoading(true);
    setView('recommendations');

    try {
      const data = await apiService.getRecommendations(mood);
      setMovies(data.recommendations);
    } catch (error) {
      console.error('Failed to fetch recommendations', error);
      setMovies([]);
      setErrorMessage('Could not load recommendations right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleHomeAction = (actionId: (typeof HOME_CARDS)[number]['id']) => {
    if (actionId === 'mood') {
      setShowMoodPicker((current) => !current);
      return;
    }

    if (actionId === 'surprise') {
      void handleMoodSelect('Random', 'Surprise');
      return;
    }
  };


  const handleShare = async (movie: Movie) => {
    const shareData = {
      title: movie.title,
      text: `Check out this movie: ${movie.title}`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Error sharing', err);
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(`${movie.title} - Check it out on MoodFlick!`);
      alert('Movie title copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };


  const navigateHome = () => {
    setView('home');
    setSelectedMood(null);
    setErrorMessage(null);
    setMovies([]);
    setShowMoodPicker(false);
  };


  const handleSearch = async (query: string) => {
    if (!query.trim()) return;

    setLoading(true);
    setErrorMessage(null);
    setShowMoodPicker(false);
    setView('search');

    try {
      const results = await apiService.searchMovies(query);
      setMovies(results);
    } catch (error) {
      console.error('Search failed', error);
      setMovies([]);
      setErrorMessage('Search failed. Try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  const headingContent =
    view === 'search' ? (
      <>
        Search <span className="gold-gradient-text">Results</span>
      </>
    ) : (
      <>
        Built for <span className="gold-gradient-text">{selectedMood}</span>
      </>
    );

  const headerNote =
    view === 'search'
      ? 'Direct search across the TMDB catalog.'
      : 'Same recommendation engine, reduced visual noise.';

  return (
    <>
      <AnimatePresence>
        {preloaderActive && (
          <Preloader 
            onSplitStart={() => setAppVisible(true)}
            onComplete={() => setPreloaderActive(false)}
          />
        )}
      </AnimatePresence>

      <UnicornBackground />
      <motion.div 
        className="relative min-h-screen overflow-x-hidden pb-16"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: appVisible ? 1 : 0, scale: appVisible ? 1 : 0.98 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
      <Navbar onNavigateHome={navigateHome} onNavigateFavorites={() => setView('favorites')} />


      <main className="relative w-full pb-12 pt-10 md:pt-20">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.section
              key="home"
              ref={homeSceneRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex min-h-[calc(100vh-140px)] flex-col justify-end space-y-6 pb-32 md:space-y-8 w-full px-8 md:px-12"
            >


              <div className="grid grid-cols-2 w-full gap-4">
                <GradientCard
                  badgeText="Eight tuned lanes"
                  badgeColor="#F7E017"
                  title="Mood"
                  description="Pick the emotional direction first, then let the engine tighten the list."
                  ctaText={showMoodPicker ? "Closing..." : "Select Mood"}
                  gradient="orange"
                  imageUrl="https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=800"
                  ref={(node) => {
                    homeCardRefs.current[0] = node as any;
                  }}
                  onClick={() => handleHomeAction('mood')}
                  className="mr-auto aspect-square max-w-[240px] md:max-w-[280px] p-6"
                />
                <GradientCard
                  badgeText="One click"
                  badgeColor="#5F4B8B"
                  title="Surprise"
                  description="Skip the debate and get a random set instantly."
                  ctaText="Try Surprise"
                  gradient="purple"
                  imageUrl="https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=800"
                  ref={(node) => {
                    homeCardRefs.current[1] = node as any;
                  }}
                  onClick={() => handleHomeAction('surprise')}
                  className="ml-auto aspect-square max-w-[240px] md:max-w-[280px] p-6"
                />
              </div>

              <AnimatePresence>
                {showMoodPicker && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="panel space-y-6 px-5 py-5 md:px-6 md:py-6">
                      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--color-muted)]">
                            Mood library
                          </p>
                          <h2 className="mt-2 text-3xl md:text-4xl">Choose a direction.</h2>
                        </div>
                        <p className="max-w-xl text-sm leading-6 text-[color:var(--color-text)]">
                          Each lane maps to the same backend recommendation feature. The home just starts from
                          focused cards instead of a wall of options.
                        </p>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {MOODS.map((mood, index) => (
                          <MoodCard
                            key={mood.mood}
                            title={mood.label}
                            description={mood.note}
                            index={index}
                            variant={mood.variant}
                            cardRef={(node) => {
                              moodOptionRefs.current[index] = node;
                            }}
                            onClick={() => {
                              void handleMoodSelect(mood.mood, mood.label);
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          )}

          {view === 'favorites' && (
            <FavoritesPanel 
              key="favorites"
              onBack={navigateHome}
              onSelectMovie={setSelectedMovieForDetail}
              onShare={handleShare}
            />
          )}

          {view !== 'home' && view !== 'favorites' && (
            <motion.section
              key={view}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              className="mx-auto max-w-6xl px-4 space-y-8 py-6 md:px-6 md:space-y-10 md:py-10"
            >
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div className="space-y-4">
                  <SkeuoButton
                    onClick={navigateHome}
                    variant="secondary"
                    className="pl-3 pr-4 text-sm"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Back home
                  </SkeuoButton>

                  <div className="space-y-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--color-muted)]">
                      {view === 'recommendations' ? 'Recommendation set' : 'Search view'}
                    </p>
                    <h2 className="text-4xl leading-none md:text-6xl">{headingContent}</h2>
                    <p className="max-w-2xl text-sm leading-7 text-[color:var(--color-text)] md:text-base">
                      {headerNote}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="label-pill">{movies.length} items</span>
                  {view === 'recommendations' && selectedMood && (
                    <span className="label-pill">{selectedMood}</span>
                  )}
                </div>
              </div>

              {loading ? (
                <div className="panel flex flex-col items-center justify-center gap-5 py-24">
                  <Loader2 className="h-12 w-12 animate-spin text-[color:var(--color-accent)]" />
                  <p className="text-sm uppercase tracking-[0.22em] text-[color:var(--color-muted)]">
                    Building your movie set
                  </p>
                </div>
              ) : movies.length > 0 ? (
                <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {movies.map((movie, index) => (
                    <MovieCard
                      key={movie.tmdb_id ?? index}
                      movie={movie}
                      index={index}
                      onClick={setSelectedMovieForDetail}
                      onFavouriteToggle={() => {}}
                      onShare={handleShare}
                      onInfo={setSelectedMovieForDetail}
                    />
                  ))}
                </div>
              ) : (
                <div className="panel flex flex-col items-center justify-center gap-5 py-24 text-center">
                  <Film className="h-10 w-10 text-white/10" />
                  <div className="space-y-3">
                    <h3 className="text-3xl">
                      {view === 'search'
                        ? 'No movies matched that search'
                        : errorMessage || 'No recommendations found'}
                    </h3>
                    <p className="max-w-xl text-sm leading-7 text-[color:var(--color-text)]">
                      Try a different title or return home and start from mood or surprise.
                    </p>
                    <button onClick={navigateHome} className="glass-button mt-2">
                      Back home
                    </button>
                  </div>
                </div>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <DiscoveryDock onSearch={handleSearch} />

      <MovieDetailModal
        isOpen={!!selectedMovieForDetail}
        movie={selectedMovieForDetail}
        onClose={() => setSelectedMovieForDetail(null)}
        isFavourite={false}
        onFavouriteToggle={() => {}}
        onShare={handleShare}
      />
      </motion.div>
    </>
  );
}

export default AppShell;
