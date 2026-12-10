import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import {
  calculateAuthoritativeOrder,
  validateCustomerAndAddress,
  normalizeIndianPhone,
} from './pricing.js';
import {
  isSmtpConfigured,
  sendOrderConfirmationEmail,
  sendContactEmail,
} from './mailer.js';
import { saveOrder, findOrderById, saveInquiry } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');

const app = express();
app.use(express.json({ limit: '100kb' }));

function getPaymentConfig() {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const razorpayEnabled = Boolean(keyId && keySecret);
  const razorpayMode = !razorpayEnabled
    ? 'unconfigured'
    : keyId.startsWith('rzp_test_')
      ? 'test'
      : 'live';

  const codEnabled = process.env.COD_ENABLED !== 'false';
  const codFee = Math.max(0, Number(process.env.COD_FEE || 0) || 0);

  return {
    razorpay: {
      enabled: razorpayEnabled,
      mode: razorpayMode,
      keyId: razorpayEnabled ? keyId : null,
    },
    cod: {
      enabled: codEnabled,
      fee: codFee,
    },
    email: {
      enabled: isSmtpConfigured(),
    },
  };
}

function generateOrderId() {
  return `HUMN-${crypto.randomInt(100000, 999999)}`;
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// Live storefront capability config (never exposes secrets)
app.get('/api/config', (_req, res) => {
  res.json(getPaymentConfig());
});

// Create Razorpay order (server-side authoritative pricing)
app.post('/api/payments/create-order', async (req, res) => {
  const config = getPaymentConfig();
  if (!config.razorpay.enabled) {
    return res.status(503).json({
      error: 'Razorpay is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.',
    });
  }

  const customerCheck = validateCustomerAndAddress(req.body?.customer);
  if (!customerCheck.valid) {
    return res.status(400).json({ error: 'Invalid checkout details.', fieldErrors: customerCheck.errors });
  }

  const priced = calculateAuthoritativeOrder(req.body?.items, { codFee: 0 });
  if (!priced.valid) {
    return res.status(400).json({ error: priced.error });
  }

  const orderId = generateOrderId();
  const keyId = process.env.RAZORPAY_KEY_ID.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET.trim();
  const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;

  try {
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: priced.amountPaise,
        currency: 'INR',
        receipt: orderId,
        notes: {
          orderId,
          customerName: customerCheck.normalized.fullName,
          customerEmail: customerCheck.normalized.email,
          customerPhone: customerCheck.normalized.phone,
        },
      }),
    });

    const rzpData = await rzpRes.json();
    if (!rzpRes.ok || !rzpData?.id) {
      return res.status(502).json({
        error: rzpData?.error?.description || 'Failed to create Razorpay order.',
      });
    }

    saveOrder({
      orderId,
      razorpayOrderId: rzpData.id,
      status: 'pending_payment',
      paymentMode: config.razorpay.mode,
      paymentMethod:
        config.razorpay.mode === 'test'
          ? 'Razorpay Online (Test Mode)'
          : 'Razorpay Online (UPI / Card / NetBanking)',
      createdAt: new Date().toISOString(),
      items: priced.items,
      subtotal: priced.subtotal,
      shippingFee: priced.shippingFee,
      codFee: 0,
      total: priced.total,
      customer: customerCheck.normalized,
    });

    return res.json({
      orderId,
      razorpayOrderId: rzpData.id,
      amount: priced.amountPaise,
      currency: 'INR',
      keyId,
      mode: config.razorpay.mode,
    });
  } catch (err) {
    console.error('[Razorpay Create Order Error]', err);
    return res.status(502).json({
      error: 'Unable to reach Razorpay API. Please try again or choose Free Cash on Delivery.',
    });
  }
});

// Verify Razorpay cryptographic signature (HMAC-SHA256)
app.post('/api/payments/verify', async (req, res) => {
  const config = getPaymentConfig();
  if (!config.razorpay.enabled) {
    return res.status(503).json({ verified: false, error: 'Razorpay is not configured.' });
  }

  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ verified: false, error: 'Missing payment verification fields.' });
  }

  const existingOrder = findOrderById(orderId);
  if (!existingOrder || existingOrder.razorpayOrderId !== razorpay_order_id) {
    return res.status(404).json({ verified: false, error: 'Matching pending order not found.' });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET.trim();
  const expectedSig = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  const providedBuf = Buffer.from(String(razorpay_signature), 'utf8');
  const isValid =
    expectedBuf.length === providedBuf.length && crypto.timingSafeEqual(expectedBuf, providedBuf);

  if (!isValid) {
    saveOrder({
      ...existingOrder,
      status: 'payment_failed',
      failureReason: 'Invalid Razorpay signature',
      updatedAt: new Date().toISOString(),
    });
    return res.status(400).json({
      verified: false,
      error: 'Payment verification failed (signature mismatch).',
    });
  }

  const confirmedOrder = {
    ...existingOrder,
    status: 'paid',
    razorpayPaymentId: razorpay_payment_id,
    paidAt: new Date().toISOString(),
  };

  const emailStatus = await sendOrderConfirmationEmail(confirmedOrder);
  confirmedOrder.emailStatus = emailStatus;
  saveOrder(confirmedOrder);

  return res.json({
    verified: true,
    order: confirmedOrder,
    emailStatus,
  });
});

