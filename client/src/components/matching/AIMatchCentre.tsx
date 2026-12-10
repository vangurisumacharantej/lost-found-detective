import { useMemo, useState, type FC } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Bookmark,
  Calendar,
  Check,
  CheckCircle2,
  Info,
  Lock,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { CATEGORY_LABELS } from '../../data/mockData';
import type { MatchCandidate, ReportedItem } from '../../types/domain';
import { FourColorLoader } from '../common/FourColorLoader';
import { ItemImage } from '../common/ItemImage';
import { ModalShell } from '../common/MotionPrimitives';
import { TRANSITION_EASE } from '../common/motionConstants';
import {
  ConfidenceTierBadge,
  ItemTypeBadge,
  StatusPill,
} from '../common/StatusPill';

interface AIMatchCentreProps {
  items: ReportedItem[];
  matches: MatchCandidate[];
  currentUserId: string;
  focusItemId: string | null;
  focusMatchId: string | null;
  onSelectFocusItem: (itemId: string) => void;
  onSelectFocusMatch: (matchId: string) => void;
  onToggleSaveMatch: (matchId: string) => void;
  onDismissMatch: (matchId: string) => void;
  onSubmitClaim: (
    matchId: string,
    clueResponse: string,
    notes: string
  ) => void;
}

