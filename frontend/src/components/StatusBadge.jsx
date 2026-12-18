import { getStatusMeta } from '../constants/movies';

export function StatusBadge({ status }) {
  const meta = getStatusMeta(status);
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}
