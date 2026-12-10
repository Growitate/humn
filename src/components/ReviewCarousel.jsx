import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Star, BadgeCheck, Instagram } from 'lucide-react';
import { CUSTOMER_REVIEWS } from '../data/content';
import { MEDIA } from '../assets/media';
import { getOfficialSocials } from '../data/brand';
import { FadeUp } from './MotionPrimitives';

export default function ReviewCarousel() {
  const scrollRef = useRef(null);
  const instagramProfile = getOfficialSocials().find((s) => s.name === 'Instagram');

  const scrollByCard = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.min(420, el.clientWidth * 0.85);
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <section aria-labelledby="reviews-heading" className="bg-light-grey/75 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Header & Carousel Controls */}
        <FadeUp className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="label-micro text-stone-accessible">Community Voices</p>
            <h2
              id="reviews-heading"
              className="text-section-fluid mt-2 font-bold uppercase text-ink-black"
            >
              Worn &amp; Trusted by Youth
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Previous customer reviews"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-pure-white text-ink-black transition-colors hover:border-ink-black"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Next customer reviews"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-pure-white text-ink-black transition-colors hover:border-ink-black"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </FadeUp>

        {/* Horizontal Testimonial Cards */}
        <div
          ref={scrollRef}
          className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:gap-5"
        >
          {CUSTOMER_REVIEWS.map((review) => (
            <article
              key={review.id}
              className="flex w-[86%] shrink-0 snap-start flex-col justify-between rounded-[22px] border border-hairline bg-pure-white p-6 transition-shadow duration-200 hover:shadow-[0_12px_30px_rgba(14,14,14,0.05)] sm:w-[370px] lg:w-[390px]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-ink-black" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" strokeWidth={1.5} />
                    ))}
                  </div>
                  {review.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-warm-beige/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-black">
                      <BadgeCheck className="h-3.5 w-3.5" strokeWidth={2} />
                      Verified Buyer
                    </span>
                  )}
                </div>

                <blockquote className="mt-4 text-[15px] leading-relaxed text-ink-black">
                  &ldquo;{review.quote}&rdquo;
                </blockquote>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4">
                <div>
                  <p className="font-display text-sm font-semibold text-ink-black">
                    {review.name}
                  </p>
                  <p className="text-xs text-stone-accessible">{review.city}</p>
                </div>
                <span className="max-w-[165px] truncate rounded-full bg-light-grey px-3 py-1 text-[11px] font-medium text-stone-accessible">
                  {review.product}
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* 6-Square Instagram-Style Community / UGC Proof Grid */}
        <FadeUp delay={0.08} className="mt-14">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="label-micro text-stone-accessible">Spotted in the Wild</p>
              <h3 className="mt-1.5 font-display text-xl font-bold uppercase tracking-tight text-ink-black sm:text-2xl">
                #WearWhatYouBelieveIn
              </h3>
            </div>
            {instagramProfile && (
              <a
                href={instagramProfile.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-black hover:opacity-75"
              >
                <Instagram className="h-4 w-4" strokeWidth={1.75} />
                <span>Tag {instagramProfile.handle} to be featured</span>
              </a>
            )}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 sm:gap-4">
            {MEDIA.ugc.map((item) => (
              <figure
                key={item.handle}
                className="group relative aspect-square overflow-hidden rounded-[20px] border border-hairline bg-pure-white"
              >
                <img
                  src={item.src}
                  alt={`${item.caption} worn by ${item.handle} in ${item.city}`}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                />
                <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-black/75 via-ink-black/25 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <p className="text-[11px] font-medium text-pure-white">{item.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
