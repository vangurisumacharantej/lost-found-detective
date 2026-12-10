import type { FC } from 'react';
import { motion } from 'motion/react';
import { Compass, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { ITEM_MEDIA } from '../../utils/itemMedia';
import { ItemImage } from '../common/ItemImage';
import { TRANSITION_EASE } from '../common/motionConstants';

interface HeroVisualCompositionProps {
  onOpenMatchCentre: () => void;
  onOpenExploreMap: () => void;
}

export const HeroVisualComposition: FC<HeroVisualCompositionProps> = ({
  onOpenMatchCentre,
  onOpenExploreMap,
}) => {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="relative rounded-3xl border border-white/80 bg-white/75 p-4 sm:p-5 shadow-[0_24px_70px_-24px_rgba(66,133,244,0.28)] backdrop-blur-md">
        {/* Campus & Community Photographic Anchor */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100">
          <ItemImage
            src={ITEM_MEDIA.campus}
            alt="Sunny university campus lawn and academic building"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-slate-900/10 to-transparent" />

          {/* Subtle map-discovery overlay pill on campus photo */}
          <div className="absolute left-3.5 right-3.5 bottom-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="rounded-xl bg-white/95 px-3 py-2 shadow-sm backdrop-blur-sm">
              <p className="text-[11px] font-semibold text-slate-500">
                Campus &amp; Transit Discovery
              </p>
              <div className="mt-0.5 flex items-center gap-3 text-xs font-semibold text-slate-900">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#EA4335]" />
                  Lost Pins
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#34A853]" />
                  Found Pins
                </span>
                <span className="inline-flex items-center gap-1 text-[#1A73E8]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Area Privacy
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenExploreMap}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4285F4] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1A73E8] cursor-pointer"
            >
              <Compass className="h-3.5 w-3.5" />
              Explore Map
            </button>
          </div>
        </div>

        {/* Side-by-side realistic item match cards */}
        <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, delay: 0.08, ease: TRANSITION_EASE }}
            className="flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-2xs"
          >
            <ItemImage
              src={ITEM_MEDIA.earbudsLost}
              alt="White wireless earbuds case with blue lanyard on wooden desk"
              className="h-16 w-20 shrink-0 rounded-xl border border-slate-100 object-cover"
            />
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#C5221F]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#EA4335]" />
                Lost
              </span>
              <p className="truncate text-xs font-semibold text-slate-900">
                Wireless Earbuds Case
              </p>
              <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-500">
                <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                Union Station area
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, delay: 0.14, ease: TRANSITION_EASE }}
            className="flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-2xs"
          >
            <ItemImage
              src={ITEM_MEDIA.earbudsFound}
              alt="Found earbuds case with blue strap at transit counter"
              className="h-16 w-20 shrink-0 rounded-xl border border-slate-100 object-cover"
            />
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#1E7E34]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#34A853]" />
                Found
              </span>
              <p className="truncate text-xs font-semibold text-slate-900">
                Audio Case w/ Blue Strap
              </p>
              <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-500">
                <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                Transit Desk
              </p>
            </div>
          </motion.div>
        </div>

        {/* Calm candidate ranking summary + item thumbnails */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.2, ease: TRANSITION_EASE }}
          className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#4285F4]/20 bg-white/95 px-4 py-3 shadow-2xs"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#4285F4]/15 to-[#8B7FF5]/20 text-[#1A73E8]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-slate-900">
                94% Candidate Ranking
              </p>
              <p className="text-[11px] text-slate-500">
                Private verification clue required
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center -space-x-2">
              <ItemImage
                src={ITEM_MEDIA.backpack}
                alt="Backpack"
                className="h-7 w-7 rounded-full border-2 border-white object-cover"
              />
              <ItemImage
                src={ITEM_MEDIA.glassesReading}
                alt="Reading glasses"
                className="h-7 w-7 rounded-full border-2 border-white object-cover"
              />
              <ItemImage
                src={ITEM_MEDIA.keys}
                alt="Keys"
                className="h-7 w-7 rounded-full border-2 border-white object-cover"
              />
              <ItemImage
                src={ITEM_MEDIA.wallet}
                alt="Wallet"
                className="h-7 w-7 rounded-full border-2 border-white object-cover"
              />
            </div>

            <button
              type="button"
              onClick={onOpenMatchCentre}
              className="rounded-xl bg-[#4285F4]/10 px-3 py-1.5 text-xs font-semibold text-[#1A73E8] transition-colors hover:bg-[#4285F4]/15 cursor-pointer"
            >
              Inspect Match
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
