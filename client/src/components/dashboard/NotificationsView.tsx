import { useState, type FC } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bell,
  CheckCheck,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { AppNotification, DashboardTab } from '../../types/domain';
import { TRANSITION_EASE } from '../common/motionConstants';

interface NotificationsViewProps {
  notifications: AppNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDismissNotification: (id: string) => void;
  onOpenTarget: (tab: DashboardTab, relatedId?: string) => void;
}

export const NotificationsView: FC<NotificationsViewProps> = ({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onDismissNotification,
  onOpenTarget,
}) => {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const unreadCount = notifications.filter((n) => !n.read).length;
  const visible =
    filter === 'unread'
      ? notifications.filter((n) => !n.read)
      : notifications;

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'match_found':
        return (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4285F4]/10 text-[#1A73E8]">
            <Sparkles className="h-4 w-4" />
          </span>
        );
      case 'verification_needed':
        return (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FBBC05]/15 text-[#9A6700]">
            <ShieldAlert className="h-4 w-4" />
          </span>
        );
      case 'recovery_update':
        return (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#34A853]/12 text-[#1E7E34]">
            <Bell className="h-4 w-4" />
          </span>
        );
      default:
        return (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <Bell className="h-4 w-4" />
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Notifications</h2>
          <p className="mt-1 text-sm text-slate-600">
            Updates on candidate matches, ownership verification prompts, and
            recovery requests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                filter === 'all'
                  ? 'bg-[#4285F4] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                filter === 'unread'
                  ? 'bg-[#4285F4] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <CheckCheck className="h-4 w-4 text-[#4285F4]" />
              Mark all read
            </button>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-base font-semibold text-slate-800">
            You&apos;re all caught up
          </p>
          <p className="mt-1 text-sm text-slate-500">
            No {filter === 'unread' ? 'unread ' : ''}notifications right now.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {visible.map((notif) => (
              <motion.div
                key={notif.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.22, ease: TRANSITION_EASE }}
                className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                  notif.read
                    ? 'border-slate-200/80 bg-white'
                    : 'border-[#4285F4]/30 bg-[#F7FAFF]'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {getIcon(notif.type)}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {notif.title}
                      </h3>
                      {!notif.read && (
                        <span className="h-2 w-2 rounded-full bg-[#4285F4]" />
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {notif.message}
                    </p>
                    <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                      {notif.timestamp}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {!notif.read && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(notif.id)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (!notif.read) onMarkRead(notif.id);
                      onOpenTarget(notif.targetTab, notif.relatedId);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#4285F4]/10 px-3 py-1.5 text-xs font-semibold text-[#1A73E8] hover:bg-[#4285F4]/15 cursor-pointer"
                  >
                    Open
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDismissNotification(notif.id)}
                    aria-label="Dismiss notification"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
