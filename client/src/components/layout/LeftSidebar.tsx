import { useEffect, useRef, useState, type FC } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  ClipboardCheck,
  Compass,
  FolderSearch,
  LayoutDashboard,
  LogOut,
  PackageCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { CURRENT_DEMO_USER } from '../../data/mockData';
import type { AppView, DashboardTab } from '../../types/domain';
import { BrandLogo } from '../common/BrandLogo';
import { TRANSITION_EASE } from '../common/motionConstants';

export interface SidebarCounts {
  lost: number;
  found: number;
  matches: number;
  unreadNotifications: number;
  pendingRecovery: number;
}

interface LeftSidebarProps {
  collapsed: boolean;
  mobileDrawerOpen: boolean;
  effectiveActiveTab: DashboardTab | null;
  counts: SidebarCounts;
  userDisplayName: string;
  userEmail: string;
  userInitials: string;
  onToggleCollapse: () => void;
  onCloseMobileDrawer: () => void;
  onSelectTab: (tab: DashboardTab) => void;
  onNavigateView: (view: AppView, tab?: DashboardTab) => void;
  onSignOut: () => void;
  returnFocusToRef?: React.RefObject<HTMLButtonElement | null>;
}

interface SidebarNavItem {
  id: DashboardTab;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: number;
  badgeTone?: 'blue' | 'red' | 'neutral';
}

interface CountBadgeProps {
  count: number;
  tone: SidebarNavItem['badgeTone'];
  isActive: boolean;
  compact?: boolean;
}

/**
 * Displays dynamic count badges and animates subtly only when count increases.
 */
const CountBadge: FC<CountBadgeProps> = ({
  count,
  tone,
  isActive,
  compact = false,
}) => {
  const prevCountRef = useRef(count);
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    if (count > prevCountRef.current) {
      setPulseKey((k) => k + 1);
    }
    prevCountRef.current = count;
  }, [count]);

  const toneClass =
    tone === 'red'
      ? 'bg-[#EA4335] text-white shadow-[0_1px_3px_rgba(234,67,53,0.28)]'
      : tone === 'blue'
      ? 'bg-[#4285F4] text-white shadow-[0_1px_3px_rgba(66,133,244,0.28)]'
      : compact
      ? 'bg-slate-700 text-white'
      : isActive
      ? 'bg-[#4285F4]/14 text-[#1A73E8] border border-[#4285F4]/20'
      : 'bg-slate-200/75 text-slate-700';

  if (compact) {
    return (
      <motion.span
        key={pulseKey}
        initial={pulseKey > 0 ? { scale: 1.25 } : false}
        animate={{ scale: 1 }}
        transition={{ duration: 0.25, ease: TRANSITION_EASE }}
        className={`absolute right-1.5 top-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9.5px] font-bold tabular-nums ring-2 ring-white ${toneClass}`}
      >
        {count}
      </motion.span>
    );
  }

  return (
    <motion.span
      key={pulseKey}
      initial={pulseKey > 0 ? { scale: 1.18 } : false}
      animate={{ scale: 1 }}
      transition={{ duration: 0.25, ease: TRANSITION_EASE }}
      className={`ml-2 inline-flex h-5 min-w-[22px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums transition-colors motion-reduce:transition-none ${toneClass}`}
    >
      {count}
    </motion.span>
  );
};

