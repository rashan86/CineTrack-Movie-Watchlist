import { Star, X } from 'lucide-react';

export function RatingBadge({ rating, size = 'sm' }) {
  if (rating === null || rating === undefined) return null;
  const textSize = size === 'lg' ? 'text-base' : 'text-xs';
  const iconSize = size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-amber-400/15 border border-amber-400/30 px-2.5 py-0.5 font-semibold text-[#FACC15] ${textSize}`}
    >
      <Star className={`${iconSize} fill-[#FACC15] text-[#FACC15]`} />
      <span>{rating}/10</span>
    </span>
  );
}

export function RatingSelector({ value, onChange }) {
  const scores = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {scores.map((score) => {
          const isSelected = Number(value) === score;
          return (
            <button
              key={score}
              type="button"
              onClick={() => onChange(isSelected ? '' : score)}
              aria-label={`Rate ${score} out of 10`}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-semibold transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#FACC15] bg-[#FACC15] text-slate-950 shadow-sm'
                  : 'border-slate-600/80 bg-[#101827] text-slate-300 hover:border-[#FACC15]/60 hover:text-[#FACC15]'
              }`}
            >
              {score}
            </button>
          );
        })}

        {value !== '' && value !== null && value !== undefined && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-600/80 px-2.5 h-9 text-xs text-slate-300 hover:bg-slate-700/50 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
