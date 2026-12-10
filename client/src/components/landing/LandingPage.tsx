import type { FC } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Compass,
  EyeOff,
  FileSearch,
  MapPin,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type { AppView, DashboardTab } from '../../types/domain';
import { ITEM_MEDIA } from '../../utils/itemMedia';
import { BrandLogo } from '../common/BrandLogo';
import { ItemImage } from '../common/ItemImage';
import { TRANSITION_EASE } from '../common/motionConstants';
import { HeroVisualComposition } from './HeroVisualComposition';

interface LandingPageProps {
  onNavigateView: (view: AppView, tab?: DashboardTab) => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Report with a photo & map pin',
    description:
      'Add a photo, category, and area pin for campus or public recovery. Optionally save a private ownership clue hidden from public listings.',
    icon: Camera,
    accentClass: 'bg-[#4285F4]/12 text-[#1A73E8]',
  },
  {
    step: '02',
    title: 'Explore nearby & review matches',
    description:
      'Browse nearby red (lost) and green (found) pins on the interactive map or inspect side-by-side AI-ranked candidates.',
    icon: Sparkles,
    accentClass: 'bg-[#FBBC05]/18 text-[#9A6700]',
  },
  {
    step: '03',
    title: 'Verify privately & bring it home',
    description:
      'Confirm ownership through structured verification prompts before revealing exact pickup coordinates or desk instructions.',
    icon: UserCheck,
    accentClass: 'bg-[#34A853]/12 text-[#1E7E34]',
  },
];

const NEARBY_ZONES = [
  {
    name: 'University Science & Library District',
    scope: 'Campus',
    summary: 'Backpacks, reading glasses, textbooks, and tracker-tagged keys.',
    activeCount: '8 active pins',
    image: ITEM_MEDIA.backpack,
  },
  {
    name: 'Union Station & East Transit Plaza',
    scope: 'Public',
    summary: 'Wireless earbuds, leather cardholders, and commuter essentials.',
    activeCount: '4 active pins',
    image: ITEM_MEDIA.wallet,
  },
  {
    name: 'Westfield Track & Recreation Zone',
    scope: 'Campus',
    summary: 'Smartwatches, insulated water bottles, and athletic gear.',
    activeCount: '3 active pins',
    image: ITEM_MEDIA.watch,
  },
];

const TRUST_PILLARS = [
  {
    title: 'Private ownership clues stay hidden',
    description:
      'Serial numbers, engravings, or contents inside a bag are stored as verification prompts—never displayed in public search cards.',
    icon: EyeOff,
    color: 'text-[#4285F4] bg-[#4285F4]/10',
  },
  {
    title: 'Approximate map areas by default',
    description:
      'Public map viewers only see generalized zones (~150m+ area), protecting home addresses and exact spots until a claim is approved.',
    icon: MapPin,
    color: 'text-[#EA4335] bg-[#EA4335]/10',
  },
  {
    title: 'Match scores are rankings, not proof',
    description:
      'We clearly separate automated similarity scores from verified ownership. A 90%+ candidate always requires human clue verification.',
    icon: ShieldCheck,
    color: 'text-[#34A853] bg-[#34A853]/10',
  },
  {
    title: 'Zero unsolicited contact exposure',
    description:
      'Phone numbers and personal emails stay masked until a recovery claim is reviewed and approved for a safe handoff.',
    icon: CheckCircle2,
    color: 'text-[#FBBC05] bg-[#FBBC05]/18',
  },
];

const COMMUNITY_RECOVERIES = [
  {
    title: 'Teal Insulated Bottle Returned',
    zone: 'Westfield Track Desk',
    detail: 'Verified via underside mountain sticker and returned within 24 hours.',
    image: ITEM_MEDIA.bottle,
    status: 'Safely Returned',
  },
  {
    title: 'Hardcover Reference Books Held',
    zone: 'Humanities Library',
    detail: 'Cataloged with photograph so students can locate missing coursework.',
    image: ITEM_MEDIA.books,
    status: 'Campus Desk',
  },
  {
    title: 'Two-Tone Leather Handbag',
    zone: 'Arts Pavilion Area',
    detail: 'Protected by hidden inner keyring prompt before pickup details unlock.',
    image: ITEM_MEDIA.handbag,
    status: 'Awaiting Verification',
  },
];

