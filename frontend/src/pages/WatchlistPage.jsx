import { useCallback, useEffect, useState } from 'react';
import { Bookmark, Play } from 'lucide-react';
import { extractErrorMessage, fetchMovies, updateMovie } from '../api/movieApi';
import { EmptyState, ErrorBanner, LoadingState } from '../components/FeedbackStates';
import { MovieCard } from '../components/MovieCard';

export function WatchlistPage({ refreshTrigger, onOpenAddModal, onOpenEditModal }) {
  const [tab, setTab] = useState('ALL');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWatchlist = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const statusParam = tab === 'ALL' ? 'PLANNED,WATCHING' : tab;
      const data = await fetchMovies({ status: statusParam });
      setMovies(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load watchlist.'));
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    loadWatchlist();
  }, [loadWatchlist, refreshTrigger]);

  async function handleToggleFavorite(movie) {
    try {
      const updated = await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
      setMovies((prev) => prev.map((m) => (m.id === movie.id ? updated : m)));
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  async function handleQuickStatusChange(movie, status) {
    try {
      await updateMovie(movie.id, { status });
      await loadWatchlist();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  const tabs = [
    { id: 'ALL', label: 'All Watchlist' },
    { id: 'WATCHING', label: 'Currently Watching' },
    { id: 'PLANNED', label: 'Planned' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F9FAFB]">Watchlist</h1>
          <p className="mt-1 text-sm text-slate-400">
            Organize movies you plan to watch or are currently watching.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-700 bg-[#243044] p-1 self-start">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-[#E50914] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadWatchlist} />

      {loading ? (
        <LoadingState message="Loading watchlist..." />
      ) : movies.length === 0 ? (
        <EmptyState
          title="Nothing in this watchlist view"
          description="Add a movie with Planned or Watching status to keep track of what to watch next."
          actionLabel="Add movie"
          onAction={onOpenAddModal}
          icon={Bookmark}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {movies.map((movie) => (
            <div key={movie.id} className="space-y-2">
              <MovieCard
                movie={movie}
                onToggleFavorite={handleToggleFavorite}
                onQuickStatusChange={handleQuickStatusChange}
                onEdit={onOpenEditModal}
              />
              {movie.status === 'PLANNED' && (
                <button
                  type="button"
                  onClick={() => handleQuickStatusChange(movie, 'WATCHING')}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 transition-colors cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  Start watching
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
