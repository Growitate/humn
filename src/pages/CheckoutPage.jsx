import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  ShoppingBag,
  MessageCircle,
  Truck,
  RefreshCw,
  ArrowLeft,
  CreditCard,
  Banknote,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { BRAND, formatINR, getWhatsAppUrl } from '../data/brand';
import { useStore } from '../context/StoreContext';
import { apiPost, loadRazorpayScript } from '../lib/api';
import PageMeta from '../components/PageMeta';
import { PageTransition } from '../components/MotionPrimitives';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

const INITIAL_ADDRESS = {
  fullName: '',
  email: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pincode: '',
};

function normalizeIndianPhone(raw) {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits;
}

export function validateCheckoutForm(values) {
  const errors = {};

  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!values.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  const normalizedPhone = normalizeIndianPhone(values.phone);
  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    errors.phone = 'Please enter a valid 10-digit Indian mobile / WhatsApp number.';
  }

  if (!values.addressLine1.trim() || values.addressLine1.trim().length < 5) {
    errors.addressLine1 = 'Please enter your house/flat number, building, and street address.';
  }

  if (!values.city.trim() || values.city.trim().length < 2) {
    errors.city = 'Please enter your city.';
  }

  if (!values.state) {
    errors.state = 'Please select your state.';
  }

  const cleanPin = values.pincode.replace(/\D/g, '');
  if (!/^[1-9]\d{5}$/.test(cleanPin)) {
    errors.pincode = 'Please enter a valid 6-digit Indian PIN code.';
  }

  return errors;
}

