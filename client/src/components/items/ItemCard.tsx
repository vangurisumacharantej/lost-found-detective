import type { FC } from 'react';
import { motion } from 'motion/react';
import { Calendar, Eye, Lock, MapPin, Sparkles } from 'lucide-react';
import { CATEGORY_LABELS } from '../../data/mockData';
import type { ReportedItem } from '../../types/domain';
import { ItemImage } from '../common/ItemImage';
import { ItemStatusBadge, ItemTypeBadge } from '../common/StatusPill';

interface ItemCardProps {
  item: ReportedItem;
  matchCount: number;
  isOwnedByUser: boolean;
  onSelectItem: (item: ReportedItem) => void;
  onInspectMatches: (itemId: string) => void;
}

export const ItemCard: FC<ItemCardProps> = ({
  item,
  matchCount,
  isOwnedByUser,
  onSelectItem,
  onInspectMatches,
}) => {
  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-shadow hover:shadow-md"
    >
      <div className="aspect-[4/3] overflow-hidden border-b border-slate-100 bg-slate-100">
        <ItemImage
          src={item.imageUrl}
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            <ItemTypeBadge type={item.type} />
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-600">
              {item.scope}
            </span>
          </div>
          <ItemStatusBadge status={item.status} />
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">
            {CATEGORY_LABELS[item.category]}
          </span>
          {matchCount > 0 && item.status !== 'resolved' && (
            <button
              type="button"
              onClick={() => onInspectMatches(item.id)}
              className="inline-flex items-center gap-1 rounded-full bg-[#4285F4]/10 px-2 py-0.5 text-[11px] font-semibold text-[#1A73E8] hover:bg-[#4285F4]/15 cursor-pointer"
            >
              <Sparkles className="h-3 w-3" />
              {matchCount} {matchCount === 1 ? 'candidate' : 'candidates'}
            </button>
          )}
        </div>

        <h3 className="mt-1.5 text-base font-semibold text-slate-900 line-clamp-1">
          {item.title}
        </h3>

        <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-2">
          {item.description}
        </p>

        <div className="mt-3 space-y-1 text-xs text-slate-500">
          <p className="flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">
              {isOwnedByUser ? item.locationName : item.approximateLocation}
            </span>
          </p>
          <p className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>{item.date}</span>
            {isOwnedByUser && item.privateClue && (
              <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-[#4285F4]">
                <Lock className="h-3 w-3" />
                Private clue saved
              </span>
            )}
          </p>
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => onSelectItem(item)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            Details
          </button>
          {matchCount > 0 && (
            <button
              type="button"
              onClick={() => onInspectMatches(item.id)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#4285F4]/10 px-3 py-2 text-xs font-semibold text-[#1A73E8] hover:bg-[#4285F4]/15 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Matches
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
};
