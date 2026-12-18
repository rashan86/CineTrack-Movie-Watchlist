import { VALID_STATUSES } from '../constants/movieConstants.js';

const MONTH_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

function formatMonthLabel(yearMonth) {
  const [year, month] = yearMonth.split('-').map(Number);
  if (!year || !month) return yearMonth;
  return MONTH_FORMATTER.format(new Date(Date.UTC(year, month - 1, 1)));
}

/**
 * Compute dashboard and statistics metrics from stored movie records.
 */
export function calculateStatistics(movies) {
  const totalMovies = movies.length;

  let plannedCount = 0;
  let watchingCount = 0;
  let watchedCount = 0;
  let favoritesCount = 0;
  let totalWatchTimeMinutes = 0;

  const ratedValues = [];
  const genreMap = new Map();
  const activityMap = new Map();
  const ratingCounts = new Map(Array.from({ length: 10 }, (_, idx) => [idx + 1, 0]));

  for (const movie of movies) {
    if (movie.status === 'PLANNED') plannedCount += 1;
    else if (movie.status === 'WATCHING') watchingCount += 1;
    else if (movie.status === 'WATCHED') watchedCount += 1;

    if (movie.isFavorite) {
      favoritesCount += 1;
    }

    if (typeof movie.rating === 'number' && movie.rating >= 1 && movie.rating <= 10) {
      ratedValues.push(movie.rating);
      const bucket = Math.min(10, Math.max(1, Math.round(movie.rating)));
      ratingCounts.set(bucket, (ratingCounts.get(bucket) || 0) + 1);
    }

    const duration = typeof movie.duration === 'number' && movie.duration > 0 ? movie.duration : 0;
    if (movie.status === 'WATCHED') {
      totalWatchTimeMinutes += duration;
    }

    const genre = movie.genre || 'Uncategorized';
    const existingGenre = genreMap.get(genre) || {
      genre,
      count: 0,
      watchedCount: 0,
      watchTimeMinutes: 0,
    };
    existingGenre.count += 1;
    if (movie.status === 'WATCHED') {
      existingGenre.watchedCount += 1;
      existingGenre.watchTimeMinutes += duration;
    }
    genreMap.set(genre, existingGenre);

    if (movie.status === 'WATCHED' && typeof movie.watchedDate === 'string' && movie.watchedDate.length >= 7) {
      const monthKey = movie.watchedDate.slice(0, 7);
      const existingActivity = activityMap.get(monthKey) || {
        month: monthKey,
        label: formatMonthLabel(monthKey),
        count: 0,
        watchTimeMinutes: 0,
      };
      existingActivity.count += 1;
      existingActivity.watchTimeMinutes += duration;
      activityMap.set(monthKey, existingActivity);
    }
  }

  const averageRating =
    ratedValues.length > 0
      ? Math.round((ratedValues.reduce((sum, r) => sum + r, 0) / ratedValues.length) * 10) / 10
      : null;

  const genreDistribution = Array.from(genreMap.values()).sort(
    (a, b) => b.count - a.count || a.genre.localeCompare(b.genre)
  );

  const viewingActivity = Array.from(activityMap.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  const statusBreakdown = VALID_STATUSES.map((status) => ({
    status,
    count:
      status === 'PLANNED' ? plannedCount : status === 'WATCHING' ? watchingCount : watchedCount,
  }));

  const ratingDistribution = Array.from(ratingCounts.entries()).map(([rating, count]) => ({
    rating: `${rating}`,
    count,
  }));

  return {
    totalMovies,
    plannedCount,
    watchingCount,
    watchedCount,
    watchlistCount: plannedCount + watchingCount,
    favoritesCount,
    ratedCount: ratedValues.length,
    averageRating,
    totalWatchTimeMinutes,
    genreDistribution,
    viewingActivity,
    statusBreakdown,
    ratingDistribution,
  };
}