// Record failed or cancelled Razorpay attempt
app.post('/api/payments/failure', (req, res) => {
  const { orderId, code, description, reason } = req.body || {};
  if (orderId) {
    const existing = findOrderById(orderId);
    if (existing && existing.status !== 'paid') {
      saveOrder({
        ...existing,
        status: 'payment_failed',
        failureCode: code || null,
        failureReason: description || reason || 'Payment cancelled or failed',
        updatedAt: new Date().toISOString(),
      });
    }
  }
  return res.json({ recorded: true });
});

// Place Cash on Delivery (Free COD) order
app.post('/api/orders/cod', async (req, res) => {
  const config = getPaymentConfig();
  if (!config.cod.enabled) {
    return res.status(403).json({ error: 'Cash on Delivery is currently disabled.' });
  }

  const customerCheck = validateCustomerAndAddress(req.body?.customer);
  if (!customerCheck.valid) {
    return res.status(400).json({ error: 'Invalid checkout details.', fieldErrors: customerCheck.errors });
  }

  const priced = calculateAuthoritativeOrder(req.body?.items, { codFee: config.cod.fee });
  if (!priced.valid) {
    return res.status(400).json({ error: priced.error });
  }

  const orderId = generateOrderId();
  const order = {
    orderId,
    status: 'confirmed_cod',
    paymentMethod: config.cod.fee === 0 ? 'Cash on Delivery (Free COD)' : `Cash on Delivery (₹${config.cod.fee} fee)`,
    createdAt: new Date().toISOString(),
    items: priced.items,
    subtotal: priced.subtotal,
    shippingFee: priced.shippingFee,
    codFee: priced.codFee,
    total: priced.total,
    customer: customerCheck.normalized,
  };

  const emailStatus = await sendOrderConfirmationEmail(order);
  order.emailStatus = emailStatus;
  saveOrder(order);

  return res.status(201).json({
    ok: true,
    order,
    emailStatus,
  });
});

// Contact form endpoint (SMTP / Nodemailer)
app.post('/api/contact', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim();
  const phone = normalizeIndianPhone(req.body?.phone || '');
  const message = String(req.body?.message || '').trim();

  const fieldErrors = {};
  if (name.length < 2) fieldErrors.name = 'Please enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors.email = 'Please enter a valid email address.';
  if (!/^[6-9]\d{9}$/.test(phone)) {
    fieldErrors.phone = 'Please enter a valid 10-digit Indian phone / WhatsApp number.';
  }
  if (message.length < 10) {
    fieldErrors.message = 'Please share at least 10 characters so we can help quickly.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return res.status(400).json({ error: 'Please fix the highlighted fields.', fieldErrors });
  }

  const inquiry = {
    id: `INQ-${crypto.randomInt(100000, 999999)}`,
    name,
    email,
    phone: `+91 ${phone}`,
    message,
    createdAt: new Date().toISOString(),
  };

  const emailStatus = await sendContactEmail(inquiry);
  inquiry.emailStatus = emailStatus;
  saveInquiry(inquiry);

  return res.status(201).json({
    ok: true,
    inquiryId: inquiry.id,
    emailSent: emailStatus.sent,
    emailReason: emailStatus.reason || null,
  });
});

// Optionally serve built SPA in production mode
if (process.env.SERVE_STATIC === 'true' && fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = Number(process.env.API_PORT || 713);
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, '0.0.0.0', () => {
    const cfg = getPaymentConfig();
    console.log(
      `[HUMN API] Listening on http://0.0.0.0:${PORT} | Razorpay: ${cfg.razorpay.mode} | COD: ${cfg.cod.enabled ? `enabled (₹${cfg.cod.fee})` : 'disabled'} | SMTP: ${cfg.email.enabled ? 'configured' : 'not configured'}`
    );
  });
}

export default app;
