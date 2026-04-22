export { default } from './AppShell';

/* import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './components/Navbar';
import MoodCard from './components/MoodCard';
import MovieCard from './components/MovieCard';
import MovieDetailModal from './components/MovieDetailModal';
import { apiService } from './services/api';
import { Movie } from './types';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, ChevronLeft, LayoutGrid, Heart, Search } from 'lucide-react';

const MOODS = [
  { mood: 'Happy/Excited', label: 'Happy / Excited', emoji: '😄' },
  { mood: 'Sad/Melancholy', label: 'Sad / Melancholy', emoji: '😢' },
  { mood: 'Angry/Frustrated', label: 'Angry / Frustrated', emoji: '😠' },
  { mood: 'Romantic/Lovey', label: 'Romantic / Lovey', emoji: '💕' },
  { mood: 'Scared/Thriller-seeking', label: 'Scared / Thriller-seeking', emoji: '😱' },
  { mood: 'Bored/Need Adventure', label: 'Bored / Need Adventure', emoji: '😴' },
  { mood: 'Relaxed/Chill', label: 'Relaxed / Chill', emoji: '😌' },
  { mood: 'Motivated/Inspired', label: 'Motivated / Inspired', emoji: '💪' },
  { mood: 'Random', label: 'Surprise Me!', emoji: '🎲' },
  { mood: 'Similar', label: 'Find Similar', emoji: '🔍', isSpecial: true },
];

function App() {
  const [view, setView] = useState<'home' | 'recommendations' | 'favourites' | 'search' | 'similarity'>('home');
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [referenceMovie, setReferenceMovie] = useState<string | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [favourites, setFavourites] = useState<number[]>([]);
  const [selectedMovieForDetail, setSelectedMovieForDetail] = useState<Movie | null>(null);
  const [similarityQuery, setSimilarityQuery] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    // Load favourites on mount
    loadFavourites();
  }, []);

  const loadFavourites = async () => {
    try {
      const favs = await apiService.getFavourites();
      setFavourites(favs.map(f => f.tmdb_id));
    } catch (error) {
      console.error("Failed to load favourites", error);
    }
  };

  const handleMoodSelect = async (mood: string, label: string) => {
    if (mood === 'Similar') {
      setView('similarity');
      setMovies([]);
      setSelectedMood(null);
      setReferenceMovie(null);
      setSimilarityQuery('');
      setErrorMessage(null);
      return;
    }
    
    setSelectedMood(label);
    setReferenceMovie(null);
    setErrorMessage(null);
    setLoading(true);
    setView('recommendations');
    try {
      const data = await apiService.getRecommendations(mood);
      setMovies(data.recommendations);
    } catch (error) {
      console.error("Failed to fetch recommendations", error);
      setMovies([]);
      setErrorMessage('Could not load recommendations right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSimilaritySearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!similarityQuery.trim()) return;

    setLoading(true);
    setView('similarity');
    setErrorMessage(null);
    setReferenceMovie(similarityQuery);
    try {
      const data = await apiService.getSimilarDiscovery(similarityQuery);
      setMovies(data.recommendations);
      setReferenceMovie(data.reference_movie || similarityQuery);
    } catch (error) {
      console.error("Similarity search failed", error);
      setMovies([]);
      const detail = axios.isAxiosError(error) ? error.response?.data?.detail : null;
      setErrorMessage(
        typeof detail === 'string' ? detail : 'Could not find similar movies for that title.'
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleFavourite = async (e: React.MouseEvent, movie: Movie) => {
    e.stopPropagation();
    const isFav = favourites.includes(movie.tmdb_id);
    try {
      if (isFav) {
        await apiService.removeFavourite(movie.tmdb_id);
        setFavourites(prev => prev.filter(id => id !== movie.tmdb_id));
      } else {
        await apiService.addFavourite(movie);
        setFavourites(prev => [...prev, movie.tmdb_id]);
      }
    } catch (error) {
      console.error("Favourite toggle failed", error);
    }
  };

  const handleShare = async (movie: Movie) => {
    const shareData = {
      title: movie.title,
      text: `Check out this movie: ${movie.title}`,
      url: window.location.href, // Or a specific movie URL if available
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Error sharing', err);
      }
    } else {
      // Fallback: Copy to clipboard
      try {
        await navigator.clipboard.writeText(`${movie.title} - Check it out on MoodFlick!`);
        alert('Movie title copied to clipboard!');
      } catch (err) {
        console.error('Failed to copy', err);
      }
    }
  };

  const handleShowInfo = (movie: Movie) => {
    setSelectedMovieForDetail(movie);
  };

  const navigateHome = () => {
    setView('home');
    setSelectedMood(null);
    setReferenceMovie(null);
    setSimilarityQuery('');
    setErrorMessage(null);
    setMovies([]);
  };

  const navigateFavourites = async () => {
    setLoading(true);
    setErrorMessage(null);
    setView('favourites');
    try {
      const favs = await apiService.getFavourites();
      const favMovies: Movie[] = favs.map(f => ({
        tmdb_id: f.tmdb_id,
        title: f.title,
        poster_url: f.poster_url,
        poster_path: f.poster_path,
        vote_average: f.vote_average,
        overview: f.overview,
        genres: f.genres,
      }));
      setMovies(favMovies);
    } catch (error) {
      console.error("Failed to load favourites", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    if (!query.trim()) return;
    setLoading(true);
    setErrorMessage(null);
    setView('search');
    try {
      const results = await apiService.searchMovies(query);
      setMovies(results);
    } catch (error) {
      console.error("Search failed", error);
      setMovies([]);
      setErrorMessage('Search failed. Try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden pb-20">
      <div className="film-grain" />
      
      <Navbar 
        onNavigateHome={navigateHome}
        onNavigateFavourites={navigateFavourites}
        onSearch={handleSearch}
      />

      <main className="pt-32 px-6 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.section
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-16 py-10"
            >
              <div className="text-center space-y-4 max-w-2xl">
                <motion.h2 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-5xl md:text-7xl font-heading font-black text-text-light"
                >
                  How are you feeling <span className="gold-gradient-text italic">tonight?</span>
                </motion.h2>
                <motion.p 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-white/40 font-body text-lg uppercase tracking-widest"
                >
                  AI-Powered Cinematic Recommendations
                </motion.p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl">
                {MOODS.map((m, i) => (
                  <MoodCard 
                    key={m.mood}
                    mood={m.label}
                    emoji={m.emoji}
                    index={i}
                    isSpecial={m.isSpecial}
                    onClick={() => handleMoodSelect(m.mood, m.label)}
                  />
                ))}
              </div>
            </motion.section>
          )}

          {(view === 'recommendations' || view === 'favourites' || view === 'search' || view === 'similarity') && (
            <motion.section
              key={view}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12 py-10"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <button 
                    onClick={navigateHome}
                    className="flex items-center gap-2 text-gold-light hover:text-gold transition-colors mb-4 group"
                  >
                    <ChevronLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
                    <span className="text-xs uppercase tracking-widest font-bold">Back to Moods</span>
                  </button>
                  <h2 className="text-4xl md:text-5xl font-heading font-black text-text-light flex items-center gap-4">
                    {view === 'favourites' ? (
                      <>
                        <Heart className="w-10 h-10 text-gold fill-gold" />
                        Saved <span className="gold-gradient-text italic">Movies</span>
                      </>
                    ) : view === 'search' ? (
                      <>
                        <Search className="w-10 h-10 text-gold" />
                        Search <span className="gold-gradient-text italic">Results</span>
                      </>
                    ) : view === 'similarity' ? (
                      <>
                        <LayoutGrid className="w-10 h-10 text-gold" />
                        {movies.length > 0 ? (
                          <>Similar to <span className="gold-gradient-text italic">{referenceMovie}</span></>
                        ) : (
                          <>Discover <span className="gold-gradient-text italic">Something New</span></>
                        )}
                      </>
                    ) : (
                      <>
                        <LayoutGrid className="w-10 h-10 text-gold" />
                        Recommendations for <span className="gold-gradient-text italic">{selectedMood}</span>
                      </>
                    )}
                  </h2>
                </div>
                
                {(view === 'recommendations' || view === 'similarity') && (
                  <div className="flex items-center gap-2 bg-surface/40 backdrop-blur-md p-1 rounded-full border border-white/10">
                    <span className="px-4 py-1 text-[10px] text-white/40 uppercase tracking-widest font-bold">
                      {view === 'similarity' ? 'Similarity Discovery' : 'Filtered by Mood'}
                    </span>
                  </div>
                )}
              </div>

              {view === 'similarity' && movies.length === 0 && !loading && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="max-w-2xl mx-auto text-center space-y-8 py-20"
                >
                  <div className="space-y-4">
                    <h3 className="text-3xl font-heading font-bold text-text-light">What's a movie you love?</h3>
                    <p className="text-white/40 font-body">Enter a title, and we'll suggest 10 similar masterpieces with AI-powered reasoning.</p>
                    {errorMessage && (
                      <p className="text-sm text-red-300 font-body">{errorMessage}</p>
                    )}
                  </div>
                  
                  <form onSubmit={handleSimilaritySearch} className="relative group">
                    <input 
                      type="text"
                      value={similarityQuery}
                      onChange={(e) => setSimilarityQuery(e.target.value)}
                      placeholder="e.g. Inception, Interstellar, The Godfather..."
                      className="w-full bg-surface/50 border-2 border-white/10 rounded-2xl px-8 py-6 text-xl font-body text-white placeholder:text-white/20 focus:outline-none focus:border-gold/50 transition-all backdrop-blur-xl shadow-2xl"
                    />
                    <button 
                      type="submit"
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-gold hover:bg-gold-light text-black rounded-xl transition-all hover:scale-110 active:scale-95 shadow-xl"
                    >
                      <Search className="w-6 h-6" />
                    </button>
                  </form>
                </motion.div>
              )}

              {loading ? (
                <div className="flex flex-col items-center justify-center py-40 gap-6">
                  <div className="relative">
                    <Loader2 className="w-16 h-16 text-gold animate-spin" />
                    <div className="absolute inset-0 bg-gold/20 blur-xl animate-pulse" />
                  </div>
                  <p className="font-heading italic text-xl text-gold-light animate-pulse">
                    {view === 'similarity' ? 'AI is resolving the movie title...' : 'Claude is analyzing your mood...'}
                  </p>
                </div>
              ) : movies.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {movies.map((movie, i) => (
                    <MovieCard 
                      key={movie.tmdb_id}
                      movie={movie}
                      index={i}
                      isFavourite={favourites.includes(movie.tmdb_id)}
                      onClick={handleShowInfo}
                      onFavouriteToggle={toggleFavourite}
                      onShare={handleShare}
                      onInfo={handleShowInfo}
                    />
                  ))}
                </div>
              ) : view === 'similarity' ? null : (
                <div className="glass-card py-40 flex flex-col items-center justify-center gap-6 text-center">
                  <Heart className="w-20 h-20 text-white/5" />
                  <div>
                    <h3 className="text-2xl font-heading text-white/30">
                      {view === 'favourites'
                        ? 'Nothing saved yet'
                        : view === 'search'
                          ? 'No movies matched your search'
                          : errorMessage || 'No recommendations found'}
                    </h3>
                    <button onClick={navigateHome} className="mt-4 glass-button">
                      {view === 'favourites' ? 'Pick a mood' : 'Back home'}
                    </button>
                  </div>
                </div>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="fixed bottom-0 left-0 w-full p-8 flex justify-center pointer-events-none">
        <p className="text-[10px] text-white/10 uppercase tracking-[0.3em] font-body bg-black/40 backdrop-blur-sm px-6 py-2 rounded-full border border-white/5">
          MoodFlick — AI Driven Discovery
        </p>
      </footer>

      <MovieDetailModal 
        isOpen={!!selectedMovieForDetail}
        movie={selectedMovieForDetail}
        onClose={() => setSelectedMovieForDetail(null)}
        isFavourite={selectedMovieForDetail ? favourites.includes(selectedMovieForDetail.tmdb_id) : false}
        onFavouriteToggle={toggleFavourite}
        onShare={handleShare}
      />
    </div>
  );
}

export default App;
*/
