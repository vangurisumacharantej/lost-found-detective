import type { FC } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  FolderSearch,
  MapPin,
  PackageCheck,
  PlusCircle,
  Sparkles,
} from 'lucide-react';
import { INTEGRATION_STATUS } from '../../services/platformAdapters';
import type {
  ActivityEntry,
  AppView,
  DashboardTab,
  MatchCandidate,
  RecoveryRequest,
  ReportedItem,
} from '../../types/domain';
import { ItemImage } from '../common/ItemImage';
import { StaggerCard } from '../common/MotionPrimitives';
import {
  ConfidenceTierBadge,
  ItemStatusBadge,
  ItemTypeBadge,
} from '../common/StatusPill';

interface DashboardOverviewProps {
  items: ReportedItem[];
  matches: MatchCandidate[];
  recoveryRequests: RecoveryRequest[];
  activity: ActivityEntry[];
  currentUserId: string;
  userFirstName?: string;
  onNavigateView: (view: AppView, tab?: DashboardTab) => void;
  onSwitchTab: (tab: DashboardTab) => void;
  onSelectItem: (item: ReportedItem) => void;
  onInspectMatch: (matchId: string) => void;
}

export const DashboardOverview: FC<DashboardOverviewProps> = ({
  items,
  matches,
  recoveryRequests,
  activity,
  currentUserId,
  userFirstName = 'Maya',
  onNavigateView,
  onSwitchTab,
  onSelectItem,
  onInspectMatch,
}) => {
  const myItems = items.filter((i) => i.ownerId === currentUserId);
  const activeLostCount = myItems.filter(
    (i) => i.type === 'lost' && i.status !== 'resolved'
  ).length;
  const activeFoundCount = myItems.filter(
    (i) => i.type === 'found' && i.status !== 'resolved'
  ).length;
  const activeMatches = matches.filter((m) => m.status !== 'dismissed');
  const returnedCount =
    myItems.filter((i) => i.status === 'resolved').length +
    recoveryRequests.filter((r) => r.status === 'returned').length;
  const activeClaimsCount = recoveryRequests.filter(
    (r) => r.status !== 'returned' && r.status !== 'declined'
  ).length;

  const stats = [
    {
      label: 'Active Lost Reports',
      value: activeLostCount,
      hint: 'Awaiting recovery',
      icon: FolderSearch,
      color: 'bg-[#EA4335]/10 text-[#C5221F]',
      targetTab: 'my-lost' as DashboardTab,
    },
    {
      label: 'Active Found Reports',
      value: activeFoundCount,
      hint: 'Logged for community',
      icon: PackageCheck,
      color: 'bg-[#34A853]/10 text-[#1E7E34]',
      targetTab: 'my-found' as DashboardTab,
    },
    {
      label: 'Potential Matches',
      value: activeMatches.length,
      hint: 'Ranked for inspection',
      icon: Sparkles,
      color: 'bg-[#4285F4]/10 text-[#1A73E8]',
      targetTab: 'matches' as DashboardTab,
    },
    {
      label: 'Recovery Progress',
      value: `${returnedCount} returned`,
      hint: `${activeClaimsCount} active claim${
        activeClaimsCount === 1 ? '' : 's'
      }`,
      icon: ClipboardCheck,
      color: 'bg-[#FBBC05]/15 text-[#9A6700]',
      targetTab: 'recovery' as DashboardTab,
    },
  ];

  const recentItems = myItems.slice(0, 4);
  const topMatches = activeMatches.slice(0, 2);
  const nearbyHighlightItems = items
    .filter((i) => i.ownerId !== currentUserId)
    .slice(0, 3);

  const getItemById = (id: string) => items.find((i) => i.id === id);

  const accentDotClass = (accent: ActivityEntry['accent']) => {
    switch (accent) {
      case 'blue':
        return 'bg-[#4285F4]';
      case 'green':
        return 'bg-[#34A853]';
      case 'yellow':
        return 'bg-[#FBBC05]';
      case 'red':
        return 'bg-[#EA4335]';
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick actions banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/80 bg-white/92 p-5 shadow-xs backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Welcome back, {userFirstName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            You have{' '}
            <span className="font-semibold text-[#1A73E8]">
              {activeMatches.filter((m) => m.status === 'unreviewed').length}{' '}
              unreviewed candidate matches
            </span>{' '}
            and{' '}
            <span className="font-semibold text-slate-800">
              {activeClaimsCount} active recovery requests
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.985 }}
            onClick={() => onNavigateView('report-lost')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4285F4] px-4 py-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-[#1A73E8] cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            Report Lost Item
          </motion.button>
          <button
            type="button"
            onClick={() => onNavigateView('report-found')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <span className="h-2 w-2 rounded-full bg-[#34A853]" />
            Report Found Item
          </button>
          <button
            type="button"
            onClick={() => onNavigateView('explore-map', 'explore-map')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#4285F4]/25 bg-[#F5F9FF] px-4 py-2.5 text-xs font-semibold text-[#1A73E8] hover:bg-[#4285F4]/10 cursor-pointer"
          >
            <Compass className="h-4 w-4" />
            Explore Map
          </button>
        </div>
      </div>

      {/* Summary statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <StaggerCard key={stat.label} index={idx}>
              <button
                type="button"
                onClick={() => onSwitchTab(stat.targetTab)}
                className="flex w-full items-start justify-between rounded-2xl border border-white/80 bg-white/92 p-5 text-left shadow-2xs backdrop-blur-sm transition-all hover:border-[#4285F4]/30 hover:shadow-sm cursor-pointer"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{stat.hint}</p>
                </div>
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </button>
            </StaggerCard>
          );
        })}
      </div>

      {/* Potential Matches + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Potential Match Previews
              </h2>
              <p className="text-xs text-slate-500">
                Candidate rankings require private verification before claiming
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSwitchTab('matches')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A73E8] hover:underline cursor-pointer"
            >
              View all matches
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {topMatches.map((match) => {
              const source = getItemById(match.sourceItemId);
              const candidate = getItemById(match.candidateItemId);
              if (!source || !candidate) return null;

              return (
                <div
                  key={match.id}
                  className="rounded-2xl border border-white/80 bg-white/92 p-4 shadow-2xs backdrop-blur-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-[#4285F4]/10 px-2.5 py-1 text-xs font-bold text-[#1A73E8]">
                        {match.score}% candidate
                      </span>
                      <ConfidenceTierBadge tier={match.tier} />
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectMatch(match.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#4285F4] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1A73E8] cursor-pointer"
                    >
                      Compare
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5">
                      <ItemImage
                        src={source.imageUrl}
                        alt={source.title}
                        className="h-12 w-14 shrink-0 rounded-lg object-cover border border-slate-200"
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-slate-500">
                          Your {source.type} report
                        </p>
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {source.title}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5">
                      <ItemImage
                        src={candidate.imageUrl}
                        alt={candidate.title}
                        className="h-12 w-14 shrink-0 rounded-lg object-cover border border-slate-200"
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-slate-500">
                          Matched {candidate.type} report
                        </p>
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {candidate.title}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent activity */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Activity
            </h2>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              Live session
            </span>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/92 p-4 shadow-2xs backdrop-blur-sm">
            <ul className="space-y-4">
              {activity.slice(0, 5).map((entry) => (
                <li key={entry.id} className="flex items-start gap-3">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${accentDotClass(
                      entry.accent
                    )}`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-900">
                      {entry.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {entry.detail}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {entry.timestamp}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Nearby Discovery Preview */}
      <div className="rounded-2xl border border-white/80 bg-white/92 p-5 shadow-2xs backdrop-blur-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Nearby Discovery
            </h2>
            <p className="text-xs text-slate-500">
              Recent campus &amp; public reports around your district (exact
              pins hidden publicly)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateView('explore-map', 'explore-map')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4285F4]/10 px-3.5 py-2 text-xs font-semibold text-[#1A73E8] hover:bg-[#4285F4]/15 cursor-pointer"
          >
            <Compass className="h-3.5 w-3.5" />
            Open Explore Map
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {nearbyHighlightItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item)}
              className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-3 text-left transition-colors hover:bg-white cursor-pointer"
            >
              <ItemImage
                src={item.imageUrl}
                alt={item.title}
                className="h-14 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <ItemTypeBadge type={item.type} />
                  <span className="text-[10px] font-medium capitalize text-slate-500">
                    {item.scope}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs font-semibold text-slate-900">
                  {item.title}
                </p>
                <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-500">
                  <MapPin className="h-3 w-3 shrink-0 text-[#4285F4]" />
                  {item.approximateLocation}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Recently reported items */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            My Recent Reports
          </h2>
          <button
            type="button"
            onClick={() => onSwitchTab('my-lost')}
            className="text-xs font-semibold text-[#1A73E8] hover:underline cursor-pointer"
          >
            Manage all reports
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {recentItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item)}
              className="flex flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/92 text-left shadow-2xs transition-all hover:-translate-y-0.5 hover:shadow-sm cursor-pointer"
            >
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-slate-100">
                <ItemImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-3.5">
                <div className="flex items-center justify-between gap-1">
                  <ItemTypeBadge type={item.type} />
                  <ItemStatusBadge status={item.status} />
                </div>
                <p className="mt-2 truncate text-sm font-semibold text-slate-900">
                  {item.title}
                </p>
                <p className="mt-1 flex items-center gap-1 truncate text-xs text-slate-500">
                  <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                  <span className="truncate">{item.locationName}</span>
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Phase 1 Integration Readiness Notice */}
      <div className="rounded-2xl border border-white/80 bg-white/85 p-4 backdrop-blur-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#4285F4]" />
            <span className="text-xs font-semibold text-slate-800">
              Platform Service Status
            </span>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] text-slate-600">
            <span className="rounded-full bg-slate-100 px-2.5 py-1">
              {INTEGRATION_STATUS.auth.provider}:{' '}
              <strong>{INTEGRATION_STATUS.auth.modeLabel}</strong>
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1">
              {INTEGRATION_STATUS.storage.provider}:{' '}
              <strong>{INTEGRATION_STATUS.storage.modeLabel}</strong>
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1">
              {INTEGRATION_STATUS.aiMatching.provider}:{' '}
              <strong>{INTEGRATION_STATUS.aiMatching.modeLabel}</strong>
            </span>
            <span className="rounded-full bg-[#4285F4]/10 px-2.5 py-1 text-[#1A73E8]">
              {INTEGRATION_STATUS.maps.provider}:{' '}
              <strong>{INTEGRATION_STATUS.maps.modeLabel}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
