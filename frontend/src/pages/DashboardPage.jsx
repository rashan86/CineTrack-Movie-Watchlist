import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Edit3,
  Film,
  Heart,
  Play,
  Plus,
  Star,
} from 'lucide-react';
import { extractErrorMessage, fetchMovies, fetchStatistics, updateMovie } from '../api/movieApi';
import { EmptyState, ErrorBanner, LoadingState } from '../components/FeedbackStates';
import { MovieCard } from '../components/MovieCard';
import { MoviePoster } from '../components/MoviePoster';
import { StatusBadge } from '../components/StatusBadge';
import { formatDuration } from '../constants/movies';

export function DashboardPage({ refreshTrigger, onOpenAddModal, onOpenEditModal }) {
  const [movies, setMovies] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [movieList, statsData] = await Promise.all([fetchMovies(), fetchStatistics()]);
      setMovies(movieList);
      setStats(statsData);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData, refreshTrigger]);

  async function handleToggleFavorite(movie) {
    try {
      const updated = await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
      setMovies((prev) => prev.map((m) => (m.id === movie.id ? updated : m)));
      const nextStats = await fetchStatistics();
      setStats(nextStats);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  async function handleQuickStatusChange(movie, status) {
    try {
      const updated = await updateMovie(movie.id, { status });
      setMovies((prev) => prev.map((m) => (m.id === movie.id ? updated : m)));
      const nextStats = await fetchStatistics();
      setStats(nextStats);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  if (loading) {
    return <LoadingState message="Loading your movie collection..." />;
  }

  const recentlyAdded = movies.slice(0, 8);
  const currentlyWatching = movies.filter((m) => m.status === 'WATCHING');

  const summaryCards = [
    {
      label: 'Total movies',
      value: stats?.totalMovies ?? 0,
      icon: Film,
      accent: 'text-slate-300',
    },
    {
      label: 'Watched',
      value: stats?.watchedCount ?? 0,
      icon: CheckCircle2,
      accent: 'text-emerald-400',
    },
    {
      label: 'Watchlist',
      value: stats?.watchlistCount ?? 0,
      icon: Bookmark,
      accent: 'text-sky-400',
    },
    {
      label: 'Average rating',
      value:
        stats?.averageRating !== null && stats?.averageRating !== undefined
          ? `${stats.averageRating}/10`
          : '—',
      icon: Star,
      accent: 'text-[#FACC15]',
    },
  ];

  return (
    <div className="space-y-9">
      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F9FAFB]">
            Your movie collection
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Track planned titles, log viewing dates, and write personal reviews.
          </p>
        </div>
        <Link
          to="/statistics"
          className="inline-flex items-center self-start rounded-xl border border-slate-700 bg-[#243044] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500 transition-colors"
        >
          View statistics →
        </Link>
      </div>

      <ErrorBanner message={error} onRetry={loadData} />

      {/* Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Collection summary">
        {summaryCards.map(({ label, value, icon: Icon, accent }) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5 shadow-md transition-colors hover:border-slate-600"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{label}</span>
              <Icon className={`h-4 w-4 ${accent}`} />
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#F9FAFB]">{value}</p>
          </div>
        ))}
      </section>

      {/* Currently Watching Spotlight Row */}
      {currentlyWatching.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                <Play className="h-3.5 w-3.5 fill-amber-400 translate-x-[1px]" />
              </span>
              <h2 className="text-lg font-semibold text-[#F9FAFB]">Currently watching</h2>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                {currentlyWatching.length}
              </span>
            </div>
            <Link to="/watchlist" className="text-xs font-semibold text-[#E50914] hover:underline">
              Open watchlist →
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {currentlyWatching.map((movie) => (
              <article
                key={movie.id}
                className="group flex gap-4 rounded-2xl border border-slate-700/70 bg-gradient-to-br from-[#243044] to-[#1b2537] p-3.5 sm:p-4 shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-500/80 hover:shadow-xl"
              >
                <Link
                  to={`/movies/${movie.id}`}
                  className="w-24 sm:w-28 shrink-0 overflow-hidden rounded-xl border border-slate-700/70 shadow-md"
                >
                  <MoviePoster
                    movie={movie}
                    compact
                    imgClassName="transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <StatusBadge status={movie.status} />
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(movie)}
                        aria-label={movie.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer ${
                          movie.isFavorite
                            ? 'bg-[#E50914] text-white'
                            : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${movie.isFavorite ? 'fill-white' : ''}`} />
                      </button>
                    </div>

                    <Link
                      to={`/movies/${movie.id}`}
                      className="mt-2 block truncate text-base font-bold text-[#F9FAFB] group-hover:text-[#E50914] transition-colors"
                    >
                      {movie.title}
                    </Link>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                      <span className="font-medium text-slate-300">
                        {movie.genre || 'Uncategorized'}
                      </span>
                      {movie.releaseYear && <span>• {movie.releaseYear}</span>}
                      {movie.duration && (
                        <span className="inline-flex items-center gap-1">
                          • <Clock className="h-3 w-3" /> {formatDuration(movie.duration)}
                        </span>
                      )}
                    </div>

                    {movie.description && (
                      <p className="mt-2 line-clamp-2 text-xs text-slate-300/80 leading-relaxed">
                        {movie.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-700/60 pt-2.5">
                    <Link
                      to={`/movies/${movie.id}`}
                      className="text-xs font-semibold text-slate-300 hover:text-[#E50914] transition-colors"
                    >
                      View details →
                    </Link>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleQuickStatusChange(movie, 'WATCHED')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark watched
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenEditModal(movie)}
                        aria-label={`Edit ${movie.title}`}
                        className="rounded-lg border border-slate-600/80 p-1.5 text-slate-300 hover:bg-slate-700/60 hover:text-white transition-colors cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Recently Added Poster Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#F9FAFB]">Recently added</h2>
          <Link to="/movies" className="text-xs font-semibold text-[#E50914] hover:underline">
            View all movies →
          </Link>
        </div>

        {recentlyAdded.length === 0 ? (
          <EmptyState
            title="Your collection is empty"
            description="Add your first movie to start organizing your watchlist and reviews."
            actionLabel="Add first movie"
            onAction={onOpenAddModal}
            icon={Plus}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {recentlyAdded.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onToggleFavorite={handleToggleFavorite}
                onQuickStatusChange={handleQuickStatusChange}
                onEdit={onOpenEditModal}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
