import { AlertCircle, Film, Loader2, RefreshCw } from 'lucide-react';

export function LoadingState({ message = 'Loading movies...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-300">
      <Loader2 className="h-8 w-8 animate-spin text-[#E50914] mb-3" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-red-200"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-[#E50914] shrink-0 mt-0.5" />
        <p className="text-sm">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg bg-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-100 hover:bg-red-500/30 transition-colors cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, onAction, icon: Icon = Film }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700/80 bg-[#243044]/40 px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-800/80 text-slate-400">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-semibold text-[#F9FAFB]">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-slate-400">{description}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
