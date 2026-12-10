import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, RotateCcw } from 'lucide-react';
import { PRODUCTS, COLLECTIONS, COLOR_FILTERS } from '../data/products';
import { BRAND } from '../data/brand';
import PageMeta from '../components/PageMeta';
import ProductGrid from '../components/ProductGrid';
import AbstractBackdrop from '../components/AbstractBackdrop';
import { PageTransition } from '../components/MotionPrimitives';

const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'newest', label: 'Newest' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawCollection = searchParams.get('collection') || 'All';
  const activeCollection = COLLECTIONS.includes(rawCollection) ? rawCollection : 'All';

  const [activeColor, setActiveColor] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

  const handleCollectionChange = (collection) => {
    const next = new URLSearchParams(searchParams);
    if (collection === 'All') {
      next.delete('collection');
    } else {
      next.set('collection', collection);
    }
    setSearchParams(next, { replace: true });
  };

  const handleResetFilters = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('collection');
    setSearchParams(next, { replace: true });
    setActiveColor('All');
    setSortBy('featured');
  };

  const filteredProducts = useMemo(() => {
    let list = PRODUCTS.filter((product) => {
      if (activeCollection !== 'All' && product.collection !== activeCollection) {
        return false;
      }
      if (activeColor !== 'All' && product.colorCategory !== activeColor) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return list;
  }, [activeCollection, activeColor, sortBy]);

  const hasActiveFilters = activeCollection !== 'All' || activeColor !== 'All' || sortBy !== 'featured';

  return (
    <PageTransition>
      <PageMeta
        title={activeCollection === 'All' ? 'The Collection' : `${activeCollection} Collection`}
        description="Shop all 12 message-driven HUMN graphic T-shirts with transparent pricing & 7-Day Size Exchange."
      />

      {/* Page Header with Breadcrumb — Ivory */}
      <section className="relative overflow-hidden border-b border-hairline bg-ivory py-12 lg:py-20">
        <AbstractBackdrop variant="light" />
        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-stone-accessible">
            <Link to="/" className="hover:text-ink-black">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            {activeCollection === 'All' ? (
              <span className="font-medium text-ink-black">Shop</span>
            ) : (
              <>
                <Link to="/shop" className="hover:text-ink-black">
                  Shop
                </Link>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                <span className="font-medium text-ink-black">{activeCollection}</span>
              </>
            )}
          </nav>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-section-fluid font-bold uppercase text-ink-black">
                {activeCollection === 'All' ? 'The Collection' : `${activeCollection} Collection`}
              </h1>
              <p className="mt-2 max-w-xl text-[15px] text-stone-accessible">
                Message-driven graphic tees designed to spark conversations around humanity,
                kindness, equality, and empathy. Tap a tee to view details.
              </p>
            </div>
            <div className="shrink-0 text-left sm:text-right">
              <p className="font-display text-sm font-semibold text-ink-black">
                Showing {filteredProducts.length} of {PRODUCTS.length} Tees
              </p>
              <p className="mt-0.5 text-xs text-stone-accessible">
                Free shipping above ₹{BRAND.freeShippingThreshold} • {BRAND.returnWindowDays}-Day Size Exchange
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Sort Controls — Sand */}
      <section aria-label="Filter and sort products" className="border-b border-hairline bg-sand">
        <div className="mx-auto max-w-[1280px] space-y-3 px-4 py-4 sm:px-6 lg:px-8">
          {/* Row 1: Collection Pills + Sort */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="group"
              aria-label="Filter by collection"
              className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
            >
              {['All', ...COLLECTIONS].map((col) => {
                const active = activeCollection === col;
                return (
                  <button
                    key={col}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleCollectionChange(col)}
                    className={`inline-flex min-h-[38px] shrink-0 items-center rounded-full border px-4 text-xs font-medium uppercase tracking-[0.08em] transition-colors ${
                      active
                        ? 'border-ink-black bg-ink-black text-pure-white'
                        : 'border-hairline bg-pure-white text-ink-black hover:border-ink-black'
                    }`}
                  >
                    {col}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              <label htmlFor="shop-sort" className="text-xs font-medium text-sand-text">
                Sort:
              </label>
              <select
                id="shop-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="min-h-[38px] rounded-full border border-hairline bg-pure-white px-3.5 text-xs font-medium text-ink-black focus:border-ink-black focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-hairline bg-pure-white px-3.5 text-xs font-medium text-ink-black hover:border-ink-black"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Colour Filter Pills */}
          <div
            role="group"
            aria-label="Filter by colour"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            <button
              type="button"
              aria-pressed={activeColor === 'All'}
              onClick={() => setActiveColor('All')}
              className={`inline-flex min-h-[34px] shrink-0 items-center rounded-full border px-3 text-xs font-medium transition-colors ${
                activeColor === 'All'
                  ? 'border-ink-black bg-ink-black text-pure-white'
                  : 'border-hairline bg-pure-white text-stone-accessible hover:border-ink-black hover:text-ink-black'
              }`}
            >
              All Colours
            </button>
            {COLOR_FILTERS.map((color) => {
              const active = activeColor === color.id;
              return (
                <button
                  key={color.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveColor(active ? 'All' : color.id)}
                  className={`inline-flex min-h-[34px] shrink-0 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors ${
                    active
                      ? 'border-ink-black bg-ink-black text-pure-white'
                      : 'border-hairline bg-pure-white text-stone-accessible hover:border-ink-black hover:text-ink-black'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 rounded-full border border-ink-black/20"
                    style={{ backgroundColor: color.swatch }}
                  />
                  <span>{color.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Product Grid — Sand */}
      <section aria-label="Product listing" className="bg-sand py-12 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <ProductGrid products={filteredProducts} onResetFilters={handleResetFilters} />
        </div>
      </section>
    </PageTransition>
  );
}