export const AIMatchCentre: FC<AIMatchCentreProps> = ({
  items,
  matches,
  currentUserId,
  focusItemId,
  focusMatchId,
  onSelectFocusItem,
  onSelectFocusMatch,
  onToggleSaveMatch,
  onDismissMatch,
  onSubmitClaim,
}) => {
  const myItems = useMemo(
    () => items.filter((item) => item.ownerId === currentUserId),
    [items, currentUserId]
  );

  const visibleMatches = useMemo(
    () => matches.filter((m) => m.status !== 'dismissed'),
    [matches]
  );

  const [isScanning, setIsScanning] = useState(false);
  const [claimModalMatch, setClaimModalMatch] = useState<MatchCandidate | null>(
    null
  );
  const [clueAnswer, setClueAnswer] = useState('');
  const [claimNotes, setClaimNotes] = useState('');
  const [claimError, setClaimError] = useState('');

  const resolvedItemId = useMemo(() => {
    if (focusMatchId) {
      const m = visibleMatches.find((item) => item.id === focusMatchId);
      if (m) return m.sourceItemId;
    }
    if (focusItemId && myItems.some((i) => i.id === focusItemId)) {
      return focusItemId;
    }
    return myItems[0]?.id ?? '';
  }, [focusItemId, focusMatchId, myItems, visibleMatches]);

  const activeSourceItem =
    myItems.find((i) => i.id === resolvedItemId) ?? myItems[0];

  const candidatesForSource = useMemo(() => {
    if (!activeSourceItem) return [];
    return visibleMatches
      .filter((m) => m.sourceItemId === activeSourceItem.id)
      .sort((a, b) => b.score - a.score);
  }, [visibleMatches, activeSourceItem]);

  const activeMatch =
    candidatesForSource.find((m) => m.id === focusMatchId) ??
    candidatesForSource[0] ??
    null;

  const activeCandidateItem = activeMatch
    ? items.find((i) => i.id === activeMatch.candidateItemId) ?? null
    : null;

  const triggerScan = () => {
    setIsScanning(true);
    window.setTimeout(() => {
      setIsScanning(false);
    }, 950);
  };

  const handleOpenClaimModal = (match: MatchCandidate) => {
    setClaimModalMatch(match);
    setClueAnswer('');
    setClaimNotes('');
    setClaimError('');
  };

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimModalMatch) return;
    if (clueAnswer.trim().length < 4) {
      setClaimError(
        'Provide a specific verification detail (at least 4 characters) so the holder can confirm ownership.'
      );
      return;
    }
    onSubmitClaim(claimModalMatch.id, clueAnswer.trim(), claimNotes.trim());
    setClaimModalMatch(null);
  };

  const scoreRingStroke = (score: number) => {
    if (score >= 85) return '#4285F4';
    if (score >= 70) return '#FBBC05';
    return '#94A3B8';
  };

  return (
    <div className="space-y-6">
      {/* Header + Scan CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#4285F4]/10 px-3 py-1 text-xs font-semibold text-[#1A73E8]">
            <Sparkles className="h-3.5 w-3.5" />
            AI Match Centre
          </div>
          <h2 className="mt-2 text-xl font-bold text-slate-900">
            Visual &amp; Contextual Candidate Comparison
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Inspect why two items are ranked together, compare details side by
            side, and verify ownership privately.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          onClick={triggerScan}
          disabled={isScanning || !activeSourceItem}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-[#4285F4] px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#1A73E8] disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw
            className={`h-4 w-4 ${isScanning ? 'animate-spin' : ''}`}
          />
          {isScanning ? 'Scanning candidates...' : 'Re-scan Candidates'}
        </motion.button>
      </div>

      {/* Explicit disclaimer banner: Candidate ranking != proof of ownership */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#4285F4]/25 bg-gradient-to-r from-[#F5F9FF] to-[#F6F4FF] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#1A73E8]" />
          <div className="text-xs leading-relaxed text-slate-700">
            <span className="font-semibold text-slate-900">
              Match scores rank candidates—they are not proof of ownership.
            </span>{' '}
            Private verification clues remain hidden from public listings and
            candidate cards until a formal recovery request is reviewed.
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600">
          <Lock className="h-3 w-3 text-[#4285F4]" />
          Clues protected
        </span>
      </div>

      {/* Item switcher bar */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Select one of your reported items
        </p>
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {myItems.map((item) => {
            const count = visibleMatches.filter(
              (m) => m.sourceItemId === item.id
            ).length;
            const isSelected = activeSourceItem?.id === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectFocusItem(item.id)}
                className={`flex shrink-0 items-center gap-3 rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#4285F4] bg-[#4285F4]/6 ring-1 ring-[#4285F4]/25'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <ItemImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-10 w-12 shrink-0 rounded-lg border border-slate-200 object-cover"
                />
                <div className="max-w-[180px]">
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {item.type === 'lost' ? 'Lost' : 'Found'} · {count}{' '}
                    {count === 1 ? 'candidate' : 'candidates'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Comparison Workspace */}
      <AnimatePresence mode="wait">
        {isScanning ? (
          <motion.div
            key="scanning"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <FourColorLoader
              variant="section"
              message="Finding potential matches..."
              subtext="Comparing visual traits, category, date compatibility, and approximate area proximity."
            />
          </motion.div>
        ) : candidatesForSource.length === 0 || !activeSourceItem ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center"
          >
            <p className="text-base font-semibold text-slate-900">
              No candidate matches yet for this report
            </p>
            <p className="mt-1 text-sm text-slate-500">
              As new community reports arrive, matching candidates will be
              ranked here automatically.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key={`results-${activeSourceItem.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: TRANSITION_EASE }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            {/* Candidate list rail */}
            <div className="lg:col-span-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">
                  Ranked Candidates ({candidatesForSource.length})
                </h3>
                <span className="text-[11px] text-slate-400">
                  Sorted by score
                </span>
              </div>

              {candidatesForSource.map((match) => {
                const candidate = items.find(
                  (i) => i.id === match.candidateItemId
                );
                if (!candidate) return null;
                const isSelected = activeMatch?.id === match.id;

                return (
                  <button
                    key={match.id}
                    type="button"
                    onClick={() => onSelectFocusMatch(match.id)}
                    className={`w-full rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#4285F4] bg-white shadow-sm ring-1 ring-[#4285F4]/25'
                        : 'border-slate-200/90 bg-white/80 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <ItemImage
                        src={candidate.imageUrl}
                        alt={candidate.title}
                        className="h-14 w-16 shrink-0 rounded-xl border border-slate-200 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#1A73E8]">
                            {match.score}% candidate
                          </span>
                          {match.status === 'saved' && (
                            <Bookmark className="h-3.5 w-3.5 fill-[#4285F4] text-[#4285F4]" />
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">
                          {candidate.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {candidate.approximateLocation}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <ConfidenceTierBadge tier={match.tier} />
                      {match.status === 'claim_requested' ? (
                        <span className="text-[11px] font-medium text-[#9A6700]">
                          Verification Sent
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          Unverified
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Side-by-side comparison panel */}
            {activeMatch && activeCandidateItem && (
              <div className="lg:col-span-8 space-y-5">
                <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
                  {/* Top status & score header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                    <div className="flex items-center gap-4">
                      {/* Score ring */}
                      <div className="relative flex h-14 w-14 items-center justify-center">
                        <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
                          <circle
                            cx="28"
                            cy="28"
                            r="23"
                            fill="none"
                            stroke="#E2E8F0"
                            strokeWidth="5"
                          />
                          <circle
                            cx="28"
                            cy="28"
                            r="23"
                            fill="none"
                            stroke={scoreRingStroke(activeMatch.score)}
                            strokeWidth="5"
                            strokeLinecap="round"
                            strokeDasharray={`${(activeMatch.score / 100) * 144.5} 144.5`}
                          />
                        </svg>
                        <span className="absolute text-sm font-bold text-slate-900">
                          {activeMatch.score}%
                        </span>
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <ConfidenceTierBadge tier={activeMatch.tier} />
                          <StatusPill
                            label={
                              activeMatch.ownershipVerified
                                ? 'Ownership Verified'
                                : 'Unverified Candidate'
                            }
                            tone={
                              activeMatch.ownershipVerified
                                ? 'green'
                                : 'neutral'
                            }
                            dot
                          />
                        </div>
                        <p className="mt-1.5 text-xs text-slate-600">
                          {activeMatch.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleSaveMatch(activeMatch.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          activeMatch.status === 'saved'
                            ? 'border-[#4285F4]/40 bg-[#4285F4]/10 text-[#1A73E8]'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        {activeMatch.status === 'saved' ? 'Saved' : 'Save'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onDismissMatch(activeMatch.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5 text-slate-400" />
                        Not a match
                      </button>
                    </div>
                  </div>

                  {/* Visual side-by-side comparison */}
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Your item */}
                    <div className="rounded-2xl border border-slate-200/80 bg-[#FAFBFD] p-4">
                      <div className="mb-2.5 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">
                          YOUR REPORT
                        </span>
                        <ItemTypeBadge type={activeSourceItem.type} />
                      </div>
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <ItemImage
                          src={activeSourceItem.imageUrl}
                          alt={activeSourceItem.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <h4 className="mt-3 text-sm font-semibold text-slate-900">
                        {activeSourceItem.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {activeSourceItem.description}
                      </p>
                      <div className="mt-3 space-y-1 text-xs text-slate-500">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {activeSourceItem.locationName}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {activeSourceItem.date}
                        </p>
                      </div>
                    </div>

                    {/* Candidate item */}
                    <div className="rounded-2xl border border-[#4285F4]/25 bg-[#F8FAFF] p-4">
                      <div className="mb-2.5 flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#1A73E8]">
                          CANDIDATE REPORT
                        </span>
                        <ItemTypeBadge type={activeCandidateItem.type} />
                      </div>
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <ItemImage
                          src={activeCandidateItem.imageUrl}
                          alt={activeCandidateItem.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <h4 className="mt-3 text-sm font-semibold text-slate-900">
                        {activeCandidateItem.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {activeCandidateItem.description}
                      </p>
                      <div className="mt-3 space-y-1 text-xs text-slate-500">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {activeCandidateItem.approximateLocation}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {activeCandidateItem.date} ·{' '}
                          {CATEGORY_LABELS[activeCandidateItem.category]}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1.5 text-[11px] text-slate-600 border border-slate-200/80">
                        <Lock className="h-3 w-3 shrink-0 text-[#4285F4]" />
                        Private verification clue hidden
                      </div>
                    </div>
                  </div>

                  {/* Explanation of why the items may match */}
                  <div className="mt-6">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Why these two items may match
                    </h4>
                    <div className="mt-3 space-y-2.5">
                      {activeMatch.attributes.map((attr) => (
                        <div
                          key={attr.label}
                          className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#FAFBFD] px-3.5 py-2.5"
                        >
                          <div className="flex items-start gap-2.5">
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                                attr.matched
                                  ? 'bg-[#34A853]/15 text-[#1E7E34]'
                                  : 'bg-[#FBBC05]/20 text-[#9A6700]'
                              }`}
                            >
                              {attr.matched ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : (
                                <AlertCircle className="h-3.5 w-3.5" />
                              )}
                            </span>
                            <div>
                              <p className="text-xs font-semibold text-slate-900">
                                {attr.label}
                              </p>
                              <p className="text-xs text-slate-600">
                                {attr.detail}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium capitalize text-slate-500">
                            {attr.weight}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action footer */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <ShieldCheck className="h-4 w-4 text-[#34A853]" />
                      Reported by {activeCandidateItem.reporterName} (contact
                      masked until verified)
                    </div>

                    {activeMatch.status === 'claim_requested' ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#34A853]/10 px-4 py-2 text-xs font-semibold text-[#1E7E34]">
                        <CheckCircle2 className="h-4 w-4" />
                        Verification Request Submitted
                      </span>
                    ) : (
                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => handleOpenClaimModal(activeMatch)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#4285F4] px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#1A73E8] cursor-pointer"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Verify Ownership &amp; Request Recovery
                      </motion.button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ownership Verification Modal */}
      <ModalShell
        isOpen={Boolean(claimModalMatch)}
        onClose={() => setClaimModalMatch(null)}
        titleId="verify-ownership-title"
        maxWidthClass="max-w-lg"
      >
        {claimModalMatch && (
          <form onSubmit={handleClaimSubmit} className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4285F4]">
                  Ownership Verification
                </p>
                <h3
                  id="verify-ownership-title"
                  className="mt-1 text-lg font-bold text-slate-900"
                >
                  Confirm a private detail
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setClaimModalMatch(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Because a {claimModalMatch.score}% candidate score does not prove
              ownership, share a hidden detail (engraving, contents, serial
              digits, or unique wear) so the holder can verify safely.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="clue-answer"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Your private verification clue{' '}
                  <span className="text-[#EA4335]">*</span>
                </label>
                <textarea
                  id="clue-answer"
                  rows={3}
                  value={clueAnswer}
                  onChange={(e) => {
                    setClueAnswer(e.target.value);
                    if (claimError) setClaimError('');
                  }}
                  placeholder='e.g., Engraved initials "M.L." inside the upper lid...'
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4285F4] focus:outline-none focus:ring-2 focus:ring-[#4285F4]/20"
                />
                {claimError && (
                  <p className="mt-1.5 text-xs text-[#C5221F]">{claimError}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="claim-notes"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Preferred pickup window (optional)
                </label>
                <input
                  id="claim-notes"
                  type="text"
                  value={claimNotes}
                  onChange={(e) => setClaimNotes(e.target.value)}
                  placeholder="e.g., Weekdays after 4 PM at Transit Desk"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4285F4] focus:outline-none focus:ring-2 focus:ring-[#4285F4]/20"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setClaimModalMatch(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#4285F4] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1A73E8] cursor-pointer"
              >
                Submit Verification Request
              </button>
            </div>
          </form>
        )}
      </ModalShell>
    </div>
  );
};
