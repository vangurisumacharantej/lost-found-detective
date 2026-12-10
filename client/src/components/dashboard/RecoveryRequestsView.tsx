import { useState, type FC } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Lock,
  MapPin,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { buildGoogleMapsDirectionsUrl } from '../../services/locationService';
import type {
  RecoveryRequest,
  RecoveryRequestStatus,
  ReportedItem,
} from '../../types/domain';
import { FourColorLoader } from '../common/FourColorLoader';
import { ItemImage } from '../common/ItemImage';
import { RecoveryStatusBadge } from '../common/StatusPill';

interface RecoveryRequestsViewProps {
  requests: RecoveryRequest[];
  items: ReportedItem[];
  onUpdateStatus: (
    requestId: string,
    nextStatus: RecoveryRequestStatus,
    meetupLocation?: string
  ) => void;
}

export const RecoveryRequestsView: FC<RecoveryRequestsViewProps> = ({
  requests,
  items,
  onUpdateStatus,
}) => {
  const [filter, setFilter] = useState<'all' | 'incoming' | 'outgoing'>('all');
  const [pickupDrafts, setPickupDrafts] = useState<Record<string, string>>({});
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleTransition = (
    requestId: string,
    nextStatus: RecoveryRequestStatus,
    meetupLocation?: string
  ) => {
    setProcessingId(requestId);
    window.setTimeout(() => {
      onUpdateStatus(requestId, nextStatus, meetupLocation);
      setProcessingId(null);
    }, 280);
  };

  const visibleRequests =
    filter === 'all'
      ? requests
      : requests.filter((req) => req.direction === filter);

  const getItem = (id: string) => items.find((i) => i.id === id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Recovery Requests
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Verify ownership clues, schedule safe pickups, and update handoff
            statuses.
          </p>
        </div>

        <div className="inline-flex self-start rounded-xl border border-slate-200 bg-white p-1">
          {(
            [
              { id: 'all', label: `All (${requests.length})` },
              {
                id: 'incoming',
                label: `Incoming (${
                  requests.filter((r) => r.direction === 'incoming').length
                })`,
              },
              {
                id: 'outgoing',
                label: `Outgoing (${
                  requests.filter((r) => r.direction === 'outgoing').length
                })`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#4285F4] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {visibleRequests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-base font-semibold text-slate-800">
            No recovery requests in this view
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Submit a verification request from the AI Match Centre to start a
            safe recovery.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleRequests.map((req) => {
            const lostItem = getItem(req.lostItemId);
            const foundItem = getItem(req.foundItemId);
            const displayItem = foundItem ?? lostItem;
            const pickupValue =
              pickupDrafts[req.id] ??
              req.meetupLocation ??
              'Campus Safety Desk — Main Lobby';

            return (
              <div
                key={req.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3.5">
                    {displayItem && (
                      <ItemImage
                        src={displayItem.imageUrl}
                        alt={displayItem.title}
                        className="h-14 w-16 shrink-0 rounded-xl border border-slate-200 object-cover"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            req.direction === 'incoming'
                              ? 'bg-[#FBBC05]/15 text-[#9A6700]'
                              : 'bg-[#4285F4]/10 text-[#1A73E8]'
                          }`}
                        >
                          {req.direction === 'incoming'
                            ? 'Incoming Claim'
                            : 'Outgoing Verification'}
                        </span>
                        <RecoveryStatusBadge status={req.status} />
                      </div>
                      <h3 className="mt-1.5 text-base font-semibold text-slate-900">
                        {displayItem?.title ?? 'Matched Item'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        With {req.counterpartyName} · Updated {req.updatedAt}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Private verification exchange */}
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <Lock className="h-3.5 w-3.5 text-[#4285F4]" />
                      Verification Prompt
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      {req.verificationPrompt}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#4285F4]/20 bg-[#F5F9FF] p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1A73E8]">
                      Submitted Ownership Clue
                    </p>
                    <p className="mt-1.5 text-xs font-medium leading-relaxed text-slate-800">
                      &ldquo;{req.submittedClueResponse}&rdquo;
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-600">{req.notes}</p>

                {req.meetupLocation && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <p className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
                      <MapPin className="h-3.5 w-3.5 text-[#34A853]" />
                      Pickup desk: {req.meetupLocation}
                    </p>
                    {(req.status === 'meetup_scheduled' ||
                      req.status === 'approved' ||
                      req.status === 'returned') &&
                      displayItem &&
                      buildGoogleMapsDirectionsUrl(
                        displayItem.latitude,
                        displayItem.longitude
                      ) && (
                        <a
                          href={
                            buildGoogleMapsDirectionsUrl(
                              displayItem.latitude,
                              displayItem.longitude
                            )!
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1A73E8] hover:bg-slate-50"
                        >
                          Open in Google Maps
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                  </div>
                )}

                {/* Interactive status transition controls */}
                {processingId === req.id ? (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <FourColorLoader
                      variant="inline"
                      message="Processing your recovery request..."
                    />
                  </div>
                ) : (
                  req.status !== 'returned' &&
                  req.status !== 'declined' && (
                    <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                      {req.direction === 'incoming' &&
                      (req.status === 'pending_verification' ||
                        req.status === 'under_review') ? (
                        <>
                          <div className="flex flex-1 items-center gap-2">
                            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                            <input
                              type="text"
                              aria-label="Pickup location"
                              value={pickupValue}
                              onChange={(e) =>
                                setPickupDrafts((prev) => ({
                                  ...prev,
                                  [req.id]: e.target.value,
                                }))
                              }
                              className="w-full max-w-xs rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:border-[#4285F4] focus:outline-none"
                            />
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {req.status === 'pending_verification' && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleTransition(req.id, 'under_review')
                                }
                                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                              >
                                Mark Under Review
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                handleTransition(
                                  req.id,
                                  'meetup_scheduled',
                                  pickupValue
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4285F4] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1A73E8] cursor-pointer"
                            >
                              <CalendarClock className="h-3.5 w-3.5" />
                              Approve &amp; Schedule Pickup
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleTransition(req.id, 'declined')
                              }
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#C5221F] hover:bg-red-50 cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Decline
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex w-full flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                            <ShieldCheck className="h-4 w-4 text-[#4285F4]" />
                            Update status once the item is handed over
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {req.status === 'under_review' && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleTransition(
                                    req.id,
                                    'approved',
                                    req.meetupLocation
                                  )
                                }
                                className="rounded-xl border border-[#4285F4]/30 bg-[#4285F4]/10 px-3.5 py-1.5 text-xs font-semibold text-[#1A73E8] hover:bg-[#4285F4]/15 cursor-pointer"
                              >
                                Simulate Reviewer Approval
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                handleTransition(
                                  req.id,
                                  'returned',
                                  req.meetupLocation
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#34A853] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2B8E45] cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Mark Safely Returned
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
