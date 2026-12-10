import { useState, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  X,
  Plus,
  Minus,
  Ruler,
  MessageCircle,
  Zap,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { formatINR, getWhatsAppUrl } from '../data/brand';
import { SIZE_GUIDE } from '../data/products';
import { useStore } from '../context/StoreContext';

export default function QuickViewModal() {
  const {
    quickViewProduct: product,
    setQuickViewProduct,
    addToCart,
  } = useStore();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!product) return;
    setActiveImageIndex(0);
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0]);
    setQuantity(1);
    setShowSizeGuide(false);
    setAddedFeedback(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setQuickViewProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, setQuickViewProduct]);

  const gallery = product
    ? [
        {
          src: product.images.primary,
          alt: product.images.altText,
          label: 'Studio View',
          isCutout: false,
        },
        ...(product.images.alt
          ? [
              {
                src: product.images.alt,
                alt: product.images.secondaryAltText || product.images.altText,
                label: 'Detail / Alt View',
                isCutout: false,
              },
            ]
          : []),
      ]
    : [];

  const handleAdd = () => {
    if (!product) return;
    addToCart(product, selectedSize, quantity, { openDrawer: true });
    setAddedFeedback(true);
    window.setTimeout(() => {
      setQuickViewProduct(null);
    }, 320);
  };

  const handleBuyNow = () => {
    if (!product) return;
    const lineTotal = formatINR(product.price * quantity);
    const orderUrl = getWhatsAppUrl(
      `Hi HUMN, I'd like to buy:\n1. ${product.name} (Size ${selectedSize}) x${quantity} — ${lineTotal} (GST incl.)`
    );
    const popup = window.open(orderUrl, '_blank');
    if (popup) {
      popup.opener = null;
    } else {
      window.location.assign(orderUrl);
    }
    setQuickViewProduct(null);
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view: ${product.name}`}
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-ink-black/55 backdrop-blur-xs"
            onClick={() => setQuickViewProduct(null)}
          />

          {/* Modal Surface */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[24px] border border-hairline bg-pure-white shadow-2xl"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close product quick view"
              className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-pure-white/95 text-ink-black transition-colors hover:border-ink-black hover:bg-light-grey"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left: Gallery */}
              <div className="bg-light-grey/70 p-4 sm:p-6 md:col-span-6 md:flex md:flex-col md:justify-between">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[18px] bg-warm-beige/65">
                  <img
                    src={gallery[activeImageIndex]?.src}
                    alt={gallery[activeImageIndex]?.alt}
                    width={product.images.width}
                    height={product.images.height}
                    className="h-full w-full object-cover object-top"
                  />
                </div>

                {/* Thumbnail Switcher */}
                {gallery.length > 1 && (
                  <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                    {gallery.map((img, idx) => (
                      <button
                        key={img.label}
                        type="button"
                        onClick={() => setActiveImageIndex(idx)}
                        className={`flex items-center gap-2.5 rounded-2xl border p-2 text-left transition-colors ${
                          activeImageIndex === idx
                            ? 'border-ink-black bg-pure-white'
                            : 'border-hairline bg-pure-white/60 hover:border-soft-sand'
                        }`}
                      >
                        <img
                          src={img.src}
                          alt={img.label}
                          width={44}
                          height={54}
                          className="h-12 w-10 rounded-lg bg-light-grey object-cover object-top"
                        />
                        <span className="text-xs font-medium text-ink-black">{img.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Details & Purchase Controls */}
              <div className="p-5 sm:p-7 md:col-span-6 md:pr-8">
                <p className="label-micro text-stone-accessible">
                  {product.collection} Collection
                </p>
                <h2 className="mt-2 pr-8 font-display text-2xl font-bold tracking-tight text-ink-black sm:text-[28px] sm:leading-tight">
                  {product.name}
                </h2>

                {/* Price */}
                <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
                  <span className="font-display text-2xl font-bold text-ink-black">
                    {formatINR(product.price)}
                  </span>
                  {product.compareAtPrice && (
                    <span className="text-sm text-stone-accessible line-through">
                      {formatINR(product.compareAtPrice)}
                    </span>
                  )}
                  <span className="rounded-full bg-warm-beige px-2.5 py-0.5 text-[11px] font-medium text-ink-black">
                    Incl. all taxes
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-stone-accessible">
                  {product.description}
                </p>

                {/* Size Selector + Size Guide Toggle */}
                <div className="mt-5">
                  <div className="flex items-center justify-between">
                    <span className="label-micro text-ink-black">
                      Select Size: <strong>{selectedSize}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSizeGuide((v) => !v)}
                      className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-ink-black underline underline-offset-4 hover:opacity-70"
                    >
                      <Ruler className="h-3.5 w-3.5" />
                      <span>Size Guide</span>
                      {showSizeGuide ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="mt-2.5 grid grid-cols-4 gap-2">
                    {product.sizes.map((size) => {
                      const active = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`flex min-h-[44px] items-center justify-center rounded-full border text-sm font-medium transition-colors ${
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

                  {/* Inline Collapsible Size Chart */}
                  {showSizeGuide && (
                    <div className="mt-3 overflow-x-auto rounded-2xl border border-hairline bg-pure-white p-3">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-hairline text-stone-accessible">
                            <th className="py-1.5 font-semibold">Size</th>
                            <th className="py-1.5 font-semibold">Chest</th>
                            <th className="py-1.5 font-semibold">Length</th>
                            <th className="py-1.5 font-semibold">Shoulder</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline/60 text-ink-black">
                          {SIZE_GUIDE.map((row) => (
                            <tr key={row.size}>
                              <td className="py-1.5 font-semibold">{row.size}</td>
                              <td className="py-1.5">{row.chest}</td>
                              <td className="py-1.5">{row.length}</td>
                              <td className="py-1.5">{row.shoulder}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Quantity + Add to Cart */}
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex min-h-[48px] items-center rounded-full border border-hairline bg-pure-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="inline-flex h-12 w-11 items-center justify-center rounded-l-full text-ink-black hover:bg-light-grey"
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
                      className="inline-flex h-12 w-11 items-center justify-center rounded-r-full text-ink-black hover:bg-light-grey"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAdd}
                    className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-ink-black px-6 text-sm font-medium text-pure-white transition-opacity hover:opacity-90"
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Added to Cart</span>
                      </>
                    ) : (
                      <span>
                        Add to Cart • {formatINR(product.price * quantity)}
                      </span>
                    )}
                  </button>
                </div>

                {/* Buy Now + Inquire on WhatsApp */}
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-ink-black bg-warm-beige px-5 text-xs font-semibold uppercase tracking-[0.1em] text-ink-black transition-colors hover:bg-soft-sand"
                  >
                    <Zap className="h-4 w-4" strokeWidth={1.8} />
                    <span>Buy Now</span>
                  </button>

                  <a
                    href={getWhatsAppUrl(
                      `Hi HUMN, I'd like to inquire about the "${product.name}" (Size ${selectedSize}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-hairline bg-pure-white px-5 text-xs font-medium uppercase tracking-[0.1em] text-ink-black transition-colors hover:border-ink-black hover:bg-light-grey"
                  >
                    <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
                    <span>Inquire on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
