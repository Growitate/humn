import { useEffect } from 'react';
import { BRAND } from '../data/brand';

function setMetaTag(attr, key, content) {
  if (!content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Sets per-route document title, meta description, and Open Graph tags.
 */
export default function PageMeta({ title, description, ogImage }) {
  useEffect(() => {
    const fullTitle = title
      ? BRAND.seo.titleTemplate.replace('%s', title)
      : BRAND.seo.defaultTitle;
    const metaDesc = description || BRAND.seo.defaultDescription;

    document.title = fullTitle;
    setMetaTag('name', 'description', metaDesc);
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', metaDesc);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', BRAND.name);
    if (ogImage) {
      setMetaTag('property', 'og:image', ogImage);
    }
  }, [title, description, ogImage]);

  return null;
}
