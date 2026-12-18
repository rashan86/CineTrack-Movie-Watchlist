import { useCallback, useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { extractErrorMessage, fetchMovies, updateMovie } from '../api/movieApi';
import { EmptyState, ErrorBanner, LoadingState } from '../components/FeedbackStates';
import { MovieCard } from '../components/MovieCard';

export function FavoritesPage({ refreshTrigger, onOpenEditModal }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFavorites = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchMovies({ isFavorite: 'true' });
      setMovies(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load favorite movies.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites, refreshTrigger]);

  async function handleToggleFavorite(movie) {
    try {
      await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
      setMovies((prev) => prev.filter((m) => m.id !== movie.id));
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  async function handleQuickStatusChange(movie, status) {
    try {
      const updated = await updateMovie(movie.id, { status });
      setMovies((prev) => prev.map((m) => (m.id === movie.id ? updated : m)));
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#F9FAFB]">Favorites</h1>
          <p className="mt-1 text-sm text-slate-400">
            Your top-picked and beloved films saved for quick access.
          </p>
        </div>
        <span className="self-start rounded-full border border-[#E50914]/40 bg-[#E50914]/15 px-3.5 py-1 text-xs font-semibold text-red-200">
          {movies.length} favorite{movies.length === 1 ? '' : 's'}
        </span>
      </div>

      <ErrorBanner message={error} onRetry={loadFavorites} />

      {loading ? (
        <LoadingState message="Loading favorites..." />
      ) : movies.length === 0 ? (
        <EmptyState
          title="No favorite movies yet"
          description="Click the heart icon on any movie card or detail page to mark it as a favorite."
          icon={Heart}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              showWatchedDate={movie.status === 'WATCHED'}
              onToggleFavorite={handleToggleFavorite}
              onQuickStatusChange={handleQuickStatusChange}
              onEdit={onOpenEditModal}
            />
          ))}
        </div>
      )}
    </div>
  );
}
