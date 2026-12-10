import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Search, X, ArrowRight } from 'lucide-react';
import { PRODUCTS, COLLECTIONS } from '../data/products';
import { formatINR } from '../data/brand';
import { useStore } from '../context/StoreContext';

export default function SearchModal() {
  const { isSearchOpen, setIsSearchOpen } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!isSearchOpen) {
      setQuery('');
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsSearchOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isSearchOpen, setIsSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.themeLine.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        p.colorName.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search HUMN graphic tees"
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24"
        >
          <div
            className="absolute inset-0 bg-ink-black/45 backdrop-blur-xs"
            onClick={() => setIsSearchOpen(false)}
          />

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-hairline bg-pure-white shadow-2xl"
          >
            {/* Input Row */}
            <div className="flex items-center gap-3 border-b border-hairline px-5 py-4">
              <Search className="h-5 w-5 shrink-0 text-stone-accessible" strokeWidth={1.8} />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tees by message, collection, or colour (e.g. Kindness, Black)..."
                className="w-full bg-transparent text-base text-ink-black placeholder:text-stone-accessible focus:outline-none"
                aria-label="Search graphic tees"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline text-ink-black hover:bg-ivory"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Collection Pills */}
            <div className="flex flex-wrap items-center gap-2 border-b border-hairline bg-ivory px-5 py-3">
              <span className="label-micro mr-1 text-stone-accessible">Collections:</span>
              {COLLECTIONS.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => {
                    setIsSearchOpen(false);
                    navigate(`/shop?collection=${col}`);
                  }}
                  className="inline-flex h-8 items-center rounded-full border border-hairline bg-pure-white px-3.5 text-xs font-medium text-ink-black transition-colors hover:border-ink-black"
                >
                  {col}
                </button>
              ))}
            </div>

            {/* Results */}
            <div className="max-h-[58vh] overflow-y-auto p-5">
              <p className="label-micro mb-3 text-stone-accessible">
                {query.trim() ? `${results.length} matching tees` : 'Popular statements'}
              </p>

              {results.length === 0 ? (
                <p className="py-8 text-center text-sm text-stone-accessible">
                  No tees found for &ldquo;{query}&rdquo;. Try &ldquo;Kindness&rdquo;, &ldquo;Equal&rdquo;,
                  or &ldquo;Black&rdquo;.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {results.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => {
                        setIsSearchOpen(false);
                        navigate(`/product/${product.slug}`);
                      }}
                      className="flex items-center gap-3.5 rounded-2xl border border-hairline bg-pure-white p-2.5 text-left transition-colors hover:border-ink-black hover:bg-ivory"
                    >
                      <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-ivory">
                        <img
                          src={product.images.primary}
                          alt={product.images.altText}
                          width={56}
                          height={64}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-display text-sm font-semibold leading-snug text-ink-black">
                          {product.name}
                        </p>
                        <p className="truncate text-xs text-stone-accessible">{product.themeLine}</p>
                        <p className="mt-1 text-xs font-semibold text-ink-black">
                          {formatINR(product.price)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-4 flex justify-end border-t border-hairline pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsSearchOpen(false);
                    navigate('/shop');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink-black hover:opacity-75"
                >
                  <span>Browse Full Collection</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
