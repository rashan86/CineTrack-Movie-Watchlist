import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Edit3,
  Film,
  Heart,
  Trash2,
  User,
} from 'lucide-react';
import {
  deleteMovie,
  extractErrorMessage,
  fetchMovieById,
  updateMovie,
} from '../api/movieApi';
import { ConfirmModal } from '../components/ConfirmModal';
import { ErrorBanner, LoadingState } from '../components/FeedbackStates';
import { MoviePoster } from '../components/MoviePoster';
import { RatingBadge, RatingSelector } from '../components/RatingSelector';
import { StatusBadge } from '../components/StatusBadge';
import { formatDuration, STATUS_OPTIONS } from '../constants/movies';

export function MovieDetailsPage({ refreshTrigger, onOpenEditModal, onMovieDeleted }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [ratingInput, setRatingInput] = useState('');
  const [reviewInput, setReviewInput] = useState('');
  const [watchedDateInput, setWatchedDateInput] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadMovie = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchMovieById(id);
      setMovie(data);
      setRatingInput(data.rating ?? '');
      setReviewInput(data.review || '');
      setWatchedDateInput(data.watchedDate || '');
    } catch (err) {
      setError(extractErrorMessage(err, 'Movie record could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadMovie();
  }, [loadMovie, refreshTrigger]);

  async function handleStatusChange(nextStatus) {
    try {
      setError('');
      const payload = { status: nextStatus };
      if (nextStatus === 'WATCHED' && !movie.watchedDate) {
        payload.watchedDate = new Date().toISOString().slice(0, 10);
      }
      const updated = await updateMovie(movie.id, payload);
      setMovie(updated);
      setWatchedDateInput(updated.watchedDate || '');
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  async function handleToggleFavorite() {
    try {
      setError('');
      const updated = await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
      setMovie(updated);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  async function handleSaveReview(event) {
    event.preventDefault();
    try {
      setSavingReview(true);
      setError('');
      setSaveMessage('');
      const payload = {
        rating: ratingInput === '' ? null : Number(ratingInput),
        review: reviewInput.trim(),
      };
      if (movie.status === 'WATCHED') {
        payload.watchedDate = watchedDateInput || null;
      }
      const updated = await updateMovie(movie.id, payload);
      setMovie(updated);
      setRatingInput(updated.rating ?? '');
      setReviewInput(updated.review || '');
      setWatchedDateInput(updated.watchedDate || '');
      setSaveMessage('Rating & review saved!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSavingReview(false);
    }
  }

  async function handleDeleteConfirm() {
    try {
      setDeleting(true);
      await deleteMovie(movie.id);
      onMovieDeleted?.();
      navigate('/movies');
    } catch (err) {
      setError(extractErrorMessage(err));
      setDeleteModalOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <LoadingState message="Loading movie details..." />;
  }

  if (!movie) {
    return (
      <div className="space-y-4">
        <Link
          to="/movies"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all movies
        </Link>
        <ErrorBanner message={error || 'Movie not found.'} onRetry={loadMovie} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/movies"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all movies
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenEditModal(movie)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-[#243044] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-slate-400 cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setDeleteModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-950/30 px-3.5 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/40 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>

      <ErrorBanner message={error} />

      {/* Main Details Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-700/60 bg-[#243044] shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* 2:3 Poster column */}
          <div className="md:col-span-4 lg:col-span-3 bg-[#141d2e] p-5 sm:p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-slate-700/60">
            <div className="w-48 sm:w-56 md:w-full max-w-[260px] overflow-hidden rounded-xl border border-slate-700/80 shadow-2xl">
              <MoviePoster movie={movie} />
            </div>
          </div>

          {/* Info column */}
          <div className="md:col-span-8 lg:col-span-9 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={movie.status} />
                    <RatingBadge rating={movie.rating} size="lg" />
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#F9FAFB]">
                    {movie.title}
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    movie.isFavorite
                      ? 'border-[#E50914] bg-[#E50914] text-white'
                      : 'border-slate-600 bg-[#101827] text-slate-300 hover:border-slate-400'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${movie.isFavorite ? 'fill-white' : ''}`} />
                  {movie.isFavorite ? 'Favorited' : 'Add to Favorites'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Film className="h-4 w-4 text-slate-400" />
                  {movie.genre || 'Uncategorized'}
                </span>
                {movie.releaseYear && <span>{movie.releaseYear}</span>}
                {movie.duration && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-slate-400" />
                    {formatDuration(movie.duration)} ({movie.duration} min)
                  </span>
                )}
                {movie.director && (
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-4 w-4 text-slate-400" />
                    {movie.director}
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                {movie.description || 'No synopsis added for this movie yet.'}
              </p>

              <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Added: {movie.addedDate || '—'}
                </span>
                {movie.watchedDate && (
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <Calendar className="h-3.5 w-3.5" />
                    Watched: {movie.watchedDate}
                  </span>
                )}
              </div>
            </div>

            {/* Watch status switcher */}
            <div className="border-t border-slate-700/80 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                Watch status
              </p>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((opt) => {
                  const active = movie.status === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleStatusChange(opt.value)}
                      className={`rounded-xl border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[#E50914] bg-[#E50914] text-white'
                          : 'border-slate-600/80 bg-[#101827] text-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Personal Rating & Review Editor */}
      <section className="rounded-2xl border border-slate-700/60 bg-[#243044] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
          <div>
            <h2 className="text-lg font-bold text-[#F9FAFB]">Personal Rating & Review</h2>
            <p className="text-xs text-slate-400">
              Rate this movie from 1 to 10 and record your personal review.
            </p>
          </div>
          {saveMessage && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Check className="h-3.5 w-3.5" />
              {saveMessage}
            </span>
          )}
        </div>

        <form onSubmit={handleSaveReview} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Your rating (1–10)
            </label>
            <RatingSelector value={ratingInput} onChange={setRatingInput} />
          </div>

          {movie.status === 'WATCHED' && (
            <div className="max-w-xs">
              <label
                htmlFor="detail-watched-date"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Completion date
              </label>
              <input
                id="detail-watched-date"
                type="date"
                value={watchedDateInput}
                onChange={(e) => setWatchedDateInput(e.target.value)}
                className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3.5 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="detail-review"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
            >
              Your review
            </label>
            <textarea
              id="detail-review"
              rows={4}
              value={reviewInput}
              onChange={(e) => setReviewInput(e.target.value)}
              placeholder="Write your review, favorite moments, or recommendation notes..."
              className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-4 py-3 text-sm text-[#F9FAFB] placeholder:text-slate-500 focus:border-[#E50914] focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingReview}
              className="rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {savingReview ? 'Saving...' : 'Save rating & review'}
            </button>
          </div>
        </form>
      </section>

      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete movie"
        message={`Are you sure you want to remove "${movie.title}" from your collection? This action cannot be undone.`}
        confirmLabel="Delete movie"
        isBusy={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
