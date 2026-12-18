import { useCallback, useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Clock, Heart, Star } from 'lucide-react';
import { extractErrorMessage, fetchStatistics } from '../api/movieApi';
import { EmptyState, ErrorBanner, LoadingState } from '../components/FeedbackStates';
import { formatDuration } from '../constants/movies';

const STATUS_COLORS = {
  PLANNED: '#38bdf8',
  WATCHING: '#fbbf24',
  WATCHED: '#34d399',
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-xl border border-slate-600 bg-[#101827] px-3.5 py-2 text-xs text-[#F9FAFB] shadow-xl">
      {label && <p className="font-semibold text-slate-200 mb-1">{label}</p>}
      {payload.map((entry) => (
        <p key={entry.name} className="text-slate-300">
          {entry.name}: <span className="font-bold text-white">{entry.value}</span>
        </p>
      ))}
    </div>
  );
}

export function StatisticsPage({ refreshTrigger }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchStatistics();
      setStats(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load viewing statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats, refreshTrigger]);

  if (loading) {
    return <LoadingState message="Calculating viewing insights..." />;
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={loadStats} />;
  }

  if (!stats || stats.totalMovies === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-[#F9FAFB]">Statistics & Insights</h1>
        <EmptyState
          title="No statistics available yet"
          description="Add movies and log watched dates or ratings to visualize your viewing preferences."
        />
      </div>
    );
  }

  const totalWatchHours = Math.round((stats.totalWatchTimeMinutes / 60) * 10) / 10;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#F9FAFB]">Statistics & Insights</h1>
        <p className="mt-1 text-sm text-slate-400">
          Genre distribution, monthly viewing activity, total watch time, and rating trends.
        </p>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total watch time</span>
            <Clock className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#F9FAFB]">
            {formatDuration(stats.totalWatchTimeMinutes)}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">{totalWatchHours} hours total</p>
        </div>

        <div className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Movies watched</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#F9FAFB]">{stats.watchedCount}</p>
          <p className="mt-0.5 text-xs text-slate-400">of {stats.totalMovies} in collection</p>
        </div>

        <div className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Average rating</span>
            <Star className="h-4 w-4 text-[#FACC15]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#F9FAFB]">
            {stats.averageRating !== null ? `${stats.averageRating}/10` : '—'}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">{stats.ratedCount} rated movies</p>
        </div>

        <div className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Favorites</span>
            <Heart className="h-4 w-4 text-[#E50914]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#F9FAFB]">{stats.favoritesCount}</p>
          <p className="mt-0.5 text-xs text-slate-400">Personal top picks</p>
        </div>
      </section>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Genre Distribution */}
        <section className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#F9FAFB]">Genre distribution</h2>
          <p className="text-xs text-slate-400 mb-4">Total movies per genre</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.genreDistribution}
                margin={{ top: 10, right: 16, left: -16, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis
                  dataKey="genre"
                  tick={{ fill: '#cbd5e1', fontSize: 11 }}
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis allowDecimals={false} tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Movies" fill="#E50914" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Viewing Activity Over Time */}
        <section className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#F9FAFB]">Viewing activity</h2>
          <p className="text-xs text-slate-400 mb-4">Movies completed by month</p>
          {stats.viewingActivity.length === 0 ? (
            <div className="flex h-72 items-center justify-center text-sm text-slate-400">
              Mark movies as watched to track monthly viewing activity.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={stats.viewingActivity}
                  margin={{ top: 10, right: 16, left: -16, bottom: 10 }}
                >
                  <defs>
                    <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#34d399" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#34d399" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="label" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    name="Watched"
                    stroke="#34d399"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#activityFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Rating Distribution */}
        <section className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#F9FAFB]">Rating distribution</h2>
          <p className="text-xs text-slate-400 mb-4">Scores assigned from 1 to 10</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.ratingDistribution}
                margin={{ top: 10, right: 16, left: -16, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="rating" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Movies" fill="#FACC15" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Status Breakdown */}
        <section className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#F9FAFB]">Collection status breakdown</h2>
          <p className="text-xs text-slate-400 mb-4">Planned vs Watching vs Watched</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.statusBreakdown}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {stats.statusBreakdown.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_COLORS[entry.status] || '#94a3b8'}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 text-xs text-slate-300 pt-2">
            {stats.statusBreakdown.map((item) => (
              <div key={item.status} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: STATUS_COLORS[item.status] }}
                />
                <span>
                  {item.status}: <strong>{item.count}</strong>
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