export const LandingPage: FC<LandingPageProps> = ({ onNavigateView }) => {
  return (
    <div className="flex flex-col">
      {/* Hero section with visible blended Google-inspired gradients */}
      <section className="bg-hero-blended border-b border-white/70">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: TRANSITION_EASE }}
              className="lg:col-span-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs backdrop-blur-sm">
                <span className="flex items-center gap-1" aria-hidden="true">
                  <span className="h-2 w-2 rounded-full bg-[#4285F4]" />
                  <span className="h-2 w-2 rounded-full bg-[#EA4335]" />
                  <span className="h-2 w-2 rounded-full bg-[#FBBC05]" />
                  <span className="h-2 w-2 rounded-full bg-[#34A853]" />
                </span>
                Map-First Campus &amp; Community Recovery
              </div>

              <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
                Lost something?{' '}
                <span className="bg-gradient-to-r from-[#1A73E8] via-[#4285F4] to-[#7B6FE6] bg-clip-text text-transparent">
                  Let&apos;s bring it home.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-700 sm:text-lg">
                Discover lost and found belongings around your campus and
                community through real photographs, intelligent matching and
                location-based discovery.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => onNavigateView('report-lost')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#4285F4] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1A73E8] cursor-pointer"
                >
                  Report Lost Item
                  <ArrowRight className="h-4 w-4" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => onNavigateView('report-found')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/90 bg-white/90 px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-white cursor-pointer"
                >
                  <span className="h-2 w-2 rounded-full bg-[#34A853]" />
                  Report Found Item
                </motion.button>

                <button
                  type="button"
                  onClick={() => onNavigateView('explore-map', 'explore-map')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/75 px-4 py-3.5 text-sm font-semibold text-[#1A73E8] border border-[#4285F4]/20 hover:bg-white cursor-pointer"
                >
                  <Compass className="h-4 w-4" />
                  Explore Map
                </button>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-900/10 pt-6 max-w-lg">
                <div>
                  <p className="text-xl font-bold text-slate-900">Map-First</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Nearby lost &amp; found pins
                  </p>
                </div>
                <div>
                  <p className="text-xl font-bold text-slate-900">Real Photos</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Side-by-side comparison
                  </p>
                </div>
                <div>
                  <p className="text-xl font-bold text-slate-900">Protected</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Private clue verification
                  </p>
                </div>
              </div>
            </motion.div>

            <div className="lg:col-span-6">
              <HeroVisualComposition
                onOpenMatchCentre={() => onNavigateView('dashboard', 'matches')}
                onOpenExploreMap={() =>
                  onNavigateView('explore-map', 'explore-map')
                }
              />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-white/90 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4285F4]">
              How It Works
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              From missing item to safe return in three calm steps
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Designed so finders can pin an item in under a minute and owners
              can spot high-likelihood matches by photo and neighborhood.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{
                    duration: 0.32,
                    delay: idx * 0.08,
                    ease: TRANSITION_EASE,
                  }}
                  className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs transition-shadow hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${item.accentClass}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-semibold tracking-wider text-slate-400">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Explore Nearby section */}
      <section
        id="explore-nearby"
        className="border-y border-white/70 bg-app-gradient py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1A73E8]">
                Explore Nearby
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Interactive location discovery across campus &amp; public hubs
              </h2>
              <p className="mt-2 text-base text-slate-700">
                Filter lost and found pins by campus or public scope, search by
                landmark, and inspect approximate areas without continuous device
                tracking.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigateView('explore-map', 'explore-map')}
              className="inline-flex items-center gap-2 self-start rounded-xl bg-[#4285F4] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#1A73E8] cursor-pointer"
            >
              <Compass className="h-4 w-4" />
              Open Interactive Map
            </button>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-3">
            {NEARBY_ZONES.map((zone) => (
              <div
                key={zone.name}
                className="overflow-hidden rounded-2xl border border-white/80 bg-white/92 shadow-xs backdrop-blur-sm"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-slate-100">
                  <ItemImage
                    src={zone.image}
                    alt={zone.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#4285F4]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#1A73E8]">
                      {zone.scope}
                    </span>
                    <span className="text-xs font-medium text-[#1E7E34]">
                      {zone.activeCount}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-base font-semibold text-slate-900">
                    {zone.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {zone.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI-Powered Matching Explanation */}
      <section id="ai-matching" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4285F4]">
                AI Match Centre
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Transparent candidate ranking—never a black box
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                When an item is reported, our matching workflow compares visible
                traits—form factor, color tone, accessories, location proximity,
                and timeline—and explains clearly{' '}
                <span className="font-medium text-slate-800">why</span> two
                reports may belong together.
              </p>

              <div className="mt-6 space-y-3.5">
                <div className="flex items-start gap-3 rounded-xl border border-slate-200/90 bg-[#F8FAFC] p-4">
                  <SearchCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#4285F4]" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Multi-signal attribute breakdown
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      Every candidate shows matched vs. unmatched visual and
                      contextual details side-by-side so you can judge at a glance.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-slate-200/90 bg-[#F8FAFC] p-4">
                  <FileSearch className="mt-0.5 h-5 w-5 shrink-0 text-[#FBBC05]" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Candidate score ≠ proof of ownership
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      High similarity simply prioritizes which found items to
                      inspect first. Ownership is always confirmed separately via
                      private clues.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => onNavigateView('dashboard', 'matches')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#4285F4]/30 bg-white px-5 py-2.5 text-sm font-semibold text-[#1A73E8] shadow-2xs transition-colors hover:bg-[#4285F4]/5 cursor-pointer"
                >
                  Explore AI Match Centre
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-slate-200/90 bg-[#FAFBFD] p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-200/70 pb-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Example Explanation Breakdown
                    </p>
                    <h3 className="mt-0.5 text-base font-semibold text-slate-900">
                      Navy Canvas Backpack · 91% Candidate
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#4285F4]/10 px-3 py-1 text-xs font-semibold text-[#1A73E8]">
                    Rank #1
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {[
                    {
                      label: 'Color & woven texture',
                      detail: 'Deep navy canvas exterior with top grab handle',
                      score: 'High weight',
                      tone: 'bg-[#34A853]',
                    },
                    {
                      label: 'Pocket geometry',
                      detail: 'Horizontal front zip pocket and emblem patch',
                      score: 'High weight',
                      tone: 'bg-[#34A853]',
                    },
                    {
                      label: 'Building & time window',
                      detail: 'Central Library area · same afternoon',
                      score: 'Context match',
                      tone: 'bg-[#4285F4]',
                    },
                  ].map((signal) => (
                    <div
                      key={signal.label}
                      className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/70 bg-white px-4 py-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${signal.tone}`}
                        />
                        <div>
                          <p className="text-sm font-medium text-slate-900">
                            {signal.label}
                          </p>
                          <p className="text-xs text-slate-500">{signal.detail}</p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                        {signal.score}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-xl border border-[#FBBC05]/30 bg-[#FBBC05]/12 px-4 py-3 text-xs text-[#7C5300]">
                  <strong>Verification gate:</strong> Private clue inside the
                  bag (&ldquo;BIO-204&rdquo; notebook) stays hidden until a formal
                  recovery request is submitted.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Safety */}
      <section
        id="trust-safety"
        className="border-t border-slate-200/80 bg-[#F8FAFF] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#34A853]">
              Trust &amp; Safety
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Built to protect privacy before, during, and after a match
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Finding a lost item shouldn&apos;t mean sharing sensitive clues,
              exact home pins, or personal contact details with the public.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs"
                >
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${pillar.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Community Recovery */}
      <section id="community-recovery" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#34A853]">
                Community Recovery
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Real belongings reunited safely
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('dashboard', 'overview')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A73E8] hover:underline cursor-pointer"
            >
              Open Recovery Workspace
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {COMMUNITY_RECOVERIES.map((story) => (
              <div
                key={story.title}
                className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-slate-100">
                  <ItemImage
                    src={story.image}
                    alt={story.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500">
                      {story.zone}
                    </span>
                    <span className="rounded-full bg-[#34A853]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#1E7E34]">
                      {story.status}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-slate-900">
                    {story.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {story.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-app-gradient py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <BrandLogo />
            <p className="mt-2 text-xs text-slate-600">
              Phase 1 demo state (Firebase &amp; Gemini API planned for backend
              integration). Map tiles &amp; reverse geocoding via OpenStreetMap
              / Nominatim. Photographs via Unsplash &amp; local assets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-700">
            <button
              type="button"
              onClick={() => onNavigateView('explore-map', 'explore-map')}
              className="hover:text-[#1A73E8] cursor-pointer"
            >
              Explore Map
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('report-lost')}
              className="hover:text-[#1A73E8] cursor-pointer"
            >
              Report Lost
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('report-found')}
              className="hover:text-[#1A73E8] cursor-pointer"
            >
              Report Found
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('dashboard', 'overview')}
              className="hover:text-[#1A73E8] cursor-pointer"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('dashboard', 'matches')}
              className="hover:text-[#1A73E8] cursor-pointer"
            >
              AI Match Centre
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
