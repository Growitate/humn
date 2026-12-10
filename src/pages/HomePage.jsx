import { useRef, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  Tag,
  Layers,
  Truck,
  RefreshCw,
} from 'lucide-react';
import { BRAND } from '../data/brand';
import { PRODUCTS, COLLECTIONS } from '../data/products';
import { COLLECTION_TILES, WHY_HUMN_BENEFITS } from '../data/content';
import { MEDIA } from '../assets/media';
import PageMeta from '../components/PageMeta';
import ProductCard from '../components/ProductCard';
import ProductGrid from '../components/ProductGrid';
import AbstractBackdrop from '../components/AbstractBackdrop';
import { FadeUp, PageTransition } from '../components/MotionPrimitives';

const BENEFIT_ICONS = {
  tag: Tag,
  layers: Layers,
  truck: Truck,
  refresh: RefreshCw,
};

const TINT_SEQUENCE = ['beige', 'grey', 'white'];

export default function HomePage() {
  const heroRef = useRef(null);
  const carouselRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [activeDropTab, setActiveDropTab] = useState('All');

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(scrollYProgress, [0, 1], ['0%', prefersReduced ? '0%' : '-6%']);

  const featuredProducts = PRODUCTS.filter((p) => p.featured);

  const dropProducts = useMemo(() => {
    if (activeDropTab === 'All') return PRODUCTS.slice(0, 8);
    return PRODUCTS.filter((p) => p.collection === activeDropTab).slice(0, 8);
  }, [activeDropTab]);

  const scrollCarousel = (direction) => {
    const el = carouselRef.current;
    if (!el) return;
    const distance = Math.min(340, el.clientWidth * 0.8);
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <PageTransition>
      <PageMeta
        description="HUMN — Wear what you believe in. Minimalist, heavyweight graphic T-shirts carrying messages of humanity, kindness, and equality for Indian youth."
      />

      {/* 1. HERO BANNER — Clean Large 3-Model Editorial Banner on Warm Ivory */}
      <section aria-label="Hero banner" className="bg-ivory py-4 sm:py-6">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div
          ref={heroRef}
          className="relative overflow-hidden rounded-2xl border border-hairline bg-ink-black"
        >
          <div className="relative h-[560px] w-full sm:h-[640px] lg:h-[720px]">
            <motion.img
              style={prefersReduced ? undefined : { y: heroImageY }}
              src={MEDIA.hero.src}
              alt={MEDIA.hero.alt}
              width={MEDIA.hero.width}
              height={MEDIA.hero.height}
              fetchPriority="high"
              decoding="async"
              className="h-[108%] w-full object-cover object-top"
            />

            {/* Bottom-weighted gradient scrim keeping faces bright while giving lower title crisp contrast */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-ink-black/82 via-ink-black/25 via-42% to-transparent"
            />

            {/* Bottom-Centered Editorial Overlay — Title + CTA Only */}
            <div className="absolute inset-0 flex flex-col items-center justify-end px-5 pb-10 text-center sm:px-10 sm:pb-14 lg:pb-16">
              <motion.h1
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="text-hero-fluid text-balance max-w-4xl font-bold uppercase text-pure-white drop-shadow-[0_2px_20px_rgba(14,14,14,0.45)]"
              >
                {BRAND.name} — Wear What You{' '}
                <span className="whitespace-nowrap">Believe&nbsp;In</span>
              </motion.h1>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="mt-6"
              >
                <Link
                  to="/shop"
                  className="focus-on-dark inline-flex min-h-[48px] items-center gap-2 rounded-full border border-pure-white/25 bg-ink-black px-8 text-sm font-medium tracking-[0.04em] text-pure-white shadow-[0_8px_24px_rgba(14,14,14,0.38)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-pure-white hover:text-ink-black"
                >
                  <span>Shop the Collection</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* 2. FEATURED PRODUCTS CAROUSEL — Sand Section */}
      <section
        aria-labelledby="featured-heading"
        className="relative overflow-hidden border-t border-hairline bg-sand py-12 lg:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <FadeUp className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              aria-label="Scroll featured tees left"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-pure-white text-ink-black transition-colors hover:border-ink-black hover:bg-ivory"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <div className="text-center">
              <p className="label-micro text-sand-text">01 / Featured Drops</p>
              <h2
                id="featured-heading"
                className="mt-1 font-display text-xl font-bold uppercase tracking-tight text-ink-black sm:text-2xl"
              >
                Bestselling Graphic Tees
              </h2>
            </div>

            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              aria-label="Scroll featured tees right"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-pure-white text-ink-black transition-colors hover:border-ink-black hover:bg-ivory"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </FadeUp>

          <div
            ref={carouselRef}
            className="no-scrollbar mt-6 flex items-stretch snap-x snap-mandatory gap-3.5 overflow-x-auto pb-4 sm:gap-5"
          >
            {featuredProducts.map((product, index) => (
              <div
                key={product.id}
                className="flex w-[76vw] max-w-[290px] shrink-0 snap-start sm:w-[274px] lg:w-[282px]"
              >
                <ProductCard
                  product={product}
                  priorityImage={index < 4}
                  tintOverride={TINT_SEQUENCE[index % TINT_SEQUENCE.length]}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PRODUCT-FIRST FULL COLLECTION PREVIEW — Ivory Section */}
      <section
        aria-labelledby="drop-grid-heading"
        className="relative overflow-hidden border-y border-hairline bg-ivory py-12 lg:py-20"
      >
        <AbstractBackdrop variant="light" />
        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <FadeUp className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="label-micro text-stone-accessible">02 / Shop The Drop</p>
              <h2
                id="drop-grid-heading"
                className="text-section-fluid mt-1.5 font-bold uppercase text-ink-black"
              >
                Statement Tees — Ready to Ship
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-stone-accessible">
                Tap a tee to view details.
              </p>
            </div>

            {/* Inline Filter Pills Right on Home */}
            <div
              role="group"
              aria-label="Filter homepage showcase by message"
              className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
            >
              {['All', ...COLLECTIONS].map((tab) => {
                const active = activeDropTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveDropTab(tab)}
                    className={`inline-flex min-h-[40px] shrink-0 items-center rounded-full border px-4 text-xs font-medium uppercase tracking-[0.08em] transition-colors ${
                      active
                        ? 'border-ink-black bg-ink-black text-pure-white'
                        : 'border-hairline bg-pure-white/90 text-ink-black hover:border-ink-black'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </FadeUp>

          <div className="mt-7">
            <ProductGrid products={dropProducts} />
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-hairline pt-6 sm:flex-row">
            <p className="text-xs text-stone-accessible">
              Every price includes GST • Ships within 24–48 hrs • {BRAND.returnWindowDays}-Day Size Exchange
            </p>
            <Link
              to={activeDropTab === 'All' ? '/shop' : `/shop?collection=${encodeURIComponent(activeDropTab)}`}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink-black px-7 text-xs font-semibold uppercase tracking-[0.12em] text-pure-white transition-opacity hover:opacity-90"
            >
              <span>View All Collection</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. SHOP BY MESSAGE — TAUPE SECTION */}
      <section
        aria-labelledby="collections-heading"
        className="bg-taupe py-12 lg:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <FadeUp className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="label-micro text-ivory">03 / Shop by Message</p>
            <h2
              id="collections-heading"
              className="text-section-fluid mt-2 font-bold uppercase text-pure-white"
            >
              Choose Your Statement
            </h2>
          </div>
          <p className="max-w-md text-sm text-ivory">
            Four visual chapters rooted in humanity, kindness, equality, and everyday awareness.
          </p>
        </FadeUp>

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {COLLECTION_TILES.map((tile, idx) => (
            <FadeUp key={tile.id} delay={idx * 0.06}>
              <Link
                to={`/shop?collection=${encodeURIComponent(tile.id)}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-2xl border border-hairline bg-pure-white"
              >
                <img
                  src={tile.image.src}
                  alt={tile.image.alt}
                  width={tile.image.width}
                  height={tile.image.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                />
                {/* Abstract corner index */}
                <span className="pointer-events-none absolute left-3.5 top-3.5 rounded-full border border-pure-white/30 bg-ink-black/35 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-pure-white backdrop-blur-xs">
                  0{idx + 1}
                </span>

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 sm:p-5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory">
                      {tile.countLabel}
                    </p>
                    <h3 className="mt-0.5 font-display text-xl font-bold uppercase tracking-tight text-pure-white sm:text-2xl">
                      {tile.title}
                    </h3>
                    <p className="mt-0.5 hidden text-xs text-pure-white/85 sm:block">
                      {tile.tagline}
                    </p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pure-white text-ink-black transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.9} />
                  </span>
                </div>
              </Link>
            </FadeUp>
          ))}
        </div>
        </div>
      </section>

      {/* 6. WHY HUMN — WARM IVORY SECTION */}
      <section aria-labelledby="why-humn-heading" className="border-t border-hairline bg-ivory py-12 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <FadeUp className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="label-micro text-stone-accessible">04 / The HUMN Promise</p>
              <h2
                id="why-humn-heading"
                className="text-section-fluid mt-2 font-bold uppercase text-ink-black"
              >
                Made to Mean More
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex min-h-[48px] w-fit items-center gap-2 rounded-full bg-ink-black px-7 text-sm font-medium text-pure-white transition-opacity hover:opacity-90"
            >
              <span>Shop All Tees</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </FadeUp>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
            {WHY_HUMN_BENEFITS.map((benefit, idx) => {
              const Icon = BENEFIT_ICONS[benefit.icon] || Tag;
              return (
                <FadeUp
                  key={benefit.id}
                  delay={idx * 0.06}
                  className="rounded-2xl border border-hairline bg-pure-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink-black/20 hover:shadow-[0_12px_30px_rgba(14,14,14,0.05)]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-ivory text-ink-black">
                    <Icon className="h-5 w-5" strokeWidth={1.7} />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-bold text-ink-black">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-accessible">
                    {benefit.description}
                  </p>
                </FadeUp>
              );
            })}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
