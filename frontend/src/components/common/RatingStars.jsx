import { Star } from 'lucide-react';

export function RatingStars({ rating = 0, count, size = 'sm', showValue = false }) {
  const starClass = size === 'lg' ? 'h-5 w-5' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  const numeric = Number(rating) || 0;

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="inline-flex items-center gap-0.5" aria-label={`Rated ${numeric} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(numeric);
          return (
            <Star
              key={star}
              className={`${starClass} ${
                filled ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-300'
              }`}
            />
          );
        })}
      </div>
      {showValue && (
        <span className="text-xs font-semibold text-slate-700">{numeric.toFixed(1)}</span>
      )}
      {count !== undefined && (
        <span className="text-xs text-slate-500">({count})</span>
      )}
    </div>
  );
}

export function InteractiveStarPicker({ value, onChange }) {
  return (
    <div className="flex items-center gap-1.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="rounded-lg p-1 transition hover:scale-110"
          aria-label={`Rate ${star} stars`}
        >
          <Star
            className={`h-7 w-7 transition ${
              star <= value
                ? 'fill-amber-400 text-amber-400'
                : 'fill-slate-100 text-slate-300 hover:text-amber-300'
            }`}
          />
        </button>
      ))}
      <span className="ml-2 text-sm font-semibold text-slate-700">
        {value ? `${value} / 5` : 'Select rating'}
      </span>
    </div>
  );
}
