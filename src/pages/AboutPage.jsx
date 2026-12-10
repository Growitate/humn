import { Link } from 'react-router-dom';
import { ArrowRight, Globe, Heart, Scale, HeartHandshake } from 'lucide-react';
import { ABOUT_STORY, VALUE_PILLARS } from '../data/content';
import { BRAND } from '../data/brand';
import { MEDIA } from '../assets/media';
import PageMeta from '../components/PageMeta';
import AbstractBackdrop from '../components/AbstractBackdrop';
import { FadeUp, PageTransition } from '../components/MotionPrimitives';

const PILLAR_ICONS = {
  globe: Globe,
  heart: Heart,
  scale: Scale,
  empathy: HeartHandshake,
};

export default function AboutPage() {
  const behindTheScenesPhotos = (MEDIA.behindTheScenes || []).filter(
    (item) => item && item.src
  );

  return (
    <PageTransition>
      <PageMeta
        title="Our Story"
        description={ABOUT_STORY.heroText}
      />

      {/* 1. STATEMENT HERO — Ivory */}
      <section className="relative overflow-hidden border-b border-hairline bg-ivory py-12 lg:py-20">
        <AbstractBackdrop variant="light" />
        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <FadeUp className="max-w-4xl">
            <p className="label-micro text-stone-accessible">{ABOUT_STORY.eyebrow}</p>
            <h1 className="text-hero-fluid mt-4 font-bold uppercase text-ink-black">
              {ABOUT_STORY.headline}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-accessible sm:text-lg">
              {ABOUT_STORY.heroText}
            </p>
          </FadeUp>
        </div>
      </section>

      {/* 2. BRAND STORY NARRATIVE + EDITORIAL IMAGE — White */}
      <section className="bg-pure-white py-12 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <FadeUp className="space-y-5 lg:col-span-6">
            <p className="label-micro text-stone-accessible">Why HUMN Exists</p>
            <h2 className="text-section-fluid font-bold uppercase text-ink-black">
              {ABOUT_STORY.storyHeading}
            </h2>
            <div className="space-y-4 pt-1 text-[15px] leading-[1.75] text-stone-accessible sm:text-base">
              {ABOUT_STORY.paragraphs.map((para, idx) => {
                const isCallout =
                  para === 'Humanity before everything.' ||
                  para === 'HUMN — Wear What You Believe In.';
                return (
                  <p
                    key={idx}
                    className={
                      isCallout
                        ? 'font-display text-lg font-semibold text-ink-black sm:text-xl'
                        : undefined
                    }
                  >
                    {para}
                  </p>
                );
              })}
            </div>
          </FadeUp>

          <FadeUp delay={0.1} className="lg:sticky lg:top-[96px] lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-hairline bg-pure-white">
              <img
                src={MEDIA.aboutStory.src}
                alt={MEDIA.aboutStory.alt}
                width={MEDIA.aboutStory.width}
                height={MEDIA.aboutStory.height}
                loading="lazy"
                decoding="async"
                className="h-auto w-full object-cover"
              />
            </div>
          </FadeUp>
        </div>
        </div>
      </section>

      {/* 3. MISSION & VALUES (4 CARDS) — SAND SECTION */}
      <section className="border-y border-hairline bg-sand py-12 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <FadeUp className="max-w-2xl">
            <p className="label-micro text-sand-text">Our Core Values</p>
            <h2 className="text-section-fluid mt-2 font-bold uppercase text-ink-black">
              Four Values. One Humanity.
            </h2>
          </FadeUp>

          <div className="mt-9 grid grid-cols-1 gap-5 lg:grid-cols-4">
            {VALUE_PILLARS.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[pillar.icon] || Globe;
              return (
                <FadeUp
                  key={pillar.id}
                  delay={idx * 0.08}
                  className="rounded-2xl border border-hairline bg-pure-white p-7 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(14,14,14,0.05)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-ivory text-ink-black">
                      <Icon className="h-5 w-5" strokeWidth={1.7} />
                    </span>
                    <span className="font-mono text-xs tracking-[0.14em] text-stone-accessible">
                      {pillar.number}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-bold uppercase text-ink-black">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-stone-accessible">
                    {pillar.short}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-stone-accessible">
                    {pillar.description}
                  </p>
                </FadeUp>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. TIMELINE: HOW A TEE IS MADE — White */}
      <section className="bg-pure-white py-12 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <FadeUp className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="label-micro text-stone-accessible">Transparent Craft</p>
            <h2 className="text-section-fluid mt-2 font-bold uppercase text-ink-black">
              How a HUMN Tee Is Made
            </h2>
          </div>
          <p className="max-w-md text-sm text-stone-accessible">
            From a single sentence in our notebook to a tee at your door—zero shortcuts.
          </p>
        </FadeUp>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ABOUT_STORY.productionSteps.map((item, idx) => (
            <FadeUp
              key={item.step}
              delay={idx * 0.07}
              className="relative rounded-2xl border border-hairline bg-pure-white p-6"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-ink-black font-mono text-xs font-semibold text-pure-white">
                  {item.step}
                </span>
                {idx < ABOUT_STORY.productionSteps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden text-stone-accessible lg:inline-block"
                  >
                    →
                  </span>
                )}
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-ink-black">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-accessible">
                {item.detail}
              </p>
            </FadeUp>
          ))}
        </div>
        </div>
      </section>

      {/* 4B. BEHIND THE SCENES GALLERY (Only shown when real photos are uploaded) — Ivory */}
      {behindTheScenesPhotos.length > 0 && (
        <section
          aria-labelledby="bts-heading"
          className="border-t border-hairline bg-ivory py-12 lg:py-20"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <FadeUp className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="label-micro text-stone-accessible">Inside the Studio</p>
                <h2
                  id="bts-heading"
                  className="text-section-fluid mt-2 font-bold uppercase text-ink-black"
                >
                  Behind the Scenes
                </h2>
              </div>
              <p className="max-w-md text-sm text-stone-accessible">
                Real moments from making, printing, quality checks, and packing every HUMN order.
              </p>
            </FadeUp>

            <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
              {behindTheScenesPhotos.map((photo, idx) => (
                <FadeUp key={photo.src || idx} delay={idx * 0.06}>
                  <figure className="overflow-hidden rounded-2xl border border-hairline bg-pure-white">
                    <div className="aspect-[4/5] w-full overflow-hidden bg-ivory">
                      <img
                        src={photo.src}
                        alt={photo.alt || `HUMN behind the scenes — ${photo.stage || 'studio'}`}
                        width={photo.width || 800}
                        height={photo.height || 1000}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {(photo.stage || photo.caption) && (
                      <figcaption className="p-4">
                        {photo.stage && (
                          <p className="label-micro text-stone-accessible">{photo.stage}</p>
                        )}
                        {photo.caption && (
                          <p className="mt-1 text-sm font-medium text-ink-black">{photo.caption}</p>
                        )}
                      </figcaption>
                    )}
                  </figure>
                </FadeUp>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. FOUNDER NOTE FROM KIRANJOT KAUR — SAND BLOCK ON WHITE */}
      <section className="bg-pure-white py-12 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <FadeUp className="overflow-hidden rounded-2xl border border-hairline bg-sand">
          <div className="grid grid-cols-1 items-center lg:grid-cols-12">
            {/* Founder Portrait Slot */}
            <div className="p-5 sm:p-8 lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-hairline bg-pure-white">
                <img
                  src={MEDIA.founder.src}
                  alt={MEDIA.founder.alt}
                  width={MEDIA.founder.width}
                  height={MEDIA.founder.height}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>

            {/* Founder Letter + Handwritten Signature */}
            <div className="px-6 pb-8 pt-2 sm:px-10 sm:pb-10 lg:col-span-7 lg:py-12 lg:pr-14">
              <p className="label-micro text-sand-text">{ABOUT_STORY.founderNote.eyebrow}</p>
              <blockquote className="mt-5 space-y-4 font-display text-lg font-medium leading-relaxed text-ink-black sm:text-xl">
                {ABOUT_STORY.founderNote.paragraphs.map((line, idx) => (
                  <p key={idx}>
                    {idx === 0 ? '\u201C' : ''}
                    {line}
                    {idx === ABOUT_STORY.founderNote.paragraphs.length - 1 ? '\u201D' : ''}
                  </p>
                ))}
              </blockquote>

              <div className="mt-8 border-t border-hairline pt-6">
                <p
                  className="text-4xl text-ink-black"
                  style={{ fontFamily: 'var(--font-signature)' }}
                >
                  {ABOUT_STORY.founderNote.name}
                </p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-sand-text">
                  {ABOUT_STORY.founderNote.role}
                </p>
              </div>
            </div>
          </div>
        </FadeUp>
        </div>
      </section>

      {/* 6. CLOSING CTA BAND — White */}
      <section className="bg-pure-white py-12 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <FadeUp className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-ink-black px-6 py-12 text-center text-pure-white sm:px-12 sm:py-16 lg:flex-row lg:text-left">
          <div>
            <p className="label-micro text-sand">Join The Movement</p>
            <h2 className="text-section-fluid mt-2 font-bold uppercase text-pure-white">
              {BRAND.tagline}.
            </h2>
            <p className="mt-2 text-sm text-pure-white/75">
              Transparent pricing • Free shipping above ₹{BRAND.freeShippingThreshold} •{' '}
              {BRAND.returnWindowDays}-Day Size Exchange.
            </p>
          </div>
          <Link
            to="/shop"
            className="focus-on-dark inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full bg-pure-white px-8 text-sm font-medium text-ink-black transition-colors hover:bg-ivory"
          >
            <span>Shop the Collection</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
          </Link>
        </FadeUp>
        </div>
      </section>
    </PageTransition>
  );
}
