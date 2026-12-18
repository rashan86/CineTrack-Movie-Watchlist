import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, Edit3, Heart } from 'lucide-react';
import { formatDuration } from '../constants/movies';
import { MoviePoster } from './MoviePoster';
import { RatingBadge } from './RatingSelector';
import { StatusBadge } from './StatusBadge';

export function MovieCard({
  movie,
  onToggleFavorite,
  onQuickStatusChange,
  onEdit,
  showWatchedDate = false,
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-700/60 bg-[#243044] shadow-lg transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-slate-500/80 hover:shadow-2xl hover:shadow-black/50">
      {/* 2:3 Poster Area */}
      <div className="relative w-full overflow-hidden bg-[#101827]">
        <Link to={`/movies/${movie.id}`} className="block w-full">
          <MoviePoster
            movie={movie}
            imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1b2436] via-transparent to-black/50 opacity-90 transition-opacity duration-300 group-hover:opacity-75" />
        </Link>

        {/* Top Bar: Status + Favorite */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <StatusBadge status={movie.status} />

          <button
            type="button"
            onClick={() => onToggleFavorite?.(movie)}
            aria-label={movie.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            title={movie.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            className={`flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all duration-200 cursor-pointer ${
              movie.isFavorite
                ? 'bg-[#E50914] text-white shadow-md shadow-red-950/50 scale-100'
                : 'bg-black/50 text-slate-200 hover:bg-black/75 hover:text-white hover:scale-105'
            }`}
          >
            <Heart className={`h-4 w-4 ${movie.isFavorite ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Bottom Overlay: Rating & Duration */}
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <div>
            {movie.rating !== null && movie.rating !== undefined && (
              <RatingBadge rating={movie.rating} />
            )}
          </div>
          {movie.duration && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-md px-2 py-0.5 text-[11px] font-medium text-slate-200">
              <Clock className="h-3 w-3 text-slate-300" />
              {formatDuration(movie.duration)}
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <Link
          to={`/movies/${movie.id}`}
          title={movie.title}
          className="line-clamp-1 text-[15px] font-bold tracking-tight text-[#F9FAFB] group-hover:text-[#E50914] transition-colors"
        >
          {movie.title}
        </Link>

        <div className="mt-2 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center truncate rounded-md border border-slate-700/80 bg-[#101827]/75 px-2 py-0.5 text-[11px] font-medium text-slate-200">
            {movie.genre || 'Uncategorized'}
          </span>
          <span className="shrink-0 font-semibold text-slate-400">
            {movie.releaseYear || '—'}
          </span>
        </div>

        {showWatchedDate && movie.watchedDate && (
          <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-300">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>Watched {movie.watchedDate}</span>
          </div>
        )}

        <div className="mt-auto pt-3.5 flex items-center justify-between gap-2 border-t border-slate-700/60">
          <Link
            to={`/movies/${movie.id}`}
            className="text-xs font-semibold text-slate-300 hover:text-[#E50914] transition-colors"
          >
            Details →
          </Link>

          <div className="flex items-center gap-1.5">
            {movie.status !== 'WATCHED' && onQuickStatusChange && (
              <button
                type="button"
                onClick={() => onQuickStatusChange(movie, 'WATCHED')}
                title="Mark as Watched"
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="h-3 w-3" />
                Watched
              </button>
            )}
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(movie)}
                aria-label={`Edit ${movie.title}`}
                title="Edit movie"
                className="rounded-lg border border-slate-600/80 p-1.5 text-slate-300 hover:bg-slate-700/60 hover:text-white transition-colors cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
