import type { FC } from 'react';
import {
  AlertCircle,
  Clock,
  ImageOff,
  MapPinOff,
  RefreshCw,
  ServerCrash,
  ShieldAlert,
  WifiOff,
} from 'lucide-react';

export type ErrorCategory =
  | 'network'
  | 'server'
  | 'map'
  | 'image'
  | 'geocoding'
  | 'auth'
  | 'form'
  | 'slow';

interface ErrorStateCardProps {
  category: ErrorCategory;
  title?: string;
  message: string;
  nextStep?: string;
  onRetry?: () => void;
  retryLabel?: string;
  compact?: boolean;
}

const DEFAULT_TITLES: Record<ErrorCategory, string> = {
  network: 'Connection issue',
  server: 'Service temporarily unavailable',
  map: 'Map display limited',
  image: 'Photograph could not load',
  geocoding: 'Address lookup unavailable',
  auth: 'Session confirmation needed',
  form: 'Check your report details',
  slow: 'Taking longer than usual',
};

export const ErrorStateCard: FC<ErrorStateCardProps> = ({
  category,
  title,
  message,
  nextStep,
  onRetry,
  retryLabel = 'Try again',
  compact = false,
}) => {
  const getIcon = () => {
    switch (category) {
      case 'network':
        return <WifiOff className="h-4 w-4 text-[#EA4335]" />;
      case 'server':
        return <ServerCrash className="h-4 w-4 text-[#EA4335]" />;
      case 'map':
      case 'geocoding':
        return <MapPinOff className="h-4 w-4 text-[#9A6700]" />;
      case 'image':
        return <ImageOff className="h-4 w-4 text-slate-600" />;
      case 'auth':
        return <ShieldAlert className="h-4 w-4 text-[#EA4335]" />;
      case 'slow':
        return <Clock className="h-4 w-4 text-[#1A73E8]" />;
      case 'form':
      default:
        return <AlertCircle className="h-4 w-4 text-[#EA4335]" />;
    }
  };

  const toneClasses =
    category === 'slow'
      ? 'border-[#4285F4]/25 bg-[#F5F9FF]'
      : category === 'map' || category === 'geocoding'
      ? 'border-[#FBBC05]/40 bg-[#FFFBEB]'
      : 'border-[#EA4335]/25 bg-[#FEF2F2]/90';

  return (
    <div
      role="alert"
      className={`flex flex-col gap-3 rounded-2xl border ${toneClasses} ${
        compact ? 'px-3.5 py-2.5 sm:flex-row sm:items-center' : 'p-4 sm:flex-row sm:items-start'
      } justify-between`}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white shadow-2xs">
          {getIcon()}
        </span>
        <div>
          <p className="text-xs font-semibold text-slate-900">
            {title ?? DEFAULT_TITLES[category]}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
            {message}
          </p>
          {nextStep && (
            <p className="mt-1 text-[11px] font-medium text-slate-500">
              {nextStep}
            </p>
          )}
        </div>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center gap-1.5 self-start sm:self-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5 text-[#4285F4]" />
          {retryLabel}
        </button>
      )}
    </div>
  );
};
