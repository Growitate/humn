import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  Plus,
  Minus,
  Check,
  Zap,
  MessageCircle,
  Truck,
  RefreshCw,
} from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { BRAND, formatINR, getWhatsAppUrl } from '../data/brand';
import { useStore } from '../context/StoreContext';
import PageMeta from '../components/PageMeta';
import ProductGrid from '../components/ProductGrid';
import { PageTransition } from '../components/MotionPrimitives';

export default function ProductPage() {
  const { slug } = useParams();
  const { addToCart } = useStore();

  const product = useMemo(
    () => PRODUCTS.find((p) => p.slug === slug || p.id === slug),
    [slug]
  );

  const gallery = useMemo(() => {
    if (!product) return [];
    const items = [
      {
        src: product.images.primary,
        alt: product.images.altText,
        label: 'View 1',
      },
    ];
    if (product.images.alt) {
      items.push({
        src: product.images.alt,
        alt: product.images.secondaryAltText || product.images.altText,
        label: 'View 2',
      });
    }
    if (Array.isArray(product.images.extra)) {
      product.images.extra.forEach((extraImg, i) => {
        if (extraImg) {
          items.push({
            src: typeof extraImg === 'string' ? extraImg : extraImg.src,
            alt:
              typeof extraImg === 'string'
                ? `${product.name} view ${i + 3}`
                : extraImg.alt || `${product.name} view ${i + 3}`,
            label: `View ${i + 3}`,
          });
        }
      });
    }
    return items;
  }, [product]);

  const colors = useMemo(() => {
    if (!product) return [];
    if (Array.isArray(product.colors) && product.colors.length > 0) {
      return product.colors;
    }
    return [{ name: product.colorName, swatch: product.colorSwatch }];
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCollection = PRODUCTS.filter(
      (p) => p.id !== product.id && p.collection === product.collection
    );
    const others = PRODUCTS.filter(
      (p) => p.id !== product.id && p.collection !== product.collection
    );
    return [...sameCollection, ...others].slice(0, 4);
  }, [product]);

  const galleryRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0]);
    setSelectedColor(colors[0]?.name || product.colorName);
    setQuantity(1);
    setActiveSlide(0);
    setAddedFeedback(false);
    if (galleryRef.current) {
      galleryRef.current.scrollTo({ left: 0, behavior: 'instant' });
    }
  }, [product, colors]);

  const scrollToSlide = (index) => {
    const el = galleryRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(gallery.length - 1, index));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    setActiveSlide(clamped);
  };

  const handleGalleryScroll = () => {
    const el = galleryRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeSlide) {
      setActiveSlide(idx);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, selectedSize, quantity, {
      openDrawer: true,
      colorName: selectedColor,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1200);
  };

  const handleBuyNow = () => {
    if (!product) return;
    const lineTotal = formatINR(product.price * quantity);
    const orderUrl = getWhatsAppUrl(
      `Hi HUMN, I'd like to buy:\n1. ${product.name} (${selectedColor}, Size ${selectedSize}) x${quantity} — ${lineTotal} (GST incl.)`
    );
    const popup = window.open(orderUrl, '_blank');
    if (popup) {
      popup.opener = null;
    } else {
      window.location.assign(orderUrl);
    }
  };

  if (!product) {
    return (
      <PageTransition>
        <PageMeta title="Product Not Found" description="This HUMN tee could not be found." />
        <section className="bg-pure-white py-12 lg:py-20">
          <div className="mx-auto flex max-w-[720px] flex-col items-center justify-center px-4 text-center">
            <p className="label-micro text-stone-accessible">Product Not Found</p>
            <h1 className="text-section-fluid mt-3 font-bold uppercase text-ink-black">
              We couldn&apos;t find that tee.
            </h1>
            <Link
              to="/shop"
              className="mt-7 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink-black px-7 text-sm font-medium text-pure-white hover:opacity-90"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Shop</span>
            </Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <PageMeta
        title={product.name}
        description={`${product.name} — ${product.fitType} in ${product.colorName}. Available in sizes ${product.sizes.join(', ')} for ${formatINR(product.price)}.`}
      />

      {/* Top Breadcrumb Bar — Ivory */}
      <div className="border-b border-hairline bg-ivory">
        <div className="mx-auto max-w-[1280px] px-4 py-3.5 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-stone-accessible"
          >
            <Link to="/" className="hover:text-ink-black">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            <Link to="/shop" className="hover:text-ink-black">
              Shop
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            <span className="font-medium text-ink-black">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Main Product Section — White */}
      <section className="bg-pure-white py-12 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Swipeable Image Gallery */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-hairline bg-pure-white">
              <div
                ref={galleryRef}
                onScroll={handleGalleryScroll}
                role="region"
                aria-label={`${product.name} image gallery`}
                aria-roledescription="carousel"
                className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto scroll-smooth touch-pan-x"
              >
                {gallery.map((img, idx) => (
                  <div
                    key={`${product.id}-slide-${idx}`}
                    className="relative aspect-[4/5] w-full shrink-0 snap-center bg-ivory"
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      width={product.images.width}
                      height={product.images.height}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      draggable={false}
                      className="h-full w-full select-none object-cover object-top"
                    />
                  </div>
                ))}
              </div>

              {/* Slide Counter Pill */}
              {gallery.length > 1 && (
                <span
                  aria-live="polite"
                  className="pointer-events-none absolute right-3 top-3 rounded-full bg-ink-black/75 px-3 py-1 text-[11px] font-medium tracking-[0.08em] text-pure-white backdrop-blur-xs"
                >
                  {activeSlide + 1} / {gallery.length}
                </span>
              )}

              {/* Prev / Next Gallery Controls */}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => scrollToSlide(activeSlide - 1)}
                    disabled={activeSlide === 0}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-hairline bg-pure-white/90 text-ink-black shadow-sm transition-all hover:border-ink-black hover:bg-pure-white disabled:pointer-events-none disabled:opacity-35"
                  >
                    <ChevronLeft className="h-5 w-5" strokeWidth={1.8} />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSlide(activeSlide + 1)}
                    disabled={activeSlide === gallery.length - 1}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-hairline bg-pure-white/90 text-ink-black shadow-sm transition-all hover:border-ink-black hover:bg-pure-white disabled:pointer-events-none disabled:opacity-35"
                  >
                    <ChevronRight className="h-5 w-5" strokeWidth={1.8} />
                  </button>
                </>
              )}
            </div>

            {/* Dot Indicators + Thumbnails */}
            {gallery.length > 1 && (
              <div className="mt-3.5 space-y-3">
                <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Choose image">
                  {gallery.map((img, idx) => (
                    <button
                      key={`dot-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={activeSlide === idx}
                      aria-label={`View image ${idx + 1} of ${gallery.length}`}
                      onClick={() => scrollToSlide(idx)}
                      className={`h-2 rounded-full transition-all ${
                        activeSlide === idx
                          ? 'w-7 bg-ink-black'
                          : 'w-2 bg-sand hover:bg-sand-text'
                      }`}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
                  {gallery.map((img, idx) => (
                    <button
                      key={`thumb-${idx}`}
                      type="button"
                      onClick={() => scrollToSlide(idx)}
                      aria-label={`Show ${img.label}`}
                      className={`overflow-hidden rounded-2xl border p-1 transition-colors ${
                        activeSlide === idx
                          ? 'border-ink-black bg-pure-white'
                          : 'border-hairline bg-pure-white hover:border-ink-black/30'
                      }`}
                    >
                      <div className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-ivory">
                        <img
                          src={img.src}
                          alt={img.alt}
                          width={120}
                          height={150}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Product Info, Colours, Fit Type, Sizes & Actions */}
          <div className="flex flex-col lg:col-span-6 lg:py-2">
            <p className="label-micro text-stone-accessible">
              {product.collection} Collection
            </p>

            {/* Full product name — wraps naturally, never clamped */}
            <h1 className="mt-2 break-words font-display text-2xl font-bold leading-tight tracking-tight text-ink-black sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-1.5 text-sm text-stone-accessible sm:text-base">
              {product.themeLine}
            </p>

            {/* Price */}
            <div className="mt-5 flex flex-wrap items-baseline gap-2.5">
              <span className="font-display text-2xl font-bold text-ink-black sm:text-3xl">
                {formatINR(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-sm text-stone-accessible line-through sm:text-base">
                  {formatINR(product.compareAtPrice)}
                </span>
              )}
              <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-medium text-ink-black">
                Incl. all taxes
              </span>
            </div>

            {/* Structured Product Details: Available Colours + Fit Type */}
            <div className="mt-6 space-y-5 border-y border-hairline py-6">
              {/* Available Colours */}
              <div>
                <p className="label-micro text-ink-black">
                  Available Colours:{' '}
                  <span className="font-semibold text-stone-accessible">{selectedColor}</span>
                </p>
                <div
                  role="radiogroup"
                  aria-label="Available colours"
                  className="mt-3 flex flex-wrap gap-2"
                >
                  {colors.map((color) => {
                    const active = selectedColor === color.name;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setSelectedColor(color.name)}
                        className={`inline-flex min-h-[42px] items-center gap-2.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
                          active
                            ? 'border-ink-black bg-pure-white text-ink-black'
                            : 'border-hairline bg-pure-white text-ink-black hover:border-ink-black'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 rounded-full border border-ink-black/20"
                          style={{ backgroundColor: color.swatch }}
                        />
                        <span>{color.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fit Type */}
              <div>
                <p className="label-micro text-ink-black">Fit Type</p>
                <div className="mt-2.5">
                  <span className="inline-flex min-h-[38px] items-center rounded-full border border-hairline bg-pure-white px-4 text-xs font-semibold text-ink-black sm:text-sm">
                    {product.fitType}
                  </span>
                </div>
              </div>

              {/* Available Sizes */}
              <div>
                <p className="label-micro text-ink-black">
                  Available Sizes:{' '}
                  <span className="font-semibold text-stone-accessible">{selectedSize}</span>
                </p>
                <div
                  role="radiogroup"
                  aria-label={`Select size for ${product.name}`}
                  className="mt-3 grid grid-cols-4 gap-2"
                >
                  {product.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setSelectedSize(size)}
                        className={`flex min-h-[46px] items-center justify-center rounded-full border text-sm font-medium transition-colors ${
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
              </div>
            </div>

            {/* Quantity + Add to Cart */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex min-h-[48px] items-center rounded-full border border-hairline bg-pure-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex h-12 w-11 items-center justify-center rounded-l-full text-ink-black hover:bg-ivory"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[28px] text-center text-sm font-semibold text-ink-black">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="inline-flex h-12 w-11 items-center justify-center rounded-r-full text-ink-black hover:bg-ivory"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="flex min-h-[48px] min-w-[180px] flex-1 items-center justify-center gap-2 rounded-full bg-ink-black px-6 text-sm font-medium text-pure-white transition-opacity hover:opacity-90"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <span>Add to Cart • {formatINR(product.price * quantity)}</span>
                )}
              </button>
            </div>

            {/* Buy Now + WhatsApp */}
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleBuyNow}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-ink-black bg-sand px-5 text-xs font-semibold uppercase tracking-[0.1em] text-ink-black transition-opacity hover:opacity-90"
              >
                <Zap className="h-4 w-4" strokeWidth={1.8} />
                <span>Buy Now</span>
              </button>

              <a
                href={getWhatsAppUrl(
                  `Hi HUMN, I'd like to inquire about "${product.name}" (${selectedColor}, Size ${selectedSize}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-hairline bg-pure-white px-5 text-xs font-medium uppercase tracking-[0.1em] text-ink-black transition-colors hover:border-ink-black"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
                <span>Inquire on WhatsApp</span>
              </a>
            </div>

            {/* Concise Shipping & Exchange Note */}
            <div className="mt-6 grid grid-cols-1 gap-2.5 rounded-2xl border border-hairline bg-pure-white p-4 text-xs text-stone-accessible sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-ink-black" strokeWidth={1.7} />
                <span>Free shipping above ₹{BRAND.freeShippingThreshold}</span>
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 shrink-0 text-ink-black" strokeWidth={1.7} />
                <span>{BRAND.returnWindowDays}-Day Size Exchange</span>
              </div>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* Related Tees — Ivory */}
      {relatedProducts.length > 0 && (
        <section
          aria-labelledby="related-heading"
          className="border-t border-hairline bg-ivory py-12 lg:py-20"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="label-micro text-stone-accessible">More Statements</p>
                <h2
                  id="related-heading"
                  className="text-section-fluid mt-1.5 font-bold uppercase text-ink-black"
                >
                  Explore More Tees
                </h2>
              </div>
              <Link
                to="/shop"
                className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-black underline underline-offset-4 hover:opacity-75"
              >
                View All Tees
              </Link>
            </div>
            <div className="mt-7">
              <ProductGrid products={relatedProducts} />
            </div>
          </div>
        </section>
      )}
    </PageTransition>
  );
}
