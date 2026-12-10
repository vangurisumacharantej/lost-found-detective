import type { FC } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, WifiOff, X } from 'lucide-react';
import { TRANSITION_EASE } from './motionConstants';

interface NetworkStatusBannerProps {
  isOnline: boolean;
  showReconnected: boolean;
  onDismissReconnected: () => void;
}

export const NetworkStatusBanner: FC<NetworkStatusBannerProps> = ({
  isOnline,
  showReconnected,
  onDismissReconnected,
}) => {
  const showBanner = !isOnline || showReconnected;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4">
      <AnimatePresence mode="wait">
        {showBanner && (
          <motion.div
            key={!isOnline ? 'offline' : 'online'}
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: TRANSITION_EASE }}
            role={!isOnline ? 'alert' : 'status'}
            aria-live="polite"
            className={`pointer-events-auto flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-medium shadow-lg backdrop-blur-md ${
              !isOnline
                ? 'border-[#EA4335]/30 bg-white/95 text-slate-800'
                : 'border-[#34A853]/30 bg-white/95 text-[#1E7E34]'
            }`}
          >
            {!isOnline ? (
              <>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EA4335]/10 text-[#EA4335]">
                  <WifiOff className="h-3.5 w-3.5" />
                </span>
                <span>You&apos;re offline. Check your internet connection.</span>
              </>
            ) : (
              <>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#34A853]/10 text-[#34A853]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </span>
                <span>Connection restored</span>
                <button
                  type="button"
                  onClick={onDismissReconnected}
                  className="ml-1 rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                  aria-label="Dismiss connection restored message"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
