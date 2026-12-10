import { Link } from 'react-router-dom';
import { ChevronRight, Info, MessageCircle, Mail } from 'lucide-react';
import { BRAND, getWhatsAppUrl } from '../data/brand';
import PageMeta from '../components/PageMeta';
import { PageTransition } from '../components/MotionPrimitives';

export default function LegalPageLayout({ content, seoDescription }) {
  return (
    <PageTransition>
      <PageMeta title={content.title} description={seoDescription} />

      {/* Header */}
      <section className="border-b border-hairline bg-ivory py-12 lg:py-20">
        <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-stone-accessible">
            <Link to="/" className="hover:text-ink-black">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-ink-black">{content.title}</span>
          </nav>

          <h1 className="text-section-fluid mt-4 font-bold uppercase text-ink-black">
            {content.title}
          </h1>
          <p className="mt-2 text-xs font-medium uppercase tracking-[0.12em] text-stone-accessible">
            Last updated: {content.lastUpdated}
          </p>
        </div>
      </section>

      {/* Body with Sticky Table of Contents + max-w-720px Long-Form Column — White */}
      <section className="bg-pure-white py-12 lg:py-20">
        <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-8">
        {/* Client Review Notice Banner (optional) */}
        {content.reviewNotice && (
          <div className="mb-10 flex items-start gap-3 rounded-2xl border border-hairline bg-pure-white p-4 text-sm text-ink-black sm:p-5">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-ink-black" strokeWidth={1.8} />
            <p className="leading-relaxed">
              <strong>Pre-launch review note:</strong> {content.reviewNotice}
            </p>
          </div>
        )}

        {/* Mobile Quick-Jump TOC */}
        <nav
          aria-label="Section index"
          className="no-scrollbar mb-8 flex gap-2 overflow-x-auto pb-1 lg:hidden"
        >
          {content.sections.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="inline-flex min-h-[38px] shrink-0 items-center rounded-full border border-hairline bg-pure-white px-4 text-xs font-medium text-ink-black hover:border-ink-black"
            >
              {sec.heading}
            </a>
          ))}
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Desktop Sticky Table of Contents */}
          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-[96px] rounded-2xl border border-hairline bg-ivory p-6">
              <p className="label-micro text-stone-accessible">On This Page</p>
              <nav aria-label="Table of contents" className="mt-4 space-y-2">
                {content.sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="block rounded-xl px-3 py-2 text-sm text-stone-accessible transition-colors hover:bg-pure-white hover:text-ink-black"
                  >
                    {sec.heading}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Readable Single-Column Editorial Content (max width 720px) */}
          <article className="max-w-[720px] lg:col-span-8">
            <p className="text-base leading-[1.75] text-ink-black">{content.intro}</p>

            <div className="mt-10 divide-y divide-hairline">
              {content.sections.map((sec) => (
                <section
                  key={sec.id}
                  id={sec.id}
                  className="scroll-mt-[100px] py-8 first:pt-0"
                >
                  <h2 className="font-display text-xl font-bold text-ink-black sm:text-2xl">
                    {sec.heading}
                  </h2>
                  <div className="mt-3.5 space-y-3.5 text-[15px] leading-[1.75] text-stone-accessible sm:text-base">
                    {sec.paragraphs?.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="list-disc space-y-2 pl-5">
                        {sec.bullets.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    )}
                    {sec.footerNote && <p>{sec.footerNote}</p>}
                  </div>
                </section>
              ))}
            </div>

            {/* Direct Help Box — Ivory Panel */}
            <div className="mt-8 rounded-2xl border border-hairline bg-ivory p-6">
              <h2 className="font-display text-lg font-bold text-ink-black">
                Still have a question?
              </h2>
              <p className="mt-1.5 text-sm text-stone-accessible">
                We&apos;re always glad to clarify any policy detail directly.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={getWhatsAppUrl(`Hi HUMN, I have a question regarding your ${content.title}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink-black px-6 text-xs font-medium uppercase tracking-[0.1em] text-pure-white hover:opacity-90"
                >
                  <MessageCircle className="h-4 w-4 text-ivory" />
                  <span>WhatsApp {BRAND.contact.phoneRaw}</span>
                </a>
                <a
                  href={`mailto:${BRAND.contact.email}`}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-hairline bg-pure-white px-5 text-xs font-medium text-ink-black hover:border-ink-black"
                >
                  <Mail className="h-4 w-4" />
                  <span>{BRAND.contact.email}</span>
                </a>
              </div>
            </div>
          </article>
        </div>
        </div>
      </section>
    </PageTransition>
  );
}
