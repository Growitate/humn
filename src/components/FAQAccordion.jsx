import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';

export default function FAQAccordion({ items = [] }) {
  const [openId, setOpenId] = useState(items[0]?.id ?? null);
  const prefersReduced = useReducedMotion();

  return (
    <div className="divide-y divide-hairline rounded-2xl border border-hairline bg-pure-white px-5 sm:px-8">
      {items.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div key={faq.id} className="py-1">
            <h3>
              <button
                type="button"
                id={`faq-btn-${faq.id}`}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${faq.id}`}
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="flex min-h-[60px] w-full items-center justify-between gap-4 py-4 text-left font-display text-base font-semibold text-ink-black transition-colors hover:text-stone-accessible sm:text-lg"
              >
                <span>{faq.question}</span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hairline bg-ivory text-ink-black">
                  {isOpen ? (
                    <Minus className="h-4 w-4" strokeWidth={1.8} />
                  ) : (
                    <Plus className="h-4 w-4" strokeWidth={1.8} />
                  )}
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-panel-${faq.id}`}
                  role="region"
                  aria-labelledby={`faq-btn-${faq.id}`}
                  initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="pb-5 pr-8 text-[15px] leading-relaxed text-stone-accessible">
                    {faq.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
