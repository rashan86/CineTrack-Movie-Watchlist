import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Bookmark,
  CheckCircle2,
  Film,
  Heart,
  LayoutDashboard,
  Menu,
  Plus,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/movies', label: 'All movies', icon: Film },
  { to: '/watchlist', label: 'Watchlist', icon: Bookmark },
  { to: '/watched', label: 'Watched', icon: CheckCircle2 },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/statistics', label: 'Statistics', icon: BarChart3 },
];

export function Layout({ children, onOpenAddModal }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#243044] text-[#F9FAFB] border-l-4 border-[#E50914] pl-2.5 shadow-sm'
        : 'text-slate-400 hover:bg-[#243044]/60 hover:text-[#F9FAFB]'
    }`;

  return (
    <div className="min-h-screen bg-[#101827] text-[#F9FAFB] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-800 bg-[#0d1422]">
        <div className="flex items-center gap-2.5 px-6 py-5 border-b border-slate-800/80">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E50914] text-white font-bold">
            <Film className="h-4 w-4" />
          </div>
          <span className="text-sm font-extrabold tracking-wider uppercase text-[#F9FAFB]">
            Movie Watchlist
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={navLinkClass}>
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/80">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors cursor-pointer shadow-lg shadow-red-950/30"
          >
            <Plus className="h-4 w-4" />
            Add movie
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar & Drawer */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800 bg-[#0d1422]/95 backdrop-blur-md px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="text-sm font-extrabold tracking-wider uppercase text-[#F9FAFB]">
            Movie Watchlist
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#E50914] px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add movie
        </button>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <nav
            className="relative z-50 flex h-full w-64 flex-col bg-[#0d1422] border-r border-slate-800 p-4 space-y-1"
            aria-label="Mobile navigation"
          >
            <div className="flex items-center justify-between pb-4 mb-2 border-b border-slate-800">
              <span className="text-sm font-extrabold tracking-wider uppercase">
                Movie Watchlist
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Desktop Top Utility Bar */}
        <div className="hidden lg:flex items-center justify-end border-b border-slate-800/80 bg-[#101827]/80 px-8 py-4">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E50914] hover:text-red-400 transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add movie
          </button>
        </div>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