export const LeftSidebar: FC<LeftSidebarProps> = ({
  collapsed,
  mobileDrawerOpen,
  effectiveActiveTab,
  counts,
  userDisplayName,
  userEmail,
  userInitials,
  onToggleCollapse,
  onCloseMobileDrawer,
  onSelectTab,
  onNavigateView,
  onSignOut,
  returnFocusToRef,
}) => {
  const closeDrawerButtonRef = useRef<HTMLButtonElement>(null);
  const wasDrawerOpenRef = useRef(false);

  // Accessible mobile drawer focus management + Escape key close
  useEffect(() => {
    if (mobileDrawerOpen) {
      wasDrawerOpenRef.current = true;
      const focusTimer = window.setTimeout(() => {
        closeDrawerButtonRef.current?.focus();
      }, 60);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onCloseMobileDrawer();
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.clearTimeout(focusTimer);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }

    if (wasDrawerOpenRef.current) {
      wasDrawerOpenRef.current = false;
      returnFocusToRef?.current?.focus();
    }
  }, [mobileDrawerOpen, onCloseMobileDrawer, returnFocusToRef]);

  const workspaceItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'explore-map', label: 'Explore Map', icon: Compass },
    {
      id: 'my-lost',
      label: 'My Lost Items',
      icon: FolderSearch,
      badge: counts.lost,
      badgeTone: 'neutral',
    },
    {
      id: 'my-found',
      label: 'My Found Items',
      icon: PackageCheck,
      badge: counts.found,
      badgeTone: 'neutral',
    },
    {
      id: 'matches',
      label: 'AI Match Centre',
      icon: Sparkles,
      badge: counts.matches,
      badgeTone: 'blue',
    },
  ];

  const activityItems: SidebarNavItem[] = [
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: counts.unreadNotifications,
      badgeTone: 'red',
    },
    {
      id: 'recovery',
      label: 'Recovery Requests',
      icon: ClipboardCheck,
      badge: counts.pendingRecovery,
      badgeTone: 'neutral',
    },
  ];

  const accountItems: SidebarNavItem[] = [
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderNavGroup = (
    heading: string,
    items: SidebarNavItem[],
    isCollapsed: boolean,
    isFirstGroup = false,
    layoutScope = 'desktop'
  ) => (
    <div className={isFirstGroup ? '' : isCollapsed ? 'pt-3' : 'pt-4'}>
      {!isCollapsed && (
        <p className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-400">
          {heading}
        </p>
      )}

      <div className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = effectiveActiveTab === item.id;
          const hasCount = typeof item.badge === 'number' && item.badge > 0;

          return (
            <div key={item.id} className="group/item relative">
              <button
                type="button"
                onClick={() => onSelectTab(item.id)}
                title={isCollapsed ? item.label : undefined}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`group/btn relative flex min-h-[42px] w-full items-center ${
                  isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
                } rounded-xl py-2.5 text-[13.5px] transition-colors duration-150 motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] focus-visible:ring-offset-1 ${
                  isActive
                    ? 'border border-[#4285F4]/22 bg-gradient-to-r from-[#4285F4]/[0.13] via-[#5E8FF6]/[0.09] to-[#8B7FF5]/[0.14] font-semibold text-[#1A73E8] shadow-[0_2px_10px_-4px_rgba(66,133,244,0.28)]'
                    : 'border border-transparent font-medium text-slate-600 hover:border-slate-200/70 hover:bg-white/85 hover:text-slate-900 hover:shadow-[0_2px_8px_-4px_rgba(15,23,42,0.07)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={`sidebar-active-indicator-${layoutScope}`}
                    transition={{ duration: 0.22, ease: TRANSITION_EASE }}
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#4285F4]"
                  />
                )}

                <span
                  className={`flex items-center min-w-0 ${
                    isCollapsed ? '' : 'gap-3'
                  }`}
                >
                  <Icon
                    strokeWidth={1.85}
                    className={`h-[18px] w-[18px] shrink-0 transition-colors duration-150 motion-reduce:transition-none ${
                      isActive
                        ? 'text-[#1A73E8]'
                        : 'text-slate-500 group-hover/btn:text-[#4285F4]'
                    }`}
                  />
                  {!isCollapsed && (
                    <span className="truncate leading-tight">{item.label}</span>
                  )}
                </span>

                {!isCollapsed && hasCount && (
                  <CountBadge
                    count={item.badge!}
                    tone={item.badgeTone}
                    isActive={isActive}
                  />
                )}

                {isCollapsed && hasCount && (
                  <CountBadge
                    count={item.badge!}
                    tone={item.badgeTone}
                    isActive={isActive}
                    compact
                  />
                )}
              </button>

              {/* Accessible tooltip in collapsed desktop mode */}
              {isCollapsed && (
                <div
                  role="tooltip"
                  className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-slate-200/80 bg-slate-900/95 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 motion-reduce:transition-none group-hover/item:opacity-100 group-focus-within/item:opacity-100"
                >
                  {item.label}
                  {hasCount ? ` (${item.badge})` : ''}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderProfileFooter = (isCollapsed: boolean) => {
    const isProfileActive = effectiveActiveTab === 'profile';
    const accountLabel = userEmail || CURRENT_DEMO_USER.email;
    return (
      <div className="mt-auto border-t border-slate-200/75 p-3">
        <div className="flex items-center gap-2">
          <div className="group/profile relative flex-1 min-w-0">
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              title={
                isCollapsed ? `${userDisplayName} — My Profile` : undefined
              }
              aria-label="Open My Profile"
              className={`flex min-h-[44px] w-full items-center ${
                isCollapsed ? 'justify-center p-1.5' : 'gap-3 px-2.5 py-2'
              } rounded-2xl border transition-all duration-150 motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] focus-visible:ring-offset-1 ${
                isProfileActive
                  ? 'border-[#4285F4]/25 bg-gradient-to-r from-[#4285F4]/12 to-[#8B7FF5]/14 shadow-2xs'
                  : 'border-white/85 bg-white/75 hover:border-slate-200/90 hover:bg-white hover:shadow-2xs'
              }`}
            >
              <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#4285F4] via-[#667EEA] to-[#8B7FF5] text-xs font-semibold tracking-tight text-white shadow-xs ring-2 ring-white">
                {userInitials}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#34A853] ring-2 ring-white"
                />
              </span>
              {!isCollapsed && (
                <span className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-[13px] font-semibold leading-snug text-slate-900">
                    {userDisplayName}
                  </span>
                  <span className="block truncate text-[11px] font-medium text-slate-500">
                    {accountLabel}
                  </span>
                </span>
              )}
            </button>

            {isCollapsed && (
              <div
                role="tooltip"
                className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-slate-200/80 bg-slate-900/95 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 motion-reduce:transition-none group-hover/profile:opacity-100 group-focus-within/profile:opacity-100"
              >
                {userDisplayName} · {accountLabel}
              </div>
            )}
          </div>

          {!isCollapsed && (
            <button
              type="button"
              onClick={onSignOut}
              title="Sign out"
              aria-label="Sign out"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/85 bg-white/75 text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-[#C5221F] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
            >
              <LogOut strokeWidth={1.85} className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Collapsible Left Sidebar (264px expanded, 76px collapsed) */}
      <aside
        className={`hidden lg:flex shrink-0 flex-col border-r border-slate-200/75 bg-sidebar-gradient backdrop-blur-md shadow-[4px_0_24px_-14px_rgba(66,133,244,0.14)] transition-[width] duration-250 ease-out motion-reduce:transition-none sticky top-0 h-screen z-30 ${
          collapsed ? 'w-[76px]' : 'w-[264px]'
        }`}
        aria-label="Workspace sidebar"
      >
        {/* BRAND */}
        <div
          className={`flex h-16 items-center border-b border-slate-200/75 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <BrandLogo
            compact={collapsed}
            onClick={() => onNavigateView('landing')}
          />
          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="rounded-xl border border-slate-200/75 bg-white/80 p-1.5 text-slate-500 transition-colors hover:border-slate-300/80 hover:bg-white hover:text-[#1A73E8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose strokeWidth={1.85} className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center pt-3 pb-1">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="rounded-xl border border-slate-200/75 bg-white/80 p-1.5 text-slate-500 transition-colors hover:border-slate-300/80 hover:bg-white hover:text-[#1A73E8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen strokeWidth={1.85} className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation sections */}
        <nav
          className={`flex-1 px-3 py-3.5 ${
            collapsed ? 'overflow-visible' : 'overflow-y-auto overflow-x-hidden'
          }`}
          aria-label="Sidebar navigation"
        >
          {renderNavGroup('Workspace', workspaceItems, collapsed, true, 'desktop')}
          {renderNavGroup('Activity', activityItems, collapsed, false, 'desktop')}
          {renderNavGroup('Account', accountItems, collapsed, false, 'desktop')}
        </nav>

        {/* Bottom profile section */}
        {renderProfileFooter(collapsed)}
      </aside>

      {/* Mobile / Tablet Slide-out Sidebar Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onCloseMobileDrawer}
              className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: TRANSITION_EASE }}
              className="relative z-10 flex h-full w-[308px] max-w-[88vw] flex-col border-r border-slate-200/80 bg-sidebar-gradient shadow-2xl"
              aria-label="Mobile workspace navigation"
              role="dialog"
              aria-modal="true"
            >
              <div className="flex h-16 items-center justify-between gap-3 border-b border-slate-200/75 px-4">
                <BrandLogo
                  onClick={() => {
                    onCloseMobileDrawer();
                    onNavigateView('landing');
                  }}
                />
                <button
                  ref={closeDrawerButtonRef}
                  type="button"
                  onClick={onCloseMobileDrawer}
                  className="rounded-xl border border-slate-200/70 bg-white/80 p-1.5 text-slate-500 hover:bg-white hover:text-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                  aria-label="Close navigation drawer"
                >
                  <X strokeWidth={1.85} className="h-5 w-5" />
                </button>
              </div>

              <nav
                className="flex-1 overflow-y-auto px-3 py-3.5"
                aria-label="Mobile sidebar navigation"
              >
                {renderNavGroup('Workspace', workspaceItems, false, true, 'mobile')}
                {renderNavGroup('Activity', activityItems, false, false, 'mobile')}
                {renderNavGroup('Account', accountItems, false, false, 'mobile')}
              </nav>

              <div className="border-t border-slate-200/75 px-3 pt-3 pb-1">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onCloseMobileDrawer();
                      onNavigateView('report-lost');
                    }}
                    className="rounded-xl bg-[#4285F4] px-3 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-[#1A73E8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                  >
                    Report Lost
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onCloseMobileDrawer();
                      onNavigateView('report-found');
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                  >
                    Report Found
                  </button>
                </div>
              </div>

              {renderProfileFooter(false)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
