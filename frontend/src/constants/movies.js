export const STATUS_OPTIONS = [
  {
    value: 'PLANNED',
    label: 'Planned',
    badgeClass: 'bg-[#0b1220]/85 backdrop-blur-md text-sky-300 border-sky-400/40',
  },
  {
    value: 'WATCHING',
    label: 'Watching',
    badgeClass: 'bg-[#0b1220]/85 backdrop-blur-md text-amber-300 border-amber-400/40',
  },
  {
    value: 'WATCHED',
    label: 'Watched',
    badgeClass: 'bg-[#0b1220]/85 backdrop-blur-md text-emerald-300 border-emerald-400/40',
  },
];

export const GENRE_OPTIONS = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Fantasy',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Thriller',
];

const POSTER_GRADIENTS = [
  'from-slate-800 via-blue-950 to-slate-900',
  'from-rose-950 via-slate-900 to-zinc-900',
  'from-emerald-950 via-slate-900 to-teal-950',
  'from-indigo-950 via-slate-900 to-purple-950',
  'from-amber-950 via-slate-900 to-stone-900',
  'from-cyan-950 via-slate-900 to-blue-950',
];

const LOCAL_POSTERS_BY_TITLE = {
  interstellar: '/posters/interstellar.svg',
  parasite: '/posters/parasite.svg',
  'spirited away': '/posters/spirited-away.svg',
  inception: '/posters/inception.svg',
  whiplash: '/posters/whiplash.svg',
  'dune: part two': '/posters/dune-part-two.svg',
  'knives out': '/posters/knives-out.svg',
  'the batman': '/posters/the-batman.svg',
};

export function resolveMoviePoster(movie) {
  if (!movie) return '';
  if (typeof movie.posterUrl === 'string' && movie.posterUrl.trim()) {
    return movie.posterUrl.trim();
  }
  const key = (movie.title || '').trim().toLowerCase();
  return LOCAL_POSTERS_BY_TITLE[key] || '';
}

export function getPosterGradient(seedText = '') {
  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  return POSTER_GRADIENTS[hash % POSTER_GRADIENTS.length];
}

export function getStatusMeta(status) {
  return (
    STATUS_OPTIONS.find((item) => item.value === status) || {
      value: status,
      label: status,
      badgeClass: 'bg-slate-600/30 text-slate-300 border-slate-500/30',
    }
  );
}

export function formatDuration(minutes) {
  if (!minutes || minutes <= 0) return '—';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}
