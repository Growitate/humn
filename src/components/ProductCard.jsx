import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Eye } from 'lucide-react';
import { formatINR } from '../data/brand';
import { useStore } from '../context/StoreContext';

export default function ProductCard({
  product,
  priorityImage = false,
  className = '',
}) {
  const { addToCart } = useStore();
  const [selectedSize, setSelectedSize] = useState(
    product.sizes.includes('M') ? 'M' : product.sizes[0]
  );
  const [justAdded, setJustAdded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const productUrl = `/product/${product.slug}`;

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    addToCart(product, selectedSize, 1, { openDrawer: true });
    setJustAdded(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-hairline bg-pure-white transition-all duration-300 ease-out hover:-translate-y-1 hover:border-ink-black/20 hover:shadow-[0_18px_40px_rgba(14,14,14,0.08)] ${className}`}
    >
      {/* Full-Bleed Editorial Image Container */}
      <div className="relative aspect-[4/5] w-full shrink-0 overflow-hidden border-b border-hairline bg-ivory">
        <Link
          to={productUrl}
          aria-label={`View ${product.name}`}
          className="relative block h-full w-full text-left focus-visible:outline-offset-[-3px]"
        >
          {/* Primary Front Editorial Photo (full-bleed cover) */}
          <img
            src={product.images.primary}
            alt={product.images.altText}
            width={product.images.width}
            height={product.images.height}
            loading={priorityImage ? 'eager' : 'lazy'}
            decoding="async"
            className={`h-full w-full object-cover object-top transition-all duration-500 ease-out ${
              isHovered && product.images.alt
                ? 'opacity-0 scale-[1.05]'
                : 'opacity-100 group-hover:scale-[1.04]'
            }`}
          />

          {/* Secondary Alternate Studio / Detail Photo (Desktop Hover) */}
          {product.images.alt && (
            <img
              src={product.images.alt}
              alt={product.images.secondaryAltText || product.images.altText}
              width={product.images.width}
              height={product.images.height}
              loading="lazy"
              decoding="async"
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-top transition-all duration-500 ease-out ${
                isHovered ? 'opacity-100 scale-[1.04]' : 'opacity-0 scale-100'
              }`}
            />
          )}

          {/* Subtle View Details Pill on Desktop Hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-hairline bg-pure-white/90 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-ink-black opacity-0 shadow-sm backdrop-blur-md transition-all duration-200 group-hover:opacity-100 sm:inline-flex"
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>View Details</span>
          </span>
        </Link>
      </div>

      {/* Product Info — flex-1 pushes bottom controls into strict row alignment */}
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
        <div className="min-w-0">
          <Link to={productUrl} className="block w-full text-left">
            <h3 className="break-words font-display text-[13px] font-semibold leading-snug tracking-tight text-ink-black transition-colors group-hover:text-stone-accessible sm:text-base">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 break-words text-[11px] leading-snug text-stone-accessible sm:text-[13px]">
            {product.themeLine}
          </p>

          {/* Always-visible full INR price */}
          <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <span className="text-[14px] font-semibold text-ink-black sm:text-base">
              {formatINR(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-[11px] text-stone-accessible line-through sm:text-xs">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Size Pills + One-Tap Add to Cart */}
        <div className="mt-3 space-y-2 pt-1 sm:space-y-2.5">
          <div
            role="radiogroup"
            aria-label={`Select size for ${product.name}`}
            className="grid grid-cols-4 gap-1 sm:gap-1.5"
          >
            {product.sizes.map((size) => {
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSize(size);
                  }}
                  className={`flex h-8 min-w-0 items-center justify-center rounded-full border text-[10px] font-medium transition-colors duration-150 sm:text-[11px] ${
                    active
                      ? 'border-ink-black bg-ink-black text-pure-white'
                      : 'border-hairline bg-pure-white text-ink-black hover:border-ink-black'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>

          <motion.button
            type="button"
            whileTap={prefersReduced ? undefined : { scale: 0.98 }}
            onClick={handleQuickAdd}
            className={`flex min-h-[48px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[11px] font-medium tracking-[0.04em] transition-colors duration-200 sm:gap-2 sm:px-4 sm:text-[13px] sm:tracking-[0.06em] ${
              justAdded
                ? 'bg-sand text-ink-black ring-1 ring-ink-black/15'
                : 'bg-ink-black text-pure-white hover:bg-ink-black/88'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" strokeWidth={2.2} />
                <span>Added ({selectedSize})</span>
              </>
            ) : (
              <span>Add to Cart</span>
            )}
          </motion.button>
        </div>
      </div>
    </article>
  );
}
