import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Truck,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { BRAND, formatINR } from '../data/brand';
import { useStore } from '../context/StoreContext';

export default function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!isCartOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isCartOpen, setIsCartOpen]);

  const qualifiesFreeShipping = cartSubtotal > BRAND.freeShippingThreshold;
  const remainingForFreeShipping = Math.max(0, BRAND.freeShippingThreshold + 1 - cartSubtotal);
  const shippingProgress = Math.min(
    100,
    Math.round((cartSubtotal / (BRAND.freeShippingThreshold + 1)) * 100)
  );
  const shippingFee = cart.length === 0 || qualifiesFreeShipping ? 0 : BRAND.standardShippingFee;
  const total = cartSubtotal + shippingFee;

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Cart"
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex justify-end"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-ink-black/45 backdrop-blur-xs"
            onClick={() => setIsCartOpen(false)}
          />

          {/* Drawer Panel */}
          <motion.div
            initial={prefersReduced ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReduced ? undefined : { x: '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full w-full max-w-[440px] flex-col bg-pure-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-hairline px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-lg font-semibold uppercase tracking-[0.06em] text-ink-black">
                  Your Bag
                </h2>
                <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-ivory px-2 text-xs font-semibold text-ink-black">
                  {cartCount}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close shopping cart"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-pure-white text-ink-black transition-colors hover:bg-sand/40"
              >
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {cart.length > 0 && (
              <div className="border-b border-hairline bg-ivory px-5 py-3 sm:px-6">
                <div className="flex items-center justify-between text-xs font-medium text-ink-black">
                  <span className="flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                    {qualifiesFreeShipping ? (
                      <span>You unlocked FREE shipping across India!</span>
                    ) : (
                      <span>
                        Add <strong>{formatINR(remainingForFreeShipping)}</strong> more for FREE
                        shipping
                      </span>
                    )}
                  </span>
                  <span>{shippingProgress}%</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sand">
                  <div
                    className="h-full rounded-full bg-ink-black transition-all duration-300"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ivory text-ink-black">
                    <ShoppingBag className="h-7 w-7" strokeWidth={1.5} />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold text-ink-black">
                    Your bag is empty
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-stone-accessible">
                    Every HUMN tee carries a statement worth wearing. Explore our latest collection.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setIsCartOpen(false)}
                    className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-full bg-ink-black px-7 text-sm font-medium text-pure-white transition-opacity hover:opacity-90"
                  >
                    Shop the Collection
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-hairline">
                  {cart.map((item) => (
                    <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                      <Link
                        to={item.slug ? `/product/${item.slug}` : '/shop'}
                        onClick={() => setIsCartOpen(false)}
                        className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-hairline bg-pure-white"
                      >
                        <img
                          src={item.image}
                          alt={item.altText}
                          width={80}
                          height={96}
                          className="h-full w-full object-cover object-top"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              to={item.slug ? `/product/${item.slug}` : '/shop'}
                              onClick={() => setIsCartOpen(false)}
                              className="hover:opacity-75"
                            >
                              <h3 className="break-words font-display text-sm font-semibold leading-snug text-ink-black">
                                {item.name}
                              </h3>
                            </Link>
                            <p className="mt-0.5 text-xs text-stone-accessible">
                              {item.colorName} • Size {item.size}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            aria-label={`Remove ${item.name} size ${item.size}`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-stone-accessible transition-colors hover:bg-pure-white hover:text-ink-black"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.7} />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          {/* Quantity stepper */}
                          <div className="inline-flex items-center rounded-full border border-hairline bg-pure-white">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.key, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-l-full text-ink-black hover:bg-ivory"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[26px] text-center text-xs font-semibold text-ink-black">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.key, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-r-full text-ink-black hover:bg-ivory"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <p className="text-sm font-semibold text-ink-black">
                            {formatINR(item.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer Totals & Checkout */}
            {cart.length > 0 && (
              <div className="space-y-4 border-t border-hairline bg-ivory px-5 py-5 sm:px-6">
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center justify-between text-stone-accessible">
                    <span>Subtotal (incl. GST)</span>
                    <span className="font-medium text-ink-black">{formatINR(cartSubtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-stone-accessible">
                    <span>Shipping</span>
                    <span className="font-medium text-ink-black">
                      {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-hairline pt-2.5 font-display text-base font-bold text-ink-black">
                    <span>Total</span>
                    <span>{formatINR(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleProceedToCheckout}
                  className="flex min-h-[48px] w-full items-center justify-center rounded-full bg-ink-black px-6 text-sm font-medium tracking-[0.04em] text-pure-white transition-opacity hover:opacity-90"
                >
                  Proceed to Checkout • {formatINR(total)}
                </button>

                {/* Conversion reassurance right inside cart drawer */}
                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-stone-accessible">
                  <div className="flex items-center gap-1.5">
                    <RefreshCw className="h-3.5 w-3.5 shrink-0 text-ink-black" strokeWidth={1.7} />
                    <span>7-Day Size Exchange</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-ink-black" strokeWidth={1.7} />
                    <span>No hidden fees</span>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
