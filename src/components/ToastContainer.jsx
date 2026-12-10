import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useStore();
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-20 left-4 right-4 z-50 flex flex-col items-start gap-2 sm:bottom-6 sm:left-6 sm:right-auto"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex w-full max-w-[330px] items-center justify-between gap-3 rounded-2xl border border-pure-white/10 bg-ink-black px-4 py-3 text-pure-white shadow-[0_12px_32px_rgba(14,14,14,0.24)]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-warm-beige text-ink-black">
                <Check className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-pure-white">{toast.message}</p>
                {toast.subtext && (
                  <p className="truncate text-xs text-warm-beige/80">{toast.subtext}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="focus-on-dark inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-pure-white/70 hover:bg-pure-white/10 hover:text-pure-white"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
