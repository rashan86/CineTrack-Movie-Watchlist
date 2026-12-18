import { useEffect, useState } from 'react';
import { Heart, Loader2, X } from 'lucide-react';
import { GENRE_OPTIONS, STATUS_OPTIONS } from '../constants/movies';
import { MoviePoster } from './MoviePoster';
import { RatingSelector } from './RatingSelector';

const EMPTY_FORM = {
  title: '',
  releaseYear: '',
  genre: 'Drama',
  duration: '',
  director: '',
  posterUrl: '',
  description: '',
  status: 'PLANNED',
  rating: '',
  review: '',
  isFavorite: false,
  watchedDate: '',
};

export function MovieFormModal({ isOpen, movie, onClose, onSave }) {
  const isEditing = Boolean(movie);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (movie) {
      setForm({
        title: movie.title || '',
        releaseYear: movie.releaseYear ?? '',
        genre: movie.genre || 'Drama',
        duration: movie.duration ?? '',
        director: movie.director || '',
        posterUrl: movie.posterUrl || '',
        description: movie.description || '',
        status: movie.status || 'PLANNED',
        rating: movie.rating ?? '',
        review: movie.review || '',
        isFavorite: Boolean(movie.isFavorite),
        watchedDate: movie.watchedDate || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, movie]);

  if (!isOpen) return null;

  function handleChange(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'status' && value === 'WATCHED' && !prev.watchedDate) {
        next.watchedDate = new Date().toISOString().slice(0, 10);
      }
      if (field === 'status' && value !== 'WATCHED') {
        next.watchedDate = '';
      }
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!form.title.trim()) {
      setError('Movie title is required.');
      return;
    }

    const currentMaxYear = new Date().getFullYear() + 10;
    if (form.releaseYear !== '') {
      const yr = Number(form.releaseYear);
      if (!Number.isInteger(yr) || yr < 1888 || yr > currentMaxYear) {
        setError(`Release year must be between 1888 and ${currentMaxYear}.`);
        return;
      }
    }

    if (form.duration !== '') {
      const dur = Number(form.duration);
      if (!Number.isInteger(dur) || dur < 1 || dur > 1000) {
        setError('Duration must be a whole number between 1 and 1000 minutes.');
        return;
      }
    }

    if (form.rating !== '' && form.rating !== null) {
      const r = Number(form.rating);
      if (!Number.isFinite(r) || r < 1 || r > 10) {
        setError('Rating must be between 1 and 10.');
        return;
      }
    }

    const payload = {
      title: form.title.trim(),
      releaseYear: form.releaseYear === '' ? null : Number(form.releaseYear),
      genre: form.genre.trim() || 'Uncategorized',
      duration: form.duration === '' ? null : Number(form.duration),
      director: form.director.trim(),
      posterUrl: form.posterUrl.trim(),
      description: form.description.trim(),
      status: form.status,
      rating: form.rating === '' ? null : Number(form.rating),
      review: form.review.trim(),
      isFavorite: Boolean(form.isFavorite),
      watchedDate: form.status === 'WATCHED' ? form.watchedDate || null : null,
    };

    try {
      setIsSaving(true);
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save movie.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-form-title"
    >
      <div className="my-auto w-full max-w-2xl rounded-2xl border border-slate-700 bg-[#243044] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-700/80 px-6 py-4">
          <div>
            <h2 id="movie-form-title" className="text-lg font-bold text-[#F9FAFB]">
              {isEditing ? 'Edit movie' : 'Add movie'}
            </h2>
            <p className="text-xs text-slate-400">
              Enter movie details, watchlist status, and optional personal review.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700/60 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-2.5 text-sm text-red-200"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="movie-title" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Title <span className="text-[#E50914]">*</span>
              </label>
              <input
                id="movie-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="e.g., Interstellar"
                className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder:text-slate-500 focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="movie-genre" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Genre
              </label>
              <select
                id="movie-genre"
                value={GENRE_OPTIONS.includes(form.genre) ? form.genre : 'Custom'}
                onChange={(e) => {
                  if (e.target.value !== 'Custom') {
                    handleChange('genre', e.target.value);
                  }
                }}
                className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
              >
                {GENRE_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
                {!GENRE_OPTIONS.includes(form.genre) && (
                  <option value="Custom">{form.genre}</option>
                )}
              </select>
            </div>

            <div>
              <label htmlFor="movie-year" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Release year
              </label>
              <input
                id="movie-year"
                type="number"
                min="1888"
                max={new Date().getFullYear() + 10}
                value={form.releaseYear}
                onChange={(e) => handleChange('releaseYear', e.target.value)}
                placeholder="e.g., 2014"
                className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder:text-slate-500 focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="movie-duration" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Duration (minutes)
              </label>
              <input
                id="movie-duration"
                type="number"
                min="1"
                max="1000"
                value={form.duration}
                onChange={(e) => handleChange('duration', e.target.value)}
                placeholder="e.g., 169"
                className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder:text-slate-500 focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="movie-director" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Director
              </label>
              <input
                id="movie-director"
                type="text"
                value={form.director}
                onChange={(e) => handleChange('director', e.target.value)}
                placeholder="e.g., Christopher Nolan"
                className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder:text-slate-500 focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 flex items-start gap-4">
              <div className="w-16 shrink-0 overflow-hidden rounded-lg border border-slate-600/80 shadow-md">
                <MoviePoster
                  movie={{
                    title: form.title || 'Preview',
                    genre: form.genre,
                    releaseYear: form.releaseYear,
                    posterUrl: form.posterUrl,
                  }}
                  compact
                />
              </div>
              <div className="flex-1 min-w-0">
                <label htmlFor="movie-poster" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Poster URL (optional)
                </label>
                <input
                  id="movie-poster"
                  type="url"
                  value={form.posterUrl}
                  onChange={(e) => handleChange('posterUrl', e.target.value)}
                  placeholder="https://example.com/poster.jpg"
                  className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder:text-slate-500 focus:border-[#E50914] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Leave empty to use built-in cinematic fallback poster artwork.
                </p>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="movie-description" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Description
              </label>
              <textarea
                id="movie-description"
                rows={2}
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Short synopsis or notes about the movie..."
                className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder:text-slate-500 focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="movie-status" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Watch status
              </label>
              <select
                id="movie-status"
                value={form.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="movie-watched-date" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Watched date
              </label>
              <input
                id="movie-watched-date"
                type="date"
                disabled={form.status !== 'WATCHED'}
                value={form.watchedDate}
                onChange={(e) => handleChange('watchedDate', e.target.value)}
                className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] disabled:opacity-45 focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1.5">
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Personal rating (1–10)
                </span>
                <button
                  type="button"
                  onClick={() => handleChange('isFavorite', !form.isFavorite)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    form.isFavorite
                      ? 'border-[#E50914] bg-[#E50914]/20 text-red-200'
                      : 'border-slate-600 bg-[#101827] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${form.isFavorite ? 'fill-[#E50914] text-[#E50914]' : ''}`} />
                  {form.isFavorite ? 'Favorite' : 'Mark Favorite'}
                </button>
              </div>
              <RatingSelector
                value={form.rating}
                onChange={(val) => handleChange('rating', val)}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="movie-review" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Personal review
              </label>
              <textarea
                id="movie-review"
                rows={3}
                value={form.review}
                onChange={(e) => handleChange('review', e.target.value)}
                placeholder="Write your thoughts, favorite scenes, or takeaway..."
                className="w-full rounded-xl border border-slate-600/80 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder:text-slate-500 focus:border-[#E50914] focus:outline-none"
              />
            </div>
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-700/80 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700/50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? 'Save changes' : 'Add movie'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
