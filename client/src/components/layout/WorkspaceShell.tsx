import { useRef, useState, type FC, type FormEvent, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { Bell, LogOut, Menu, PlusCircle, Search } from 'lucide-react';
import type { AppView, DashboardTab } from '../../types/domain';
import { PageTransition } from '../common/MotionPrimitives';
import { LeftSidebar, type SidebarCounts } from './LeftSidebar';

interface WorkspaceShellProps {
  currentView: AppView;
  activeTab: DashboardTab;
  searchQuery: string;
  userDisplayName: string;
  userEmail: string;
  userInitials: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: (value: string) => void;
  onNavigateView: (view: AppView, tab?: DashboardTab) => void;
  onSignOut: () => void;
  counts: SidebarCounts;
  children: ReactNode;
}

export const WorkspaceShell: FC<WorkspaceShellProps> = ({
  currentView,
  activeTab,
  searchQuery,
  userDisplayName,
  userEmail,
  userInitials,
  onSearchChange,
  onSearchSubmit,
  onNavigateView,
  onSignOut,
  counts,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const openDrawerBtnRef = useRef<HTMLButtonElement>(null);

  const effectiveActiveTab: DashboardTab | null =
    currentView === 'explore-map'
      ? 'explore-map'
      : currentView === 'dashboard'
      ? activeTab
      : null;

  const handleSelectTab = (tab: DashboardTab) => {
    if (tab === 'explore-map') {
      onNavigateView('explore-map', 'explore-map');
    } else {
      onNavigateView('dashboard', tab);
    }
    setMobileDrawerOpen(false);
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
  };

  return (
    <div className="flex min-h-screen bg-app-gradient text-slate-900">
      <LeftSidebar
        collapsed={collapsed}
        mobileDrawerOpen={mobileDrawerOpen}
        effectiveActiveTab={effectiveActiveTab}
        counts={counts}
        userDisplayName={userDisplayName}
        userEmail={userEmail}
        userInitials={userInitials}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        onCloseMobileDrawer={() => setMobileDrawerOpen(false)}
        onSelectTab={handleSelectTab}
        onNavigateView={onNavigateView}
        onSignOut={onSignOut}
        returnFocusToRef={openDrawerBtnRef}
      />

      {/* Main Column: Top Header + Dynamic Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-white/70 glass-surface px-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <button
              ref={openDrawerBtnRef}
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="rounded-xl border border-slate-200/90 bg-white/90 p-2 text-slate-700 hover:bg-white lg:hidden cursor-pointer"
              aria-label="Open navigation drawer"
            >
              <Menu className="h-5 w-5" />
            </button>

            <form
              onSubmit={handleSearch}
              className="relative w-full max-w-md"
              role="search"
            >
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search items, landmarks, or areas..."
                aria-label="Search for items or locations"
                className="w-full rounded-xl border border-slate-200/90 bg-white/90 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4285F4] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4285F4]/20"
              />
            </form>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectTab('notifications')}
              className="relative rounded-xl border border-transparent p-2 text-slate-600 transition-colors hover:border-slate-200/80 hover:bg-white/90 hover:text-slate-900 cursor-pointer"
              aria-label={`Notifications (${counts.unreadNotifications} unread)`}
            >
              <Bell className="h-5 w-5" />
              {counts.unreadNotifications > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-[#EA4335] ring-2 ring-white" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigateView('report-found')}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                currentView === 'report-found'
                  ? 'border-[#34A853]/40 bg-[#34A853]/12 text-[#1E7E34]'
                  : 'border-slate-200/90 bg-white/90 text-slate-700 hover:bg-white'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-[#34A853]" />
              Report Found
            </button>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => onNavigateView('report-lost')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#4285F4] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1A73E8] cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              Report Lost
            </motion.button>

            <button
              type="button"
              onClick={() => handleSelectTab('profile')}
              aria-label="Open My Profile"
              className="hidden md:inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#4285F4] to-[#8B7FF5] text-xs font-semibold text-white shadow-2xs ring-2 ring-white cursor-pointer"
            >
              {userInitials}
            </button>

            <button
              type="button"
              onClick={onSignOut}
              title="Sign out"
              aria-label="Sign out"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/90 px-2.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-[#C5221F] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-7 lg:py-6">
          <PageTransition key={`${currentView}-${activeTab}`}>
            {children}
          </PageTransition>
        </main>
      </div>
    </div>
  );
};
