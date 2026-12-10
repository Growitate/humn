import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Search, ShoppingBag, Menu, X, ArrowUpRight } from 'lucide-react';
import { BRAND, getWhatsAppUrl } from '../data/brand';
import { MEDIA } from '../assets/media';
import { useStore } from '../context/StoreContext';

export default function Header() {
  const {
    cartCount,
    cartPulse,
    setIsCartOpen,
    setIsSearchOpen,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  // Close mobile menu on navigation
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  // Subtle shadow / border clarity on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock body scroll and close on Escape when mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <>
      {/* Thin editable announcement bar */}
      <div className="bg-ink-black text-pure-white">
        <div className="mx-auto flex max-w-[1280px] items-center justify-center px-4 py-2 text-center">
          <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-ivory">
            {BRAND.announcementBar}
          </p>
        </div>
      </div>

      {/* Sticky Editorial Header */}
      <header
        className={`sticky top-0 z-40 w-full border-b border-hairline bg-ivory/95 backdrop-blur-md transition-shadow duration-200 ${
          scrolled ? 'shadow-[0_4px_24px_rgba(14,14,14,0.04)]' : ''
        }`}
      >
        <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Mobile menu button + HUMN wordmark */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-black transition-colors hover:bg-sand/40 md:hidden"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <Link
              to="/"
              className="inline-flex items-center py-1 transition-opacity hover:opacity-80"
              aria-label="HUMN Home"
            >
              <img
                src={MEDIA.logo.dark}
                alt={MEDIA.logo.alt}
                width={MEDIA.logo.width}
                height={MEDIA.logo.height}
                decoding="async"
                className="h-9 w-auto object-contain sm:h-10"
              />
            </Link>
          </div>

          {/* Center: Uppercase tracked navigation (Desktop) */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-9">
            {BRAND.navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-2 text-[12px] font-medium tracking-[0.14em] uppercase transition-colors duration-200 ${
                    isActive
                      ? 'text-ink-black after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-ink-black'
                      : 'text-stone-accessible hover:text-ink-black'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Search & Cart */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-black transition-colors hover:bg-sand/40"
              aria-label="Search graphic tees"
            >
              <Search className="h-[19px] w-[19px]" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-black transition-colors hover:bg-sand/40"
              aria-label={`Open shopping cart (${cartCount} items)`}
            >
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.75} />
              <AnimatePresence mode="popLayout">
                {cartCount > 0 && (
                  <motion.span
                    key={`badge-${cartPulse}-${cartCount}`}
                    initial={prefersReduced ? false : { scale: 0.6, opacity: 0 }}
                    animate={{ scale: [1, 1.28, 1], opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.28 }}
                    className="absolute right-1 top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-ink-black px-1 text-[10px] font-semibold text-pure-white"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Slide-In Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 md:hidden"
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-ink-black/40 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Slide Panel */}
            <motion.div
              initial={prefersReduced ? false : { x: '-100%' }}
              animate={{ x: 0 }}
              exit={prefersReduced ? undefined : { x: '-100%' }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full w-full max-w-[360px] flex-col justify-between bg-ivory p-6 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-hairline pb-4">
                  <Link
                    to="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center"
                    aria-label="HUMN Home"
                  >
                    <img
                      src={MEDIA.logo.dark}
                      alt={MEDIA.logo.alt}
                      width={MEDIA.logo.width}
                      height={MEDIA.logo.height}
                      decoding="async"
                      className="h-9 w-auto object-contain"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-pure-white text-ink-black hover:bg-sand/40"
                    aria-label="Close navigation menu"
                  >
                    <X className="h-5 w-5" strokeWidth={1.75} />
                  </button>
                </div>

                <nav aria-label="Mobile navigation links" className="mt-6 flex flex-col gap-1">
                  {BRAND.navLinks.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex min-h-[52px] items-center justify-between rounded-2xl px-4 font-display text-2xl font-semibold tracking-tight transition-colors ${
                          isActive
                            ? 'bg-sand text-ink-black'
                            : 'text-ink-black hover:bg-ivory'
                        }`
                      }
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-5 w-5 opacity-60" strokeWidth={1.5} />
                    </NavLink>
                  ))}
                </nav>

                <div className="mt-8 border-t border-hairline pt-6">
                  <p className="label-micro text-stone-accessible">Shop by Message</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {['Kindness', 'Equality', 'Humanity', 'Awareness'].map((col) => (
                      <Link
                        key={col}
                        to={`/shop?collection=${col}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="inline-flex min-h-[38px] items-center rounded-full border border-hairline bg-ivory px-4 text-xs font-medium text-ink-black hover:border-ink-black"
                      >
                        {col}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-hairline pt-5 space-y-3">
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-ink-black px-5 text-sm font-medium text-pure-white transition-opacity hover:opacity-90"
                >
                  Chat on WhatsApp • {BRAND.contact.phoneRaw}
                </a>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-stone-accessible">
                  {BRAND.footerLegalLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className="underline-offset-2 hover:underline"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
