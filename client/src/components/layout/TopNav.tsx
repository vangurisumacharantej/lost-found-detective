import { useState, type FC } from 'react';
import type { User } from 'firebase/auth';
import {
  Bell,
  Compass,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { AppView, DashboardTab } from '../../types/domain';
import { BrandLogo } from '../common/BrandLogo';
import { TRANSITION_EASE } from '../common/motionConstants';

interface TopNavProps {
  currentView: AppView;
  activeTab: DashboardTab;
  unreadNotifications: number;
  unreviewedMatches: number;
  user: User | null;
  authLoading: boolean;
  onNavigateView: (view: AppView, tab?: DashboardTab) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

function getInitials(user: User): string {
  const source = user.displayName?.trim() || user.email?.trim() || 'U';
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

/**
 * Lightweight horizontal navigation header used on public pages (Landing & public Explore Map).
 * Authenticated workspace pages use WorkspaceShell with the collapsible left sidebar.
 */
export const TopNav: FC<TopNavProps> = ({
  currentView,
  unreadNotifications,
  unreviewedMatches,
  user,
  authLoading,
  onNavigateView,
  onSignIn,
  onSignOut,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView, tab?: DashboardTab) => {
    onNavigateView(view, tab);
    setMobileOpen(false);
  };

  const displayName =
    user?.displayName?.trim() || user?.email?.split('@')[0] || 'Account';

  return (
    <header className="sticky top-0 z-40 border-b border-white/70 glass-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo onClick={() => handleNav('landing')} />

        {/* Desktop navigation */}
        <nav
          className="hidden lg:flex items-center gap-0.5 whitespace-nowrap"
          aria-label="Primary navigation"
        >
          {currentView === 'landing' ? (
            <>
              <a
                href="#how-it-works"
                className="hidden 2xl:inline-flex rounded-xl px-2.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-white/80 hover:text-slate-900 whitespace-nowrap"
              >
                How It Works
              </a>
              <a
                href="#explore-nearby"
                className="hidden 2xl:inline-flex rounded-xl px-2.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-white/80 hover:text-slate-900 whitespace-nowrap"
              >
                Explore Nearby
              </a>
              <a
                href="#trust-safety"
                className="hidden 2xl:inline-flex rounded-xl px-2.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-white/80 hover:text-slate-900 whitespace-nowrap"
              >
                Trust &amp; Safety
              </a>
            </>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('landing')}
              className="inline-flex items-center rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-white/80 hover:text-[#1A73E8] whitespace-nowrap cursor-pointer"
            >
              Home
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNav('explore-map', 'explore-map')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              currentView === 'explore-map'
                ? 'bg-[#4285F4]/10 text-[#1A73E8]'
                : 'text-slate-700 hover:bg-white/80 hover:text-[#1A73E8]'
            }`}
          >
            <Compass className="h-4 w-4 text-[#4285F4]" />
            Explore Map
          </button>

          <button
            type="button"
            onClick={() => handleNav('dashboard', 'overview')}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-white/80 hover:text-[#1A73E8] whitespace-nowrap cursor-pointer"
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </button>

          <button
            type="button"
            onClick={() => handleNav('dashboard', 'matches')}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-white/80 hover:text-[#1A73E8] whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[#4285F4]" />
            Match Centre
            {user && unreviewedMatches > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#4285F4] px-1.5 text-[11px] font-semibold text-white">
                {unreviewedMatches}
              </span>
            )}
          </button>
        </nav>

        {/* Desktop actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {user && (
            <button
              type="button"
              onClick={() => handleNav('dashboard', 'notifications')}
              className="relative rounded-xl p-2 text-slate-600 transition-colors hover:bg-white/80 hover:text-slate-900 cursor-pointer"
              aria-label={`Notifications (${unreadNotifications} unread)`}
            >
              <Bell className="h-5 w-5" />
              {unreadNotifications > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-[#EA4335] ring-2 ring-white" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNav('report-found')}
            className="rounded-xl border border-slate-200/90 bg-white/90 px-3 py-2 text-sm font-medium text-slate-700 whitespace-nowrap transition-all hover:bg-white cursor-pointer"
          >
            Report Found
          </button>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleNav('report-lost')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4285F4] px-3.5 py-2 text-sm font-medium text-white whitespace-nowrap shadow-xs transition-colors hover:bg-[#1A73E8] cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            Report Lost
          </motion.button>

          {!authLoading &&
            (user ? (
              <div className="ml-1 flex items-center gap-1.5 pl-1 border-l border-slate-200/80">
                <button
                  type="button"
                  onClick={() => handleNav('dashboard', 'overview')}
                  title={user.email ?? displayName}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-white cursor-pointer"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#4285F4] to-[#8B7FF5] text-[10px] font-bold text-white">
                    {getInitials(user)}
                  </span>
                  <span className="max-w-[96px] truncate">{displayName}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onSignOut();
                  }}
                  title="Sign out"
                  aria-label="Sign out"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/90 px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-white hover:text-[#C5221F] whitespace-nowrap cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSignIn();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#4285F4]/30 bg-white/90 px-3 py-2 text-sm font-semibold text-[#1A73E8] whitespace-nowrap transition-colors hover:bg-white cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </button>
            ))}
        </div>

        {/* Mobile / Tablet menu button */}
        <div className="flex items-center gap-2 lg:hidden">
          {user && (
            <button
              type="button"
              onClick={() => handleNav('dashboard', 'notifications')}
              className="relative rounded-xl p-2 text-slate-600 hover:bg-white/80 cursor-pointer"
              aria-label={`Notifications (${unreadNotifications} unread)`}
            >
              <Bell className="h-5 w-5" />
              {unreadNotifications > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#EA4335] ring-2 ring-white" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: TRANSITION_EASE }}
            className="overflow-hidden border-t border-slate-200 bg-white lg:hidden"
          >
            <div className="space-y-1 px-4 py-3">
              <button
                type="button"
                onClick={() => handleNav('explore-map', 'explore-map')}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Compass className="h-4 w-4 text-[#4285F4]" />
                Explore Map
              </button>
              <button
                type="button"
                onClick={() => handleNav('dashboard', 'overview')}
                className="block w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => handleNav('dashboard', 'matches')}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <span>AI Match Centre</span>
                {user && unreviewedMatches > 0 && (
                  <span className="rounded-full bg-[#4285F4] px-2 py-0.5 text-xs font-semibold text-white">
                    {unreviewedMatches}
                  </span>
                )}
              </button>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleNav('report-lost')}
                  className="rounded-xl bg-[#4285F4] px-3 py-2.5 text-center text-sm font-medium text-white cursor-pointer"
                >
                  Report Lost
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('report-found')}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center text-sm font-medium text-slate-700 cursor-pointer"
                >
                  Report Found
                </button>
              </div>

              {!authLoading && (
                <div className="mt-2 border-t border-slate-100 pt-2">
                  {user ? (
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#4285F4] to-[#8B7FF5] text-[11px] font-bold text-white">
                          {getInitials(user)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {displayName}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileOpen(false);
                          onSignOut();
                        }}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#C5221F] hover:bg-red-50 cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onSignIn();
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#4285F4]/30 bg-[#F5F9FF] px-3 py-2.5 text-sm font-semibold text-[#1A73E8] cursor-pointer"
                    >
                      <LogIn className="h-4 w-4" />
                      Sign In
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