export default function CheckoutPage() {
  const { cart, cartSubtotal, apiConfig, clearCart, setLastOrder, showToast } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_ADDRESS);
  const [errors, setErrors] = useState({});
  const [selectedMethod, setSelectedMethod] = useState(
    apiConfig.razorpay.enabled ? 'razorpay' : apiConfig.cod.enabled ? 'cod' : 'whatsapp'
  );
  const [submitting, setSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  // Sync default payment method once /api/config resolves
  useEffect(() => {
    if (apiConfig.razorpay.enabled && selectedMethod === 'whatsapp') {
      setSelectedMethod('razorpay');
    } else if (!apiConfig.razorpay.enabled && selectedMethod === 'razorpay') {
      setSelectedMethod(apiConfig.cod.enabled ? 'cod' : 'whatsapp');
    }
  }, [apiConfig.razorpay.enabled, apiConfig.cod.enabled, selectedMethod]);

  const qualifiesFreeShipping = cartSubtotal > BRAND.freeShippingThreshold;
  const shippingFee = cart.length === 0 || qualifiesFreeShipping ? 0 : BRAND.standardShippingFee;
  const codFee = selectedMethod === 'cod' ? apiConfig.cod.fee : 0;
  const total = cartSubtotal + shippingFee + codFee;

  const handleChange = (field) => (e) => {
    const value =
      field === 'pincode' ? e.target.value.replace(/\D/g, '').slice(0, 6) : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (paymentError) setPaymentError('');
  };

  const buildWhatsAppPayload = ({ orderId, paymentLabel, normalizedPhone, fullAddress, finalTotal, paymentId }) => {
    const itemLines = cart.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.colorName}, Size ${item.size}) x${item.quantity} — ${formatINR(
          item.price * item.quantity
        )}`
    );

    const whatsappText = [
      `Hi HUMN, Order #${orderId} (${paymentLabel}):`,
      paymentId ? `Payment ID: ${paymentId}` : null,
      '',
      ...itemLines,
      '',
      `Subtotal: ${formatINR(cartSubtotal)}`,
      `Shipping: ${shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}`,
      codFee > 0 ? `COD Fee: ${formatINR(codFee)}` : null,
      `Total: ${formatINR(finalTotal)} (GST incl.)`,
      '',
      `Name: ${form.fullName.trim()}`,
      `Phone: +91 ${normalizedPhone}`,
      `Email: ${form.email.trim()}`,
      `Shipping Address: ${fullAddress}`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    return {
      whatsappText,
      whatsappUrl: getWhatsAppUrl(whatsappText),
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPaymentError('');

    const validationErrors = validateCheckoutForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0];
      document.getElementById(`checkout-${firstKey}`)?.focus();
      return;
    }

    const normalizedPhone = normalizeIndianPhone(form.phone);
    const fullAddress = [
      form.addressLine1.trim(),
      form.addressLine2.trim(),
      `${form.city.trim()}, ${form.state} - ${form.pincode.trim()}`,
    ]
      .filter(Boolean)
      .join(', ');

    const payloadItems = cart.map((item) => ({
      id: item.id,
      size: item.size,
      colorName: item.colorName,
      quantity: item.quantity,
    }));

    const payloadCustomer = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: normalizedPhone,
      addressLine1: form.addressLine1.trim(),
      addressLine2: form.addressLine2.trim(),
      city: form.city.trim(),
      state: form.state,
      pincode: form.pincode.trim(),
    };

    // 1. RAZORPAY ONLINE PAYMENT FLOW (Test & Live Mode)
    if (selectedMethod === 'razorpay' && apiConfig.razorpay.enabled) {
      setSubmitting(true);
      try {
        const sdkLoaded = await loadRazorpayScript();
        if (!sdkLoaded || !window.Razorpay) {
          throw new Error('Could not load Razorpay Checkout SDK. Please check your connection or choose Free COD.');
        }

        const orderRes = await apiPost('/api/payments/create-order', {
          items: payloadItems,
          customer: payloadCustomer,
        });

        const rzp = new window.Razorpay({
          key: orderRes.keyId,
          amount: orderRes.amount,
          currency: orderRes.currency,
          name: BRAND.name,
          description: `Order #${orderRes.orderId}`,
          order_id: orderRes.razorpayOrderId,
          prefill: {
            name: payloadCustomer.fullName,
            email: payloadCustomer.email,
            contact: `+91${normalizedPhone}`,
          },
          theme: { color: '#0E0E0E' },
          handler: async (response) => {
            try {
              const verifyRes = await apiPost('/api/payments/verify', {
                orderId: orderRes.orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });

              const confirmed = verifyRes.order;
              const wa = buildWhatsAppPayload({
                orderId: confirmed.orderId,
                paymentLabel: confirmed.paymentMethod,
                normalizedPhone,
                fullAddress: confirmed.customer.address,
                finalTotal: confirmed.total,
                paymentId: confirmed.razorpayPaymentId,
              });

              setLastOrder({
                ...confirmed,
                ...wa,
                emailStatus: verifyRes.emailStatus,
              });
              clearCart();
              showToast('Payment verified!', `Order #${confirmed.orderId}`);
              navigate('/order-confirmation');
            } catch (verifyErr) {
              setPaymentError(
                verifyErr.message || 'Payment verification failed. No order was finalized.'
              );
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: () => {
              apiPost('/api/payments/failure', {
                orderId: orderRes.orderId,
                reason: 'Checkout modal closed by customer',
              }).catch(() => {});
              setPaymentError(
                'Payment was cancelled before completion. Your bag is untouched—retry payment or switch to Free COD.'
              );
              setSubmitting(false);
            },
          },
        });

        rzp.on('payment.failed', (failureRes) => {
          const reason =
            failureRes?.error?.description ||
            failureRes?.error?.reason ||
            'Payment failed. Please try another method or Free COD.';
          apiPost('/api/payments/failure', {
            orderId: orderRes.orderId,
            code: failureRes?.error?.code,
            description: reason,
            reason: failureRes?.error?.reason,
          }).catch(() => {});
          setPaymentError(`Payment failed: ${reason}`);
          setSubmitting(false);
        });

        rzp.open();
      } catch (err) {
        setPaymentError(err.message || 'Unable to start Razorpay payment. Try Free COD instead.');
        setSubmitting(false);
      }
      return;
    }

    // 2. FREE CASH ON DELIVERY (COD) FLOW
    if (selectedMethod === 'cod' && apiConfig.cod.enabled) {
      setSubmitting(true);
      try {
        if (apiConfig.apiReachable) {
          const codRes = await apiPost('/api/orders/cod', {
            items: payloadItems,
            customer: payloadCustomer,
          });
          const confirmed = codRes.order;
          const wa = buildWhatsAppPayload({
            orderId: confirmed.orderId,
            paymentLabel: confirmed.paymentMethod,
            normalizedPhone,
            fullAddress: confirmed.customer.address,
            finalTotal: confirmed.total,
          });

          setLastOrder({
            ...confirmed,
            ...wa,
            emailStatus: codRes.emailStatus,
          });
          clearCart();
          showToast('COD order confirmed!', `Order #${confirmed.orderId}`);
          navigate('/order-confirmation');
          return;
        }
      } catch (err) {
        setPaymentError(err.message || 'Could not place COD order on server.');
        setSubmitting(false);
        return;
      }

      // Honest fallback when backend API server isn't running locally
      const orderId = `HUMN-${Math.floor(100000 + Math.random() * 900000)}`;
      const wa = buildWhatsAppPayload({
        orderId,
        paymentLabel: 'Cash on Delivery (Free COD — Confirm via WhatsApp)',
        normalizedPhone,
        fullAddress,
        finalTotal: total,
      });
      setLastOrder({
        orderId,
        status: 'pending_whatsapp',
        createdAt: new Date().toISOString(),
        items: [...cart],
        subtotal: cartSubtotal,
        shippingFee,
        codFee,
        total,
        paymentMethod: 'Cash on Delivery (Free COD)',
        customer: {
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: `+91 ${normalizedPhone}`,
          address: fullAddress,
        },
        emailStatus: {
          sent: false,
          reason: 'Order backend server is not running — confirm directly via WhatsApp below.',
        },
        ...wa,
      });
      clearCart();
      showToast('Free COD order ready', `Reference #${orderId}`);
      navigate('/order-confirmation');
      return;
    }

    // 3. WHATSAPP DIRECT ORDER FLOW
    const orderId = `HUMN-${Math.floor(100000 + Math.random() * 900000)}`;
    const wa = buildWhatsAppPayload({
      orderId,
      paymentLabel: 'WhatsApp Order',
      normalizedPhone,
      fullAddress,
      finalTotal: total,
    });

    setLastOrder({
      orderId,
      status: 'pending_whatsapp',
      createdAt: new Date().toISOString(),
      items: [...cart],
      subtotal: cartSubtotal,
      shippingFee,
      codFee: 0,
      total,
      paymentMethod: 'WhatsApp Order Confirmation',
      customer: {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: `+91 ${normalizedPhone}`,
        address: fullAddress,
      },
      emailStatus: {
        sent: false,
        reason: 'WhatsApp orders are confirmed directly via WhatsApp chat.',
      },
      ...wa,
    });
    clearCart();
    showToast('Order summary created', `Reference #${orderId}`);
    navigate('/order-confirmation');
  };

  if (cart.length === 0) {
    return (
      <PageTransition>
        <PageMeta title="Checkout" description="Review your bag and delivery details for your HUMN order." />
        <section className="mx-auto flex max-w-[680px] flex-col items-center justify-center px-4 py-12 text-center lg:py-20">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-hairline bg-pure-white text-ink-black">
            <ShoppingBag className="h-7 w-7" strokeWidth={1.6} />
          </span>
          <h1 className="text-section-fluid mt-5 font-bold uppercase text-ink-black">
            Your bag is empty
          </h1>
          <p className="mt-2 max-w-md text-sm text-stone-accessible">
            Add a graphic tee to your bag before proceeding to checkout.
          </p>
          <Link
            to="/shop"
            className="mt-7 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink-black px-7 text-sm font-medium text-pure-white hover:opacity-90"
          >
            <span>Shop the Collection</span>
          </Link>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <PageMeta title="Checkout" description="Enter your delivery address and select your payment method for your HUMN order." />

      {/* Header — Ivory */}
      <div className="border-b border-hairline bg-ivory py-12 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-stone-accessible">
            <Link to="/" className="hover:text-ink-black">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            <Link to="/shop" className="hover:text-ink-black">
              Shop
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            <span className="font-medium text-ink-black">Checkout</span>
          </nav>
          <h1 className="text-section-fluid mt-3 font-bold uppercase text-ink-black">
            Checkout
          </h1>
        </div>
      </div>

      <section className="bg-pure-white py-12 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Shipping, Contact & Active Payment Method */}
          <form onSubmit={handleSubmit} noValidate className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-hairline bg-pure-white p-5 sm:p-7">
              <h2 className="font-display text-lg font-bold uppercase text-ink-black sm:text-xl">
                1. Contact Details
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="checkout-fullName" className="label-micro block text-ink-black">
                    Full Name *
                  </label>
                  <input
                    id="checkout-fullName"
                    type="text"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={handleChange('fullName')}
                    placeholder="e.g. Ananya Verma"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'err-fullName' : undefined}
                    className={`mt-2 min-h-[48px] w-full rounded-2xl border bg-pure-white px-4 text-sm text-ink-black placeholder:text-stone-accessible/75 focus:outline-none ${
                      errors.fullName
                        ? 'border-ink-black ring-1 ring-ink-black'
                        : 'border-hairline focus:border-ink-black'
                    }`}
                  />
                  {errors.fullName && (
                    <p id="err-fullName" role="alert" className="mt-1.5 text-xs font-medium text-ink-black">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="label-micro block text-ink-black">
                    Mobile / WhatsApp *
                  </label>
                  <input
                    id="checkout-phone"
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

                <div>
                  <label htmlFor="checkout-email" className="label-micro block text-ink-black">
                    Email Address *
                  </label>
                  <input
                    id="checkout-email"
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
              </div>
            </div>

            <div className="rounded-2xl border border-hairline bg-pure-white p-5 sm:p-7">
              <h2 className="font-display text-lg font-bold uppercase text-ink-black sm:text-xl">
                2. Shipping Address (India)
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="checkout-addressLine1" className="label-micro block text-ink-black">
                    House / Flat No., Building &amp; Street *
                  </label>
                  <input
                    id="checkout-addressLine1"
                    type="text"
                    autoComplete="street-address"
                    value={form.addressLine1}
                    onChange={handleChange('addressLine1')}
                    placeholder="Flat 4B, Green Park Main"
                    aria-invalid={Boolean(errors.addressLine1)}
                    aria-describedby={errors.addressLine1 ? 'err-addressLine1' : undefined}
                    className={`mt-2 min-h-[48px] w-full rounded-2xl border bg-pure-white px-4 text-sm text-ink-black placeholder:text-stone-accessible/75 focus:outline-none ${
                      errors.addressLine1
                        ? 'border-ink-black ring-1 ring-ink-black'
                        : 'border-hairline focus:border-ink-black'
                    }`}
                  />
                  {errors.addressLine1 && (
                    <p id="err-addressLine1" role="alert" className="mt-1.5 text-xs font-medium text-ink-black">
                      {errors.addressLine1}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="checkout-addressLine2" className="label-micro block text-ink-black">
                    Landmark / Locality (Optional)
                  </label>
                  <input
                    id="checkout-addressLine2"
                    type="text"
                    value={form.addressLine2}
                    onChange={handleChange('addressLine2')}
                    placeholder="Near Metro Gate 2"
                    className="mt-2 min-h-[48px] w-full rounded-2xl border border-hairline bg-pure-white px-4 text-sm text-ink-black placeholder:text-stone-accessible/75 focus:border-ink-black focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-city" className="label-micro block text-ink-black">
                    City *
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={handleChange('city')}
                    placeholder="New Delhi"
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? 'err-city' : undefined}
                    className={`mt-2 min-h-[48px] w-full rounded-2xl border bg-pure-white px-4 text-sm text-ink-black placeholder:text-stone-accessible/75 focus:outline-none ${
                      errors.city
                        ? 'border-ink-black ring-1 ring-ink-black'
                        : 'border-hairline focus:border-ink-black'
                    }`}
                  />
                  {errors.city && (
                    <p id="err-city" role="alert" className="mt-1.5 text-xs font-medium text-ink-black">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-pincode" className="label-micro block text-ink-black">
                    PIN Code *
                  </label>
                  <input
                    id="checkout-pincode"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={6}
                    value={form.pincode}
                    onChange={handleChange('pincode')}
                    placeholder="6-digit PIN code"
                    aria-invalid={Boolean(errors.pincode)}
                    aria-describedby={errors.pincode ? 'err-pincode' : undefined}
                    className={`mt-2 min-h-[48px] w-full rounded-2xl border bg-pure-white px-4 text-sm text-ink-black placeholder:text-stone-accessible/75 focus:outline-none ${
                      errors.pincode
                        ? 'border-ink-black ring-1 ring-ink-black'
                        : 'border-hairline focus:border-ink-black'
                    }`}
                  />
                  {errors.pincode && (
                    <p id="err-pincode" role="alert" className="mt-1.5 text-xs font-medium text-ink-black">
                      {errors.pincode}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="checkout-state" className="label-micro block text-ink-black">
                    State / Union Territory *
                  </label>
                  <select
                    id="checkout-state"
                    autoComplete="address-level1"
                    value={form.state}
                    onChange={handleChange('state')}
                    aria-invalid={Boolean(errors.state)}
                    aria-describedby={errors.state ? 'err-state' : undefined}
                    className={`mt-2 min-h-[48px] w-full rounded-2xl border bg-pure-white px-4 text-sm text-ink-black focus:outline-none ${
                      errors.state
                        ? 'border-ink-black ring-1 ring-ink-black'
                        : 'border-hairline focus:border-ink-black'
                    }`}
                  >
                    <option value="">Select state</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  {errors.state && (
                    <p id="err-state" role="alert" className="mt-1.5 text-xs font-medium text-ink-black">
                      {errors.state}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Active Payment Methods Only — #FFFFFF Card */}
            <div className="rounded-2xl border border-hairline bg-pure-white p-5 sm:p-7">
              <h2 className="font-display text-lg font-bold uppercase text-ink-black sm:text-xl">
                3. Payment Method
              </h2>

              <div role="radiogroup" aria-label="Select payment method" className="mt-4 space-y-3">
                {/* Razorpay — shown ONLY when active in backend .env */}
                {apiConfig.razorpay.enabled && (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selectedMethod === 'razorpay'}
                    onClick={() => {
                      setSelectedMethod('razorpay');
                      setPaymentError('');
                    }}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
                      selectedMethod === 'razorpay'
                        ? 'border-ink-black bg-ivory ring-1 ring-ink-black'
                        : 'border-hairline bg-pure-white hover:border-ink-black'
                    }`}
                  >
                    <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-ink-black" strokeWidth={1.8} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-bold text-ink-black">
                          Pay Online via Razorpay
                        </span>
                        {apiConfig.razorpay.mode === 'test' && (
                          <span className="rounded-full bg-sand px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-black">
                            Test Mode
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-stone-accessible">
                        UPI (GPay, PhonePe, Paytm), Debit/Credit Cards, and Net Banking.
                      </p>
                    </div>
                  </button>
                )}

                {/* Cash on Delivery — Enabled (Free COD) */}
                {apiConfig.cod.enabled && (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selectedMethod === 'cod'}
                    onClick={() => {
                      setSelectedMethod('cod');
                      setPaymentError('');
                    }}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
                      selectedMethod === 'cod'
                        ? 'border-ink-black bg-ivory ring-1 ring-ink-black'
                        : 'border-hairline bg-pure-white hover:border-ink-black'
                    }`}
                  >
                    <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-ink-black" strokeWidth={1.8} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-bold text-ink-black">
                          Cash on Delivery (COD)
                        </span>
                        <span className="rounded-full bg-sand px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-black">
                          {apiConfig.cod.fee === 0 ? 'Free • ₹0 Fee' : `₹${apiConfig.cod.fee} Fee`}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-stone-accessible">
                        Pay in cash or UPI when your order arrives at your doorstep.
                      </p>
                    </div>
                  </button>
                )}

                {/* WhatsApp Direct Order */}
                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedMethod === 'whatsapp'}
                  onClick={() => {
                    setSelectedMethod('whatsapp');
                    setPaymentError('');
                  }}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
                    selectedMethod === 'whatsapp'
                      ? 'border-ink-black bg-ivory ring-1 ring-ink-black'
                      : 'border-hairline bg-pure-white hover:border-ink-black'
                  }`}
                >
                  <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-ink-black" strokeWidth={1.8} />
                  <div className="min-w-0 flex-1">
                    <span className="font-display text-sm font-bold text-ink-black">
                      Confirm Order on WhatsApp
                    </span>
                    <p className="mt-1 text-xs text-stone-accessible">
                      Generate your order summary and send directly to HUMN on WhatsApp.
                    </p>
                  </div>
                </button>
              </div>

              {paymentError && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-2xl border border-ink-black bg-pure-white p-4 text-xs leading-relaxed text-ink-black"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{paymentError}</p>
                </div>
              )}

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  to="/shop"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink-black hover:opacity-75"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Continue Shopping</span>
                </Link>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-ink-black px-8 text-sm font-medium text-pure-white transition-opacity hover:opacity-90 disabled:opacity-60 sm:w-auto"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : selectedMethod === 'razorpay' ? (
                    <span>Pay Now • {formatINR(total)}</span>
                  ) : selectedMethod === 'cod' ? (
                    <span>Place Free COD Order • {formatINR(total)}</span>
                  ) : (
                    <span>Review WhatsApp Order • {formatINR(total)}</span>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Right: Live Order Summary — Ivory Panel */}
          <aside className="lg:col-span-5">
            <div className="rounded-2xl border border-hairline bg-ivory p-5 sm:p-7 lg:sticky lg:top-[92px]">
              <h2 className="font-display text-lg font-bold uppercase text-ink-black">
                Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)})
              </h2>

              <ul className="mt-5 divide-y divide-hairline">
                {cart.map((item) => (
                  <li key={item.key} className="flex gap-3.5 py-3.5 first:pt-0">
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-hairline bg-pure-white">
                      <img
                        src={item.image}
                        alt={item.altText}
                        width={64}
                        height={80}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="break-words font-display text-sm font-semibold leading-snug text-ink-black">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-stone-accessible">
                        {item.colorName} • Size {item.size} • Qty {item.quantity}
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-ink-black">
                        {formatINR(item.price * item.quantity)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-2 border-t border-hairline pt-4 text-sm">
                <div className="flex items-center justify-between text-stone-accessible">
                  <span>Subtotal (incl. GST)</span>
                  <span className="font-medium text-ink-black">{formatINR(cartSubtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-stone-accessible">
                  <span>Shipping</span>
                  <span className="font-medium text-ink-black">
                    {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                  </span>
                </div>
                {selectedMethod === 'cod' && (
                  <div className="flex items-center justify-between text-stone-accessible">
                    <span>Cash on Delivery</span>
                    <span className="font-medium text-ink-black">
                      {codFee === 0 ? 'FREE' : formatINR(codFee)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-hairline pt-3 font-display text-base font-bold text-ink-black">
                  <span>Total</span>
                  <span>{formatINR(total)}</span>
                </div>
              </div>

              <div className="mt-5 space-y-2 border-t border-hairline pt-4 text-xs text-stone-accessible">
                <p className="flex items-center gap-2">
                  <Truck className="h-4 w-4 shrink-0 text-ink-black" />
                  <span>
                    Free shipping above ₹{BRAND.freeShippingThreshold} (₹{BRAND.standardShippingFee}{' '}
                    below)
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 shrink-0 text-ink-black" />
                  <span>{BRAND.returnWindowDays}-Day Size Exchange</span>
                </p>
              </div>
            </div>
          </aside>
        </div>
        </div>
      </section>
    </PageTransition>
  );
}
