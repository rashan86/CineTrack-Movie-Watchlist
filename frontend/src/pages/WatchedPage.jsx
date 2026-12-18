import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { extractErrorMessage, fetchMovies, updateMovie } from '../api/movieApi';
import { EmptyState, ErrorBanner, LoadingState } from '../components/FeedbackStates';
import { MovieCard } from '../components/MovieCard';

export function WatchedPage({ refreshTrigger, onOpenAddModal, onOpenEditModal }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWatched = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchMovies({ status: 'WATCHED' });
      // Sort watch history by completion date (newest first).
      const sorted = [...data].sort((a, b) =>
        (b.watchedDate || '').localeCompare(a.watchedDate || '')
      );
      setMovies(sorted);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load watched movies.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWatched();
  }, [loadWatched, refreshTrigger]);

  async function handleToggleFavorite(movie) {
    try {
      const updated = await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
      setMovies((prev) => prev.map((m) => (m.id === movie.id ? updated : m)));
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#F9FAFB]">Watched & Watch History</h1>
          <p className="mt-1 text-sm text-slate-400">
            Completed movies ordered by completion date with your ratings and reviews.
          </p>
        </div>
        <span className="self-start rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
          {movies.length} completed
        </span>
      </div>

      <ErrorBanner message={error} onRetry={loadWatched} />

      {loading ? (
        <LoadingState message="Loading watch history..." />
      ) : movies.length === 0 ? (
        <EmptyState
          title="No watched movies yet"
          description="Mark a movie as Watched to record its completion date, personal rating, and review."
          actionLabel="Add watched movie"
          onAction={onOpenAddModal}
          icon={CheckCircle2}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              showWatchedDate
              onToggleFavorite={handleToggleFavorite}
              onEdit={onOpenEditModal}
            />
          ))}
        </div>
      )}
    </div>
  );
}
