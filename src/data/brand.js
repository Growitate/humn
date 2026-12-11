/**
 * HUMN — Central Brand Configuration & Editable Constants
 * ---------------------------------------------------------------------------
 * Edit this single file to update brand messaging, announcement bar copy,
 * pricing thresholds, trust metrics, contact links, and SEO defaults site-wide.
 */

export const BRAND = {
  name: 'HUMN',
  tagline: 'Wear what you believe in',
  owner: 'Kiranjot Kaur',
  location: 'New Delhi, India',
  currencySymbol: '₹',
  announcementBar: 'Free shipping on orders above ₹999  |  7-Day Size Exchange',
  freeShippingThreshold: 999,
  standardShippingFee: 99,
  returnWindowDays: 7,
  newsletterDiscountCode: 'HUMN10',
  newsletterIncentive: '10% off your first order',

  contact: {
    phoneDisplay: '+91 93115 10620',
    phoneRaw: '9311510620',
    whatsappNumber: '919311510620',
    whatsappDefaultMessage: "Hi HUMN, I'd like to know more.",
    email: 'hello@thehumn.in',
    hours: 'Mon – Sat, 10:00 AM – 7:00 PM IST',
    responseTime: 'Usually replies within 2 hours on WhatsApp',
  },

  /**
   * Official HUMN social profiles only.
   * Leave href empty ('') until an official profile URL is confirmed — icons without a URL stay hidden.
   */
  socials: [
    {
      name: 'Instagram',
      handle: '@humnlabel',
      href: 'https://www.instagram.com/humnlabel?avpt=MXN6ajcxOGM5bW12ZA%3D%3D&utm_source=qr',
    },
    { name: 'X / Twitter', handle: '@humnwear', href: '' },
    { name: 'YouTube', handle: 'HUMN Stories', href: '' },
    { name: 'Pinterest', handle: 'HUMN Editorial', href: '' },
  ],

  navLinks: [
    { label: 'HOME', to: '/' },
    { label: 'SHOP', to: '/shop' },
    { label: 'ABOUT', to: '/about' },
    { label: 'CONTACT', to: '/contact' },
  ],

  footerQuickLinks: [
    { label: 'Home', to: '/' },
    { label: 'Shop All Tees', to: '/shop' },
    { label: 'Kindness Collection', to: '/shop?collection=Kindness' },
    { label: 'Equality Collection', to: '/shop?collection=Equality' },
    { label: 'Our Story', to: '/about' },
    { label: 'Contact & FAQ', to: '/contact' },
  ],

  footerLegalLinks: [
    { label: 'Privacy Policy', to: '/privacy-policy' },
    { label: 'Terms & Conditions', to: '/terms' },
    { label: 'Shipping Policy', to: '/shipping-policy' },
    { label: 'Return & Exchange Policy', to: '/return-exchange-policy' },
  ],

  /**
   * Default payment configuration (synchronized at runtime with /api/config).
   * COD is enabled with ₹0 extra fee; Razorpay online badges appear automatically when keys are configured in .env.
   */
  payments: {
    codEnabled: true,
    codFee: 0,
    codLabel: 'Free Cash on Delivery',
    onlineBadges: ['UPI', 'CARDS', 'NET BANKING'],
  },

  seo: {
    defaultTitle: 'HUMN — Wear what you believe in',
    titleTemplate: '%s | HUMN',
    defaultDescription:
      'Graphic tees that carry a message of humanity, kindness, and equality. Built for young voices who expect transparent pricing, heavyweight cotton, and fast delivery.',
  },
};

export function getOfficialSocials() {
  return BRAND.socials.filter(
    (soc) => typeof soc.href === 'string' && /^https?:\/\/.+/i.test(soc.href.trim())
  );
}

export function getWhatsAppUrl(customMessage) {
  const phone = String(BRAND.contact.whatsappNumber).replace(/\D/g, '');
  const message = customMessage ?? BRAND.contact.whatsappDefaultMessage;
  return message
    ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
    : `https://wa.me/${phone}`;
}

export function formatINR(amount) {
  return `${BRAND.currencySymbol}${Number(amount).toLocaleString('en-IN')}`;
}
