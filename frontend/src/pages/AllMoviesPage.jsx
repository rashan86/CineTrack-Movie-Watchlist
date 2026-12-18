import { useCallback, useEffect, useState } from 'react';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { extractErrorMessage, fetchMovies, updateMovie } from '../api/movieApi';
import { EmptyState, ErrorBanner, LoadingState } from '../components/FeedbackStates';
import { MovieCard } from '../components/MovieCard';
import { GENRE_OPTIONS, STATUS_OPTIONS } from '../constants/movies';

const INITIAL_FILTERS = {
  search: '',
  genre: 'ALL',
  year: '',
  status: 'ALL',
  minRating: '',
  isFavorite: '',
};

export function AllMoviesPage({ refreshTrigger, onOpenAddModal, onOpenEditModal }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 220);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const loadMovies = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchMovies({
        search: debouncedSearch,
        genre: filters.genre,
        year: filters.year,
        status: filters.status,
        minRating: filters.minRating,
        isFavorite: filters.isFavorite,
      });
      setMovies(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch movies.'));
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    filters.genre,
    filters.year,
    filters.status,
    filters.minRating,
    filters.isFavorite,
  ]);

  useEffect(() => {
    loadMovies();
  }, [loadMovies, refreshTrigger]);

  function handleReset() {
    setFilters(INITIAL_FILTERS);
    setDebouncedSearch('');
  }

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
      const updated = await updateMovie(movie.id, { status });
      setMovies((prev) => prev.map((m) => (m.id === movie.id ? updated : m)));
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  const hasActiveFilters =
    filters.search !== '' ||
    filters.genre !== 'ALL' ||
    filters.year !== '' ||
    filters.status !== 'ALL' ||
    filters.minRating !== '' ||
    filters.isFavorite !== '';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#F9FAFB]">All movies</h1>
          <p className="mt-1 text-sm text-slate-400">
            Search by title or filter your collection by genre, release year, status, or rating.
          </p>
        </div>
        <span className="self-start rounded-full border border-slate-700 bg-[#243044] px-3.5 py-1 text-xs font-semibold text-slate-300">
          {movies.length} {movies.length === 1 ? 'movie' : 'movies'}
        </span>
      </div>

      {/* Search and Filter Bar */}
      <section
        aria-label="Search and filter movies"
        className="rounded-2xl border border-slate-700/60 bg-[#243044] p-4 space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search input */}
          <div className="md:col-span-4 relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              aria-label="Search movies by title"
              placeholder="Search by movie title..."
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              className="w-full rounded-xl border border-slate-600/80 bg-[#101827] pl-10 pr-3.5 py-2 text-sm text-[#F9FAFB] placeholder:text-slate-500 focus:border-[#E50914] focus:outline-none"
            />
          </div>

          {/* Genre */}
          <div className="md:col-span-2">
            <select
              aria-label="Filter by genre"
              value={filters.genre}
              onChange={(e) => setFilters((prev) => ({ ...prev, genre: e.target.value }))}
              className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
            >
              <option value="ALL">All genres</option>
              {GENRE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          {/* Year */}
          <div className="md:col-span-2">
            <input
              type="number"
              aria-label="Filter by release year"
              placeholder="Year (e.g. 2019)"
              min="1888"
              max={new Date().getFullYear() + 10}
              value={filters.year}
              onChange={(e) => setFilters((prev) => ({ ...prev, year: e.target.value }))}
              className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] placeholder:text-slate-500 focus:border-[#E50914] focus:outline-none"
            />
          </div>

          {/* Status */}
          <div className="md:col-span-2">
            <select
              aria-label="Filter by status"
              value={filters.status}
              onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
              className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
            >
              <option value="ALL">All statuses</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Min Rating */}
          <div className="md:col-span-2">
            <select
              aria-label="Filter by minimum rating"
              value={filters.minRating}
              onChange={(e) => setFilters((prev) => ({ ...prev, minRating: e.target.value }))}
              className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
            >
              <option value="">Any rating</option>
              <option value="9">9+ / 10</option>
              <option value="8">8+ / 10</option>
              <option value="7">7+ / 10</option>
              <option value="5">5+ / 10</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={filters.isFavorite === 'true'}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  isFavorite: e.target.checked ? 'true' : '',
                }))
              }
              className="h-4 w-4 rounded border-slate-600 bg-[#101827] accent-[#E50914]"
            />
            Favorites only
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 px-3 py-1 text-xs font-medium text-slate-300 hover:bg-slate-700/60 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>
      </section>

      <ErrorBanner message={error} onRetry={loadMovies} />

      {loading ? (
        <LoadingState message="Filtering movies..." />
      ) : movies.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'No matching movies' : 'No movies added yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting or resetting your search and filter criteria.'
              : 'Add a movie manually to start building your collection.'
          }
          actionLabel={hasActiveFilters ? 'Reset filters' : 'Add movie'}
          onAction={hasActiveFilters ? handleReset : onOpenAddModal}
          icon={Filter}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {movies.map((movie) => (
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
    </div>
  );
}
