import type { FC } from 'react';
import { motion } from 'motion/react';

interface FourColorLoaderProps {
  message?: string;
  variant?: 'full-page' | 'section' | 'inline';
  subtext?: string;
}

const DOTS = [
  { color: '#4285F4', delay: 0 },
  { color: '#EA4335', delay: 0.12 },
  { color: '#FBBC05', delay: 0.24 },
  { color: '#34A853', delay: 0.36 },
];

export const FourColorLoader: FC<FourColorLoaderProps> = ({
  message = 'Preparing your workspace...',
  variant = 'section',
  subtext,
}) => {
  if (variant === 'inline') {
    return (
      <div
        className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-700"
        role="status"
        aria-live="polite"
      >
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          {DOTS.map((dot) => (
            <motion.span
              key={dot.color}
              animate={{ y: [0, -3, 0], opacity: [0.65, 1, 0.65] }}
              transition={{
                duration: 0.9,
                repeat: Infinity,
                delay: dot.delay,
                ease: 'easeInOut',
              }}
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: dot.color }}
            />
          ))}
        </span>
        <span>{message}</span>
      </div>
    );
  }

  const containerClasses =
    variant === 'full-page'
      ? 'flex min-h-[60vh] w-full flex-col items-center justify-center rounded-3xl border border-white/70 bg-white/80 p-8 text-center shadow-sm backdrop-blur-md'
      : 'flex min-h-[240px] w-full flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white/85 p-6 text-center backdrop-blur-sm';

  return (
    <div className={containerClasses} role="status" aria-live="polite">
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {DOTS.map((dot) => (
            <motion.span
              key={dot.color}
              animate={{ scale: [0.85, 1.2, 0.85], opacity: [0.6, 1, 0.6] }}
              transition={{
                duration: 1.05,
                repeat: Infinity,
                delay: dot.delay,
                ease: 'easeInOut',
              }}
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: dot.color }}
            />
          ))}
        </div>
      </div>

      <p className="mt-4 text-sm font-semibold text-slate-900">{message}</p>
      {subtext && (
        <p className="mt-1 max-w-sm text-xs text-slate-500">{subtext}</p>
      )}
    </div>
  );
};

export const CardGridSkeleton: FC<{ count?: number }> = ({ count = 3 }) => (
  <div
    className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
    role="status"
    aria-label="Loading items"
  >
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/85 p-0 animate-pulse"
      >
        <div className="aspect-[4/3] w-full bg-slate-200/70" />
        <div className="space-y-3 p-4">
          <div className="flex justify-between">
            <div className="h-4 w-20 rounded-full bg-slate-200/80" />
            <div className="h-4 w-24 rounded-full bg-slate-200/70" />
          </div>
          <div className="h-4 w-3/4 rounded bg-slate-200/80" />
          <div className="h-3 w-full rounded bg-slate-200/60" />
          <div className="h-8 w-full rounded-xl bg-slate-200/70" />
        </div>
      </div>
    ))}
  </div>
);

export const MapSkeleton: FC = () => (
  <div
    className="flex h-[480px] w-full flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white/85 p-6"
    role="status"
    aria-live="polite"
  >
    <FourColorLoader
      variant="section"
      message="Loading nearby reports..."
      subtext="Preparing interactive map pins and privacy-protected locations."
    />
  </div>
);
