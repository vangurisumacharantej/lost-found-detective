import { useState, type FC } from 'react';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { CATEGORY_LABELS } from '../../data/mockData';
import {
  buildGoogleMapsDirectionsUrl,
  formatCoordinatesLabel,
  isValidCoordinates,
} from '../../services/locationService';
import type { ReportedItem } from '../../types/domain';
import { ItemImage } from '../common/ItemImage';
import { ModalShell } from '../common/MotionPrimitives';
import { ItemStatusBadge, ItemTypeBadge } from '../common/StatusPill';

interface ItemDetailModalProps {
  item: ReportedItem | null;
  isOwnedByUser: boolean;
  canViewExactLocation: boolean;
  matchCount: number;
  onClose: () => void;
  onMarkResolved: (itemId: string) => void;
  onInspectMatches: (itemId: string) => void;
}

export const ItemDetailModal: FC<ItemDetailModalProps> = ({
  item,
  isOwnedByUser,
  canViewExactLocation,
  matchCount,
  onClose,
  onMarkResolved,
  onInspectMatches,
}) => {
  const [previewPublicView, setPreviewPublicView] = useState(false);

  const showExactLocation = canViewExactLocation && !previewPublicView;
  const directionsUrl =
    item && showExactLocation
      ? buildGoogleMapsDirectionsUrl(item.latitude, item.longitude)
      : null;

  return (
    <ModalShell
      isOpen={Boolean(item)}
      onClose={onClose}
      titleId="item-detail-modal-title"
    >
      {item && (
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <ItemTypeBadge type={item.type} />
              <ItemStatusBadge status={item.status} />
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium capitalize text-slate-600">
                {item.scope} report
              </span>
              <span className="text-xs font-medium text-slate-500">
                {CATEGORY_LABELS[item.category]}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              aria-label="Close item details"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <h2
            id="item-detail-modal-title"
            className="mt-3 text-xl font-bold text-slate-900"
          >
            {item.title}
          </h2>

          <div className="mt-4 aspect-[4/3] max-h-64 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            <ItemImage
              src={item.imageUrl}
              alt={item.title}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-3">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                {showExactLocation ? 'Location (Authorized)' : 'Approximate Area'}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-800">
                <MapPin className="h-4 w-4 shrink-0 text-[#4285F4]" />
                <span>
                  {showExactLocation
                    ? item.locationName
                    : item.approximateLocation}
                </span>
              </p>
              {showExactLocation &&
              isValidCoordinates(item.latitude, item.longitude) &&
              item.longitude !== undefined ? (
                <p className="mt-1 flex items-center gap-1 text-[11px] font-mono text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#34A853]" />
                  {formatCoordinatesLabel(item.latitude, item.longitude)}
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-slate-500">
                  Exact coordinates hidden from public view
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-3">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Reported Date
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-800">
                <Calendar className="h-4 w-4 text-[#4285F4]" />
                {item.date} ({item.createdAt})
              </p>
            </div>
          </div>

          <div className="mt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Public Description
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              {item.description}
            </p>
          </div>

          {/* Private Ownership Clue protection */}
          <div className="mt-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#4285F4]" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Private Ownership Verification Clue
                </h3>
              </div>

              {isOwnedByUser && (
                <button
                  type="button"
                  onClick={() => setPreviewPublicView((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  {previewPublicView ? (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      Show owner view
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      Preview public view
                    </>
                  )}
                </button>
              )}
            </div>

            {isOwnedByUser && !previewPublicView ? (
              <p className="mt-2 text-sm text-slate-700">
                {item.privateClue
                  ? item.privateClue
                  : 'No private clue added for this report.'}
              </p>
            ) : (
              <p className="mt-2 text-xs text-slate-500">
                Hidden from public listings and match previews. Claimants must
                answer a verification prompt before exact coordinates or recovery
                details are shared.
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              {isOwnedByUser && item.status !== 'resolved' && (
                <button
                  type="button"
                  onClick={() => {
                    onMarkResolved(item.id);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#34A853]/30 bg-[#34A853]/10 px-4 py-2 text-xs font-semibold text-[#1E7E34] hover:bg-[#34A853]/15 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Mark as Returned
                </button>
              )}

              {directionsUrl && (
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5 text-[#4285F4]" />
                </a>
              )}
            </div>

            <div className="flex items-center gap-2">
              {matchCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onInspectMatches(item.id);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4285F4] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A73E8] cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Inspect {matchCount} Candidate{matchCount === 1 ? '' : 's'}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </ModalShell>
  );
};
