# HUMN — Wear What You Believe In

Editorial, message-driven e-commerce storefront for **HUMN** (founded by **Kiranjot Kaur**), built with **Vite + React (JavaScript)**, **React Router**, **Tailwind CSS v4**, and **Framer Motion**.

---

## Pages & Routes

| Route | Page | Purpose |
| --- | --- | --- |
| `/` | Home | Campaign hero, trust strip & partner logos, featured products carousel, dark manifesto strip, shop-by-message tiles, reviews + 6-square UGC grid, Why HUMN benefits, newsletter band |
| `/shop` | The Collection | Breadcrumb header, sticky filter & sort bar (mobile bottom sheet), 12 graphic tees with hover back-print preview, quick-view modal with inline size guide, loading skeleton & empty states, recommendations |
| `/about` | Our Story | Editorial mission statement, 3-paragraph story, core value pillars, 4-step production timeline, founder note from Kiranjot Kaur, closing CTA |
| `/contact` | Contact & FAQ | Validated contact form with success state & trust badges, WhatsApp / email / social contact cards, accessible FAQ accordion |
| `/refund-policy` | Refund Policy | Single-column long-form starter Indian e-commerce refund policy with sticky Table of Contents & pre-launch review note |
| `/terms` | Terms & Conditions | Plain-language starter Indian apparel Terms & Conditions with sticky Table of Contents & pre-launch review note |

---

## Project Structure

```text
src/
├── assets/
│   ├── images/          # Optimized WebP images (drop-in replacements)
│   └── media.js         # Central image path & alt-text registry
├── components/          # Reusable UI (Header, Footer, ProductCard, ProductGrid,
│                        # CartDrawer, WishlistDrawer, SearchModal, QuickViewModal,
│                        # TrustStrip, ReviewCarousel, NewsletterBand, WhatsAppButton,
│                        # FAQAccordion, ToastContainer, LegalPageLayout, PageMeta)
├── context/
│   └── StoreContext.jsx # Cart & Wishlist state persisted in localStorage
├── data/
│   ├── brand.js         # Editable brand copy, prices, phone, WhatsApp, trust numbers
│   ├── products.js      # All 12 graphic T-shirts, size guide, filters
│   └── content.js       # Value pillars, reviews, benefits, About story, FAQs, legal copy
├── pages/               # Route-split pages (loaded via React.lazy)
├── App.jsx
├── index.css            # Palette tokens, typography & reduced-motion utilities
└── main.jsx
```

---

## Editing Content & Swapping Images

1. **Brand details, announcement bar, contact & trust numbers**: Edit `src/data/brand.js`.
2. **Products, prices, sizes & descriptions**: Edit `src/data/products.js`.
3. **Stories, reviews, FAQs & legal policies**: Edit `src/data/content.js`.
4. **Swapping images**: Replace any `.webp` file inside `src/assets/images/` keeping the same filename (for example `hero-models.webp`, `founder-kiranjot.webp`, `tee-01.webp`, `tee-01-alt.webp`), or point `src/assets/media.js` to new files.

---

## Run, Build & Deploy

### Prerequisites
- Node.js 18+ and npm 9+

### Local Development
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (typically `http://localhost:5173`).

### Production Build
```bash
npm run build
```
Preview the production bundle locally:
```bash
npm run preview
```

### Deploying
The production output is generated in `dist/`. Deploy `dist/` to **Vercel**, **Netlify**, or **Cloudflare Pages**:
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **SPA Rewrite:** Configure client-side fallback routing to `/index.html` (e.g., `public/_redirects` with `/* /index.html 200` on Netlify, or `vercel.json` rewrites on Vercel) so direct visits to `/shop`, `/about`, `/contact`, `/refund-policy`, and `/terms` work cleanly.
