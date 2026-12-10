import { useState } from 'react';
import { Check, Copy, ArrowRight } from 'lucide-react';
import { BRAND } from '../data/brand';
import { useStore } from '../context/StoreContext';
import { FadeUp } from './MotionPrimitives';

export default function NewsletterBand() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [copied, setCopied] = useState(false);
  const { showToast } = useStore();

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubscribed(true);
    showToast('Welcome to HUMN', `Use code ${BRAND.newsletterDiscountCode} for 10% off`);
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(BRAND.newsletterDiscountCode).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section aria-labelledby="newsletter-heading" className="bg-pure-white py-12 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <FadeUp className="rounded-[26px] border border-soft-sand bg-warm-beige px-6 py-10 sm:px-10 sm:py-12 lg:px-14">
          <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="label-micro text-ink-black">Stay in the Loop</span>
                <span className="inline-flex rounded-full border border-ink-black/15 bg-pure-white/80 px-3 py-1 text-[11px] font-semibold text-ink-black">
                  {BRAND.newsletterIncentive}
                </span>
              </div>
              <h2
                id="newsletter-heading"
                className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-ink-black sm:text-3xl"
              >
                New drops &amp; real stories — zero spam.
              </h2>
              <p className="mt-2 text-sm text-stone-accessible sm:text-[15px]">
                First access to limited message-driven tees, campus collaborations, and{' '}
                <strong className="font-semibold text-ink-black">10% off your first tee</strong>.
              </p>
            </div>

            <div className="w-full max-w-md lg:shrink-0">
              {subscribed ? (
                <div className="rounded-2xl border border-ink-black/15 bg-pure-white p-4 sm:p-5">
                  <div className="flex items-center gap-2.5 text-ink-black">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink-black text-pure-white">
                      <Check className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                    <p className="font-display text-sm font-semibold">
                      You&apos;re in. Welcome to the HUMN community.
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-light-grey px-3.5 py-2.5">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.12em] text-stone-accessible">
                        Your 10% welcome code
                      </p>
                      <p className="font-display text-base font-bold tracking-[0.12em] text-ink-black">
                        {BRAND.newsletterDiscountCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-ink-black px-3.5 text-xs font-medium text-pure-white hover:opacity-90"
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <label htmlFor="newsletter-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Enter your email address"
                      autoComplete="email"
                      className="min-h-[48px] flex-1 rounded-full border border-soft-sand bg-pure-white px-5 text-sm text-ink-black placeholder:text-stone-accessible focus:border-ink-black focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full bg-ink-black px-7 text-sm font-medium text-pure-white transition-opacity hover:opacity-90"
                    >
                      <span>Subscribe</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                  </div>
                  {error && (
                    <p role="alert" className="mt-2 pl-4 text-xs font-medium text-ink-black">
                      {error}
                    </p>
                  )}
                  <p className="mt-2.5 pl-4 text-[11px] text-stone-accessible">
                    Unsubscribe anytime. We respect your inbox.
                  </p>
                </form>
              )}
            </div>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
