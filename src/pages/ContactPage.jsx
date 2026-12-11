import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageCircle,
  Mail,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw,
  Headphones,
  CheckCircle2,
  Send,
  Clock,
  Loader2,
} from 'lucide-react';
import { BRAND, getOfficialSocials, getWhatsAppUrl } from '../data/brand';
import { FAQS } from '../data/content';
import { apiPost } from '../lib/api';
import PageMeta from '../components/PageMeta';
import FAQAccordion from '../components/FAQAccordion';
import { FadeUp, PageTransition } from '../components/MotionPrimitives';
import { useStore } from '../context/StoreContext';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  message: '',
};

export default function ContactPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const { showToast } = useStore();
  const officialSocials = getOfficialSocials();

  const validate = (values) => {
    const next = {};
    if (!values.name.trim() || values.name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    if (!values.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    const digits = values.phone.replace(/\D/g, '');
    if (!digits || digits.length < 10 || digits.length > 13) {
      next.phone = 'Please enter a valid 10-digit Indian phone / WhatsApp number.';
    }
    if (!values.message.trim() || values.message.trim().length < 10) {
      next.message = 'Please share a few words (at least 10 characters) so we can help quickly.';
    }
    return next;
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiPost('/api/contact', form);
      setSubmittedData({
        ...form,
        inquiryId: res.inquiryId,
        emailSent: Boolean(res.emailSent),
        emailReason: res.emailReason || null,
      });
      setForm(INITIAL_FORM);
      setErrors({});
      if (res.emailSent) {
        showToast('Message emailed to HUMN', `Ref #${res.inquiryId}`);
      } else {
        showToast('Inquiry saved', 'Tap WhatsApp or Email below for instant reply.');
      }
    } catch (err) {
      if (err.data?.fieldErrors) {
        setErrors(err.data.fieldErrors);
      } else {
        setSubmittedData({
          ...form,
          inquiryId: null,
          emailSent: false,
          emailReason: 'Email server is currently offline — send directly via WhatsApp or Email below.',
        });
        setForm(INITIAL_FORM);
        setErrors({});
        showToast('Ready to send', 'Tap Send on WhatsApp or Open Email.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <PageMeta
        title="Contact Us"
        description="Get in touch with HUMN via WhatsApp (9311510620), email (hello@thehumn.in), or our direct contact form. Fast support, sizing help, and custom orders."
      />

      {/* Header — Ivory */}
      <section className="border-b border-hairline bg-ivory py-12 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <FadeUp className="max-w-2xl">
            <p className="label-micro text-stone-accessible">Real Human Support</p>
            <h1 className="text-hero-fluid mt-3 font-bold uppercase text-ink-black">
              Let&apos;s Talk.
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-stone-accessible sm:text-base">
              Need help picking a size, tracking an order, requesting a 7-day size exchange,
              reporting a damaged or incorrect item within 48 hours, or planning custom tees for
              your campus community? We respond personally—no automated loops.
            </p>
          </FadeUp>
        </div>
      </section>

      {/* Main Split: Form (Left) + Contact Cards (Right) — Warm Ivory */}
      <section className="bg-ivory py-12 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Contact Form + Trust Badges */}
          <div className="lg:col-span-7">
            <FadeUp className="rounded-2xl border border-hairline bg-pure-white p-6 sm:p-8">
              {submittedData ? (
                <div className="py-8 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ivory text-ink-black">
                    <CheckCircle2 className="h-7 w-7" strokeWidth={1.8} />
                  </span>
                  <p className="label-micro mt-5 text-stone-accessible">
                    {submittedData.emailSent
                      ? `Message Sent • Ref #${submittedData.inquiryId}`
                      : 'Inquiry Saved — Action Needed'}
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold text-ink-black">
                    Thanks, {submittedData.name.split(' ')[0]}.
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-accessible">
                    {submittedData.emailSent ? (
                      <>
                        Your message has been delivered to{' '}
                        <strong className="text-ink-black">{BRAND.contact.email}</strong>. We will
                        reply to <strong className="text-ink-black">{submittedData.email}</strong>{' '}
                        shortly.
                      </>
                    ) : (
                      <>
                        {submittedData.emailReason ||
                          'SMTP email credentials are not configured in .env yet.'}{' '}
                        Tap below to send your pre-filled message directly on WhatsApp or via email
                        to <strong className="text-ink-black">{BRAND.contact.email}</strong>.
                      </>
                    )}
                  </p>
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={getWhatsAppUrl(
                        `Hi HUMN, this is ${submittedData.name} (${submittedData.email}, ${submittedData.phone}). ${submittedData.message}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink-black px-6 text-sm font-medium text-pure-white hover:opacity-90"
                    >
                      <MessageCircle className="h-4 w-4 text-ivory" />
                      <span>Send on WhatsApp</span>
                    </a>
                    <a
                      href={`mailto:${BRAND.contact.email}?subject=${encodeURIComponent(
                        `HUMN Inquiry from ${submittedData.name}`
                      )}&body=${encodeURIComponent(
                        `Name: ${submittedData.name}\nPhone: ${submittedData.phone}\nEmail: ${submittedData.email}\n\n${submittedData.message}`
                      )}`}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-ink-black bg-sand px-6 text-sm font-medium text-ink-black hover:opacity-90"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Open Email</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedData(null)}
                      className="inline-flex min-h-[48px] items-center rounded-full border border-hairline bg-pure-white px-6 text-sm font-medium text-ink-black hover:border-ink-black"
                    >
                      Edit Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <h2 className="font-display text-xl font-bold uppercase text-ink-black sm:text-2xl">
                      Send Us a Message
                    </h2>
                    <p className="mt-1 text-sm text-stone-accessible">
                      Fill in your details below and the HUMN team will get back to you.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="label-micro block text-ink-black"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        autoComplete="name"
                        value={form.name}
                        onChange={handleChange('name')}
                        placeholder="e.g. Ananya Verma"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'err-name' : undefined}
                        className={`mt-2 min-h-[48px] w-full rounded-2xl border bg-pure-white px-4 text-sm text-ink-black placeholder:text-stone-accessible/75 focus:outline-none ${
                          errors.name
                            ? 'border-ink-black ring-1 ring-ink-black'
                            : 'border-hairline focus:border-ink-black'
                        }`}
                      />
                      {errors.name && (
                        <p id="err-name" role="alert" className="mt-1.5 text-xs font-medium text-ink-black">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="label-micro block text-ink-black"
                      >
                        Phone / WhatsApp *
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={handleChange('phone')}
                        placeholder="10-digit mobile number"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'err-phone' : undefined}
                        className={`mt-2 min-h-[48px] w-full rounded-2xl border bg-pure-white px-4 text-sm text-ink-black placeholder:text-stone-accessible/75 focus:outline-none ${
                          errors.phone
                            ? 'border-ink-black ring-1 ring-ink-black'
                            : 'border-hairline focus:border-ink-black'
                        }`}
                      />
                      {errors.phone && (
                        <p id="err-phone" role="alert" className="mt-1.5 text-xs font-medium text-ink-black">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="label-micro block text-ink-black"
                    >
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={handleChange('email')}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'err-email' : undefined}
                      className={`mt-2 min-h-[48px] w-full rounded-2xl border bg-pure-white px-4 text-sm text-ink-black placeholder:text-stone-accessible/75 focus:outline-none ${
                        errors.email
                          ? 'border-ink-black ring-1 ring-ink-black'
                          : 'border-hairline focus:border-ink-black'
                      }`}
                    />
                    {errors.email && (
                      <p id="err-email" role="alert" className="mt-1.5 text-xs font-medium text-ink-black">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="label-micro block text-ink-black"
                    >
                      Your Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={form.message}
                      onChange={handleChange('message')}
                      placeholder="Tell us about your order, sizing question, or custom college drop..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'err-message' : undefined}
                      className={`mt-2 w-full rounded-2xl border bg-pure-white p-4 text-sm text-ink-black placeholder:text-stone-accessible/75 focus:outline-none ${
                        errors.message
                          ? 'border-ink-black ring-1 ring-ink-black'
                          : 'border-hairline focus:border-ink-black'
                      }`}
                    />
                    {errors.message && (
                      <p id="err-message" role="alert" className="mt-1.5 text-xs font-medium text-ink-black">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-ink-black px-8 text-sm font-medium text-pure-white transition-opacity hover:opacity-90 disabled:opacity-60 sm:w-auto"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" strokeWidth={1.8} />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </FadeUp>

            {/* Trust Badges Directly Under Form — #FFFFFF Cards */}
            <FadeUp delay={0.08} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex items-center gap-3 rounded-2xl border border-hairline bg-pure-white px-4 py-3.5">
                <ShieldCheck className="h-5 w-5 shrink-0 text-ink-black" strokeWidth={1.7} />
                <div>
                  <p className="font-display text-xs font-bold uppercase text-ink-black">
                    Free COD Available
                  </p>
                  <p className="text-[11px] text-stone-accessible">₹0 extra COD charge</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-hairline bg-pure-white px-4 py-3.5">
                <RefreshCw className="h-5 w-5 shrink-0 text-ink-black" strokeWidth={1.7} />
                <div>
                  <p className="font-display text-xs font-bold uppercase text-ink-black">
                    7-Day Size Exchange
                  </p>
                  <p className="text-[11px] text-stone-accessible">48-hr defect cover</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-hairline bg-pure-white px-4 py-3.5">
                <Headphones className="h-5 w-5 shrink-0 text-ink-black" strokeWidth={1.7} />
                <div>
                  <p className="font-display text-xs font-bold uppercase text-ink-black">
                    Fast Support
                  </p>
                  <p className="text-[11px] text-stone-accessible">Direct WhatsApp help</p>
                </div>
              </div>
            </FadeUp>
          </div>

          {/* Right: Direct Contact Cards — ALL #FFFFFF */}
          <div className="space-y-4 lg:col-span-5">
            {/* WhatsApp Priority Card */}
            <FadeUp className="rounded-2xl border border-hairline bg-pure-white p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink-black text-pure-white">
                  <MessageCircle className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <span className="rounded-full bg-ivory px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-black">
                  Fastest Reply
                </span>
              </div>
              <h2 className="mt-5 font-display text-xl font-bold uppercase text-ink-black">
                WhatsApp / Phone
              </h2>
              <p className="mt-1.5 text-sm text-stone-accessible">
                Tap to start a chat directly with our support desk for sizing, tracking, or custom
                college inquiries.
              </p>
              <p className="mt-4 font-display text-2xl font-bold tracking-tight text-ink-black">
                {BRAND.contact.phoneDisplay}
              </p>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-ink-black px-6 text-sm font-medium text-pure-white transition-opacity hover:opacity-90"
              >
                <span>Tap to Chat on WhatsApp</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </FadeUp>

            {/* Email Card */}
            <FadeUp delay={0.07} className="rounded-2xl border border-hairline bg-pure-white p-6 sm:p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-ivory text-ink-black">
                <Mail className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h2 className="mt-4 font-display text-lg font-bold uppercase text-ink-black">
                Email Us
              </h2>
              <p className="mt-1 text-sm text-stone-accessible">
                For order receipts, collaborations, press inquiries, or return &amp; exchange
                requests (include your order number, reason, and photos).
              </p>
              <a
                href={`mailto:${BRAND.contact.email}`}
                className="mt-4 inline-flex items-center gap-1.5 break-all font-display text-base font-semibold text-ink-black underline underline-offset-4 hover:opacity-75"
              >
                <span>{BRAND.contact.email}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </a>
              <p className="mt-4 flex items-center gap-1.5 text-xs text-stone-accessible">
                <Clock className="h-3.5 w-3.5" />
                <span>{BRAND.contact.hours}</span>
              </p>
            </FadeUp>

            {/* Social Links Card (only shown when official profile URLs are configured) */}
            {officialSocials.length > 0 && (
              <FadeUp delay={0.12} className="rounded-2xl border border-hairline bg-pure-white p-6 sm:p-7">
                <p className="label-micro text-stone-accessible">Follow The Movement</p>
                <h2 className="mt-2 font-display text-lg font-bold uppercase text-ink-black">
                  Connect on Social
                </h2>
                <div
                  className={`mt-4 grid gap-2.5 ${
                    officialSocials.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                  }`}
                >
                  {officialSocials.map((soc) => (
                    <a
                      key={soc.name}
                      href={soc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[44px] items-center justify-between rounded-2xl border border-hairline bg-pure-white px-4 text-xs font-medium text-ink-black transition-colors hover:border-ink-black"
                    >
                      <span>
                        {soc.name}
                        {soc.handle ? ` (${soc.handle})` : ''}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-stone-accessible" />
                    </a>
                  ))}
                </div>
              </FadeUp>
            )}
          </div>
        </div>
        </div>
      </section>

      {/* FAQ Accordion Section — SAND SECTION */}
      <section aria-labelledby="faq-heading" className="border-t border-hairline bg-sand py-12 lg:py-20">
        <div className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8">
          <FadeUp className="text-center">
            <p className="label-micro text-sand-text">Quick Answers</p>
            <h2
              id="faq-heading"
              className="text-section-fluid mt-2 font-bold uppercase text-ink-black"
            >
              Frequently Asked Questions
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-sand-text">
              Everything you need to know about sizing, fit, orders, payments &amp; Free COD, our{' '}
              <Link
                to="/shipping-policy"
                className="font-medium text-ink-black underline underline-offset-4 hover:opacity-75"
              >
                Shipping Policy
              </Link>
              , and our{' '}
              <Link
                to="/return-exchange-policy"
                className="font-medium text-ink-black underline underline-offset-4 hover:opacity-75"
              >
                Return &amp; Exchange Policy
              </Link>
              .
            </p>
          </FadeUp>

          <FadeUp delay={0.08} className="mt-8">
            <FAQAccordion items={FAQS} />
          </FadeUp>
        </div>
      </section>
    </PageTransition>
  );
}
