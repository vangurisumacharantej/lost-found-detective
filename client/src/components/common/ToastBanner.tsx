import type { FC } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { TRANSITION_EASE } from './motionConstants';

export interface ToastMessage {
  id: string;
  title: string;
  tone?: 'success' | 'info';
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const ToastBanner: FC<ToastBannerProps> = ({ toast, onDismiss }) => (
  <AnimatePresence>
    {toast && (
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.22, ease: TRANSITION_EASE }}
        className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          {toast.tone === 'info' ? (
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#4285F4]" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#34A853]" />
          )}
          <p className="text-sm font-medium text-slate-800">{toast.title}</p>
          <button
            type="button"
            onClick={onDismiss}
            className="ml-1 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);
