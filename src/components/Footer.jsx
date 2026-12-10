import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MessageCircle, ShieldCheck, RefreshCw, Truck } from 'lucide-react';
import { BRAND, getOfficialSocials, getWhatsAppUrl } from '../data/brand';
import { MEDIA } from '../assets/media';
import { useStore } from '../context/StoreContext';

export default function Footer() {
  const year = new Date().getFullYear();
  const officialSocials = getOfficialSocials();
  const { apiConfig } = useStore();

  const activePaymentBadges = apiConfig.razorpay.enabled
    ? BRAND.payments.onlineBadges
    : [];

  return (
    <footer className="bg-ink-black text-pure-white">
      {/* Pre-footer subtle trust reminder bar */}
      <div className="border-b border-pure-white/10">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 divide-y divide-pure-white/10 px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-3 py-5 text-xs tracking-[0.06em] text-warm-beige/90">
            <Truck className="h-4 w-4 shrink-0 text-soft-sand" strokeWidth={1.6} />
            <span>Free shipping across India above ₹{BRAND.freeShippingThreshold}</span>
          </div>
          <div className="flex items-center justify-center gap-3 py-5 text-xs tracking-[0.06em] text-warm-beige/90">
            <RefreshCw className="h-4 w-4 shrink-0 text-soft-sand" strokeWidth={1.6} />
            <span>{BRAND.returnWindowDays}-Day Size Exchange</span>
          </div>
          <div className="flex items-center justify-center gap-3 py-5 text-xs tracking-[0.06em] text-warm-beige/90">
            <ShieldCheck className="h-4 w-4 shrink-0 text-soft-sand" strokeWidth={1.6} />
            <span>100% transparent GST-inclusive pricing</span>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="mx-auto max-w-[1280px] px-4 pt-14 pb-24 sm:px-6 lg:px-8 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand manifesto block */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              to="/"
              className="focus-on-dark inline-flex items-center transition-opacity hover:opacity-85"
              aria-label="HUMN Home"
            >
              <img
                src={MEDIA.logo.light}
                alt={MEDIA.logo.alt}
                width={MEDIA.logo.width}
                height={MEDIA.logo.height}
                loading="lazy"
                decoding="async"
                className="h-11 w-auto object-contain sm:h-12"
              />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-pure-white/75">
              Message-driven graphic T-shirts founded by {BRAND.owner} to spread humanity,
              kindness, and equality among the youth—with honest pricing and quality you can feel.
            </p>
            {officialSocials.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {officialSocials.map((soc) => (
                  <a
                    key={soc.name}
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-on-dark inline-flex min-h-[38px] items-center gap-1 rounded-full border border-pure-white/15 px-3.5 text-xs text-pure-white/80 transition-colors hover:border-warm-beige hover:text-warm-beige"
                  >
                    <span>{soc.name}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h2 className="label-micro text-soft-sand">Explore</h2>
            <ul className="mt-4 space-y-2.5">
              {BRAND.footerQuickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="focus-on-dark inline-block py-0.5 text-sm text-pure-white/80 transition-colors hover:text-pure-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div className="lg:col-span-2">
            <h2 className="label-micro text-soft-sand">Policies</h2>
            <ul className="mt-4 space-y-2.5">
              {BRAND.footerLegalLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="focus-on-dark inline-block py-0.5 text-sm text-pure-white/80 transition-colors hover:text-pure-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="label-micro text-soft-sand">Direct Support</h2>
            <p className="text-sm text-pure-white/75">
              Questions on sizing, tracking, or college orders? Talk directly to our team.
            </p>
            <div className="space-y-2.5">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-on-dark flex items-center gap-2.5 text-sm text-pure-white transition-colors hover:text-warm-beige"
              >
                <MessageCircle className="h-4 w-4 text-soft-sand" strokeWidth={1.75} />
                <span>WhatsApp: {BRAND.contact.phoneDisplay}</span>
              </a>
              <a
                href={`mailto:${BRAND.contact.email}`}
                className="focus-on-dark flex items-center gap-2.5 text-sm text-pure-white transition-colors hover:text-warm-beige"
              >
                <Mail className="h-4 w-4 text-soft-sand" strokeWidth={1.75} />
                <span className="break-all">{BRAND.contact.email}</span>
              </a>
            </div>
            <p className="text-xs text-pure-white/55">{BRAND.contact.hours}</p>
          </div>
        </div>

        {/* Bottom Copyright, Credit & Active Payment Badges */}
        <div className="mt-12 flex flex-col gap-4 border-t border-pure-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-pure-white/60">
            © {year} {BRAND.name} by {BRAND.owner}. All rights reserved. Made in India.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            {activePaymentBadges.length > 0 && (
              <div className="flex flex-wrap items-center gap-2" aria-label="Active payment methods">
                {activePaymentBadges.map((method) => (
                  <span
                    key={method}
                    className="inline-flex h-7 items-center rounded-md border border-pure-white/15 bg-pure-white/5 px-2.5 text-[10px] font-semibold tracking-[0.12em] text-pure-white/80"
                  >
                    {method}
                  </span>
                ))}
              </div>
            )}

            <p className="text-xs text-pure-white/60">
              Built by <span className="font-medium text-pure-white/85">Growitate</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
