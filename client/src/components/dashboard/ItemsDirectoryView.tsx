import { useMemo, useState, type FC } from 'react';
import { PlusCircle, Search, SlidersHorizontal } from 'lucide-react';
import { CATEGORY_LABELS } from '../../data/mockData';
import type {
  ItemCategory,
  ItemReportType,
  ItemStatus,
  MatchCandidate,
  ReportedItem,
} from '../../types/domain';
import { StaggerCard } from '../common/MotionPrimitives';
import { ItemCard } from '../items/ItemCard';

interface ItemsDirectoryViewProps {
  reportType: ItemReportType;
  items: ReportedItem[];
  matches: MatchCandidate[];
  currentUserId: string;
  onSelectItem: (item: ReportedItem) => void;
  onInspectMatches: (itemId: string) => void;
  onCreateNew: (type: ItemReportType) => void;
}

const CATEGORY_OPTIONS: Array<{ value: ItemCategory | 'all'; label: string }> = [
  { value: 'all', label: 'All Categories' },
  { value: 'electronics', label: CATEGORY_LABELS.electronics },
  { value: 'bags', label: CATEGORY_LABELS.bags },
  { value: 'accessories', label: CATEGORY_LABELS.accessories },
  { value: 'documents', label: CATEGORY_LABELS.documents },
  { value: 'clothing', label: CATEGORY_LABELS.clothing },
  { value: 'miscellaneous', label: CATEGORY_LABELS.miscellaneous },
];

export const ItemsDirectoryView: FC<ItemsDirectoryViewProps> = ({
  reportType,
  items,
  matches,
  currentUserId,
  onSelectItem,
  onInspectMatches,
  onCreateNew,
}) => {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ItemStatus | 'all'>('all');

  const isLost = reportType === 'lost';

  const ownedItems = useMemo(
    () =>
      items.filter(
        (item) => item.ownerId === currentUserId && item.type === reportType
      ),
    [items, currentUserId, reportType]
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ownedItems.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });
  }, [ownedItems, query, categoryFilter, statusFilter]);

  const getMatchCount = (itemId: string) =>
    matches.filter(
      (m) =>
        (m.sourceItemId === itemId || m.candidateItemId === itemId) &&
        m.status !== 'dismissed'
    ).length;

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {isLost ? 'My Lost Items' : 'My Found Items'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {isLost
              ? 'Track items you reported missing and review candidate matches.'
              : 'Manage items you found and review incoming ownership claims.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onCreateNew(reportType)}
          className={`inline-flex items-center gap-2 self-start rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-2xs transition-colors cursor-pointer ${
            isLost
              ? 'bg-[#4285F4] hover:bg-[#1A73E8]'
              : 'bg-[#34A853] hover:bg-[#2B8E45]'
          }`}
        >
          <PlusCircle className="h-4 w-4" />
          {isLost ? 'Report Lost Item' : 'Report Found Item'}
        </button>
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${isLost ? 'lost' : 'found'} items by name, description, or location...`}
              className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4285F4] focus:outline-none focus:ring-2 focus:ring-[#4285F4]/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ItemStatus | 'all')}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#4285F4] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Listing</option>
              <option value="matching">Candidates Found</option>
              <option value="claim_pending">Verification Pending</option>
              <option value="resolved">Returned</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {CATEGORY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setCategoryFilter(opt.value)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                categoryFilter === opt.value
                  ? 'bg-[#4285F4] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-base font-semibold text-slate-800">
            No {isLost ? 'lost' : 'found'} reports match your filters
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search filter or create a new report.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            {(query || categoryFilter !== 'all' || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategoryFilter('all');
                  setStatusFilter('all');
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Clear filters
              </button>
            )}
            <button
              type="button"
              onClick={() => onCreateNew(reportType)}
              className="rounded-xl bg-[#4285F4] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A73E8] cursor-pointer"
            >
              Report {isLost ? 'Lost' : 'Found'} Item
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item, idx) => (
            <StaggerCard key={item.id} index={idx}>
              <ItemCard
                item={item}
                matchCount={getMatchCount(item.id)}
                isOwnedByUser
                onSelectItem={onSelectItem}
                onInspectMatches={onInspectMatches}
              />
            </StaggerCard>
          ))}
        </div>
      )}
    </div>
  );
};
