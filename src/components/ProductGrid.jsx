import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import ProductCard from './ProductCard';
import { staggerContainerVariants, staggerCardVariants } from './MotionPrimitives';

const TINT_SEQUENCE = ['beige', 'grey', 'white'];

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div
      aria-label="Loading products"
      className="grid grid-cols-2 items-stretch gap-2.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse overflow-hidden rounded-2xl border border-hairline bg-pure-white"
        >
          <div className="aspect-[4/5] w-full border-b border-hairline bg-ivory" />
          <div className="space-y-2.5 p-3 sm:p-4">
            <div className="h-4 w-3/4 rounded-full bg-ivory" />
            <div className="h-3 w-1/2 rounded-full bg-ivory" />
            <div className="h-4 w-1/3 rounded-full bg-sand/60" />
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              <div className="h-8 rounded-full bg-ivory" />
              <div className="h-8 rounded-full bg-ivory" />
              <div className="h-8 rounded-full bg-ivory" />
              <div className="h-8 rounded-full bg-ivory" />
            </div>
            <div className="h-12 w-full rounded-full bg-ivory" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ProductGrid({
  products = [],
  loading = false,
  onResetFilters,
  emptyTitle = 'No graphic tees match those filters',
  emptyDescription = 'Try clearing one of your filters to explore all 12 message-driven HUMN tees.',
}) {
  const prefersReduced = useReducedMotion();

  if (loading) {
    return <ProductGridSkeleton count={8} />;
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-hairline bg-pure-white px-6 py-16 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-hairline bg-ivory text-ink-black">
          <Sparkles className="h-6 w-6" strokeWidth={1.6} />
        </span>
        <h3 className="mt-5 font-display text-xl font-semibold text-ink-black">
          {emptyTitle}
        </h3>
        <p className="mt-2 max-w-md text-sm text-stone-accessible">
          {emptyDescription}
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink-black px-7 text-sm font-medium text-pure-white transition-opacity hover:opacity-90"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset All Filters</span>
          </button>
        )}
      </div>
    );
  }

  if (prefersReduced) {
    return (
      <div className="grid grid-cols-2 items-stretch gap-2.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            tintOverride={TINT_SEQUENCE[index % TINT_SEQUENCE.length]}
          />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      key={products.map((p) => p.id).join('-')}
      className="grid grid-cols-2 items-stretch gap-2.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"
    >
      {products.map((product, index) => (
        <motion.div key={product.id} variants={staggerCardVariants} className="h-full">
          <ProductCard
            product={product}
            tintOverride={TINT_SEQUENCE[index % TINT_SEQUENCE.length]}
          />
        </motion.div>
      ))}
    </motion.div>
  );
}
