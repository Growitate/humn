import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  MessageCircle,
  Copy,
  Check,
  ArrowRight,
  Info,
  MailCheck,
} from 'lucide-react';
import { formatINR } from '../data/brand';
import { useStore } from '../context/StoreContext';
import PageMeta from '../components/PageMeta';
import { PageTransition } from '../components/MotionPrimitives';

export default function OrderConfirmationPage() {
  const { lastOrder } = useStore();
  const [copied, setCopied] = useState(false);

  const handleCopySummary = () => {
    if (!lastOrder?.whatsappText) return;
    navigator.clipboard?.writeText(lastOrder.whatsappText).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  if (!lastOrder) {
    return (
      <PageTransition>
        <PageMeta
          title="Order Confirmation"
          description="View your recent HUMN order reference and confirmation details."
        />
        <section className="bg-pure-white py-12 lg:py-20">
          <div className="mx-auto flex max-w-[680px] flex-col items-center justify-center px-4 text-center">
            <p className="label-micro text-stone-accessible">Order Confirmation</p>
            <h1 className="text-section-fluid mt-3 font-bold uppercase text-ink-black">
              No recent order found
            </h1>
            <p className="mt-3 max-w-md text-sm text-stone-accessible">
              Place an order from your bag to generate an Order Reference and confirmation summary.
            </p>
            <Link
              to="/shop"
              className="mt-7 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink-black px-7 text-sm font-medium text-pure-white hover:opacity-90"
            >
              <span>Browse the Collection</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  const isPaid = lastOrder.status === 'paid';
  const isConfirmedCod = lastOrder.status === 'confirmed_cod';
  const emailSent = Boolean(lastOrder.emailStatus?.sent);

  const headline = isPaid
    ? 'Payment Verified & Order Confirmed'
    : isConfirmedCod
      ? 'Free COD Order Confirmed'
      : 'Order Summary Ready';

  const subtitle = isPaid
    ? 'Your payment has been verified. You can also send a quick message on WhatsApp anytime for dispatch tracking.'
    : isConfirmedCod
      ? 'Your Free Cash on Delivery order is confirmed. Pay on delivery—no extra COD charges.'
      : 'Tap below to send your pre-filled order summary directly to HUMN on WhatsApp so our team can confirm and dispatch your order.';

  return (
    <PageTransition>
      <PageMeta
        title={`Order ${lastOrder.orderId}`}
        description={`Order reference ${lastOrder.orderId} confirmation with HUMN.`}
      />

      <section className="bg-pure-white py-12 lg:py-20">
        <div className="mx-auto max-w-[820px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-hairline bg-pure-white p-6 sm:p-10">
          <div className="text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ivory text-ink-black">
              <CheckCircle2 className="h-7 w-7" strokeWidth={1.8} />
            </span>
            <p className="label-micro mt-5 text-stone-accessible">
              Order Reference #{lastOrder.orderId}
            </p>
            <h1 className="text-section-fluid mt-2 font-bold uppercase text-ink-black">
              {headline}
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-stone-accessible">
              {subtitle}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-ink-black">
              <span className="rounded-full bg-ivory px-3 py-1">
                {lastOrder.paymentMethod}
              </span>
              {lastOrder.razorpayPaymentId && (
                <span className="rounded-full bg-sand px-3 py-1 font-mono">
                  Payment ID: {lastOrder.razorpayPaymentId}
                </span>
              )}
            </div>
          </div>

          {/* Primary WhatsApp Action + Copy */}
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={lastOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-ink-black px-7 text-sm font-medium text-pure-white transition-opacity hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4 text-ivory" />
              <span>
                {isPaid || isConfirmedCod
                  ? 'Get Updates on WhatsApp'
                  : 'Send & Confirm on WhatsApp'}
              </span>
            </a>

            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-hairline bg-pure-white px-6 text-sm font-medium text-ink-black hover:border-ink-black"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? 'Summary Copied' : 'Copy Order Summary'}</span>
            </button>
          </div>

          {/* Truthful Email Delivery Status */}
          {emailSent ? (
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-hairline bg-ivory p-4 text-xs leading-relaxed text-ink-black">
              <MailCheck className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Confirmation email sent to{' '}
                <strong className="break-all">{lastOrder.customer.email}</strong>.
              </p>
            </div>
          ) : (
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-hairline bg-ivory p-4 text-xs leading-relaxed text-ink-black">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                <strong>Email notice:</strong>{' '}
                {lastOrder.emailStatus?.reason ||
                  'Automated confirmation email is not configured yet.'}{' '}
                Save your Order Reference or share it via WhatsApp above.
              </p>
            </div>
          )}

          {/* Shipping & Customer Summary */}
          <div className="mt-8 grid grid-cols-1 gap-4 border-t border-hairline pt-6 sm:grid-cols-2">
            <div>
              <p className="label-micro text-stone-accessible">Customer</p>
              <p className="mt-1.5 text-sm font-semibold text-ink-black">
                {lastOrder.customer.fullName}
              </p>
              <p className="mt-0.5 text-xs text-stone-accessible">{lastOrder.customer.phone}</p>
              <p className="mt-0.5 break-all text-xs text-stone-accessible">
                {lastOrder.customer.email}
              </p>
            </div>
            <div>
              <p className="label-micro text-stone-accessible">Shipping Address</p>
              <p className="mt-1.5 break-words text-sm leading-relaxed text-ink-black">
                {lastOrder.customer.address}
              </p>
            </div>
          </div>

          {/* Itemized Summary */}
          <div className="mt-6 border-t border-hairline pt-6">
            <p className="label-micro text-stone-accessible">Items</p>
            <ul className="mt-3 divide-y divide-hairline">
              {lastOrder.items.map((item) => (
                <li key={item.key} className="flex items-start justify-between gap-4 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="break-words font-medium text-ink-black">{item.name}</p>
                    <p className="text-xs text-stone-accessible">
                      {item.colorName} • Size {item.size} • Qty {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold text-ink-black">
                    {formatINR(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-1.5 border-t border-hairline pt-4 text-sm">
              <div className="flex items-center justify-between text-stone-accessible">
                <span>Subtotal (incl. GST)</span>
                <span className="font-medium text-ink-black">{formatINR(lastOrder.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-stone-accessible">
                <span>Shipping</span>
                <span className="font-medium text-ink-black">
                  {lastOrder.shippingFee === 0 ? 'FREE' : formatINR(lastOrder.shippingFee)}
                </span>
              </div>
              {lastOrder.paymentMethod?.includes('COD') && (
                <div className="flex items-center justify-between text-stone-accessible">
                  <span>Cash on Delivery</span>
                  <span className="font-medium text-ink-black">
                    {!lastOrder.codFee ? 'FREE' : formatINR(lastOrder.codFee)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-hairline pt-2.5 font-display text-base font-bold text-ink-black">
                <span>Total</span>
                <span>{formatINR(lastOrder.total)}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/shop"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink-black underline underline-offset-4 hover:opacity-75"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        </div>
      </section>
    </PageTransition>
  );
}
