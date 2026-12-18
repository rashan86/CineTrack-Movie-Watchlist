import { useEffect, useState } from 'react';
import { Clapperboard } from 'lucide-react';
import { getPosterGradient, resolveMoviePoster } from '../constants/movies';

/**
 * Displays a movie poster in a consistent 2:3 ratio with a graceful
 * typographic/cinematic fallback whenever posterUrl is missing or fails to load.
 */
export function MoviePoster({
  movie,
  className = '',
  imgClassName = '',
  compact = false,
}) {
  const posterSrc = resolveMoviePoster(movie);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [posterSrc]);

  const showImage = Boolean(posterSrc && !imgError);
  const gradient = getPosterGradient(`${movie?.title || ''}-${movie?.genre || ''}`);

  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden bg-[#101827] ${className}`}
    >
      {showImage ? (
        <img
          src={posterSrc}
          alt={`${movie?.title || 'Movie'} poster`}
          loading="lazy"
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col justify-between bg-gradient-to-br ${gradient} ${
            compact ? 'p-2.5 pt-8' : 'p-5 pt-14'
          }`}
        >
          <div className="my-auto flex flex-col items-center text-center">
            <div
              className={`flex items-center justify-center rounded-full border border-white/20 bg-black/30 text-white/90 ${
                compact ? 'mb-1.5 h-8 w-8' : 'mb-3 h-12 w-12'
              }`}
            >
              <Clapperboard className={compact ? 'h-4 w-4' : 'h-6 w-6'} />
            </div>

            <p
              className={`line-clamp-3 font-extrabold tracking-wide text-white ${
                compact ? 'text-[11px] leading-tight' : 'text-sm sm:text-base leading-snug'
              }`}
            >
              {movie?.title || 'Untitled'}
            </p>

            <span
              className={`mt-2 inline-flex items-center rounded-full border border-white/15 bg-black/35 font-semibold uppercase tracking-wider text-slate-200 ${
                compact ? 'px-1.5 py-0.5 text-[8px]' : 'px-2.5 py-0.5 text-[10px]'
              }`}
            >
              {movie?.genre || 'Film'}
            </span>
          </div>

          <div className="flex items-center justify-center border-t border-white/10 pt-2">
            <span
              className={`font-semibold tracking-widest text-slate-300/80 ${
                compact ? 'text-[9px]' : 'text-[11px]'
              }`}
            >
              {movie?.releaseYear || 'MOVIE WATCHLIST'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
