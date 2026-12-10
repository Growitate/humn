import { MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '../data/brand';
import { useStore } from '../context/StoreContext';

export default function WhatsAppButton() {
  const { isCartOpen, isSearchOpen, quickViewProduct } = useStore();

  if (isCartOpen || isSearchOpen || Boolean(quickViewProduct)) {
    return null;
  }

  return (
    <a
      href={getWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp us"
      className="focus-on-dark group fixed bottom-5 right-5 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border border-pure-white/15 bg-ink-black text-pure-white shadow-[0_10px_28px_rgba(14,14,14,0.24)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-ink-black/92 hover:shadow-[0_14px_34px_rgba(14,14,14,0.32)]"
    >
      <MessageCircle className="h-5 w-5 text-warm-beige" strokeWidth={1.9} aria-hidden="true" />
    </a>
  );
}
