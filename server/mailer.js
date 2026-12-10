import nodemailer from 'nodemailer';

function formatINR(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

function createTransporter() {
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === 'true'
      : port === 465;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST.trim(),
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER.trim(),
      pass: process.env.SMTP_PASS.trim(),
    },
  });
}

function getStoreEmail() {
  return (process.env.STORE_EMAIL || 'hello@thehumn.in').trim();
}

function getFromAddress() {
  return (process.env.SMTP_FROM || `HUMN <${process.env.SMTP_USER || getStoreEmail()}>`).trim();
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sendOrderConfirmationEmail(order) {
  if (!isSmtpConfigured()) {
    return {
      sent: false,
      reason: 'SMTP credentials are not configured in .env yet.',
    };
  }

  try {
    const transporter = createTransporter();
    const storeEmail = getStoreEmail();
    const from = getFromAddress();

    const itemRowsHtml = order.items
      .map(
        (item) => `
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #E2E2DF;">
              <strong>${escapeHtml(item.name)}</strong><br />
              <span style="color:#595956;font-size:12px;">${escapeHtml(item.colorName)} • Size ${escapeHtml(item.size)} • Qty ${item.quantity}</span>
            </td>
            <td style="padding:10px 0;border-bottom:1px solid #E2E2DF;text-align:right;font-weight:600;">
              ${formatINR(item.price * item.quantity)}
            </td>
          </tr>`
      )
      .join('');

    const itemLinesText = order.items
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.name} (${item.colorName}, Size ${item.size}) x${item.quantity} — ${formatINR(
            item.price * item.quantity
          )}`
      )
      .join('\n');

    const subject = `HUMN Order Confirmed — #${order.orderId}`;
    const text = [
      `Thank you for your order with HUMN!`,
      ``,
      `Order ID: ${order.orderId}`,
      `Payment Method: ${order.paymentMethod}`,
      order.razorpayPaymentId ? `Payment ID: ${order.razorpayPaymentId}` : null,
      ``,
      `Items:`,
      itemLinesText,
      ``,
      `Subtotal: ${formatINR(order.subtotal)}`,
      `Shipping: ${order.shippingFee === 0 ? 'FREE' : formatINR(order.shippingFee)}`,
      `Total: ${formatINR(order.total)}`,
      ``,
      `Shipping Address:`,
      `${order.customer.fullName}`,
      `${order.customer.address}`,
      `Phone: ${order.customer.phone}`,
      ``,
      `Questions? WhatsApp us at +91 93115 10620 or reply to ${storeEmail}.`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    const html = `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0E0E0E;background:#FFFFFF;padding:24px;border:1px solid #E2E2DF;border-radius:16px;">
        <p style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#595956;margin:0;">HUMN — Wear What You Believe In</p>
        <h1 style="font-size:24px;margin:8px 0 4px;">Order Confirmed (#${escapeHtml(order.orderId)})</h1>
        <p style="font-size:14px;color:#595956;margin:0 0 20px;">
          Payment Method: <strong style="color:#0E0E0E;">${escapeHtml(order.paymentMethod)}</strong>
          ${order.razorpayPaymentId ? `<br />Payment ID: <strong style="color:#0E0E0E;">${escapeHtml(order.razorpayPaymentId)}</strong>` : ''}
        </p>

        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          ${itemRowsHtml}
        </table>

        <div style="margin-top:16px;font-size:14px;">
          <p style="margin:4px 0;">Subtotal: <strong>${formatINR(order.subtotal)}</strong></p>
          <p style="margin:4px 0;">Shipping: <strong>${order.shippingFee === 0 ? 'FREE' : formatINR(order.shippingFee)}</strong></p>
          <p style="margin:8px 0 0;font-size:16px;">Total: <strong>${formatINR(order.total)}</strong></p>
        </div>

        <div style="margin-top:20px;padding-top:16px;border-top:1px solid #E2E2DF;font-size:13px;color:#595956;">
          <p style="margin:0 0 4px;font-weight:600;color:#0E0E0E;">Shipping Address</p>
          <p style="margin:0;">${escapeHtml(order.customer.fullName)}<br />${escapeHtml(order.customer.address)}<br />${escapeHtml(order.customer.phone)}</p>
        </div>
      </div>
    `;

    // Send to customer + copy to store inbox
    await Promise.all([
      transporter.sendMail({
        from,
        to: order.customer.email,
        replyTo: storeEmail,
        subject,
        text,
        html,
      }),
      transporter.sendMail({
        from,
        to: storeEmail,
        replyTo: order.customer.email,
        subject: `[New HUMN Order] #${order.orderId} — ${formatINR(order.total)} (${order.paymentMethod})`,
        text,
        html,
      }),
    ]);

    return { sent: true };
  } catch (err) {
    console.error('[HUMN Mailer] Failed to send order confirmation email:', err.message);
    return {
      sent: false,
      reason: `SMTP send failed: ${err.message}`,
    };
  }
}

export async function sendContactEmail({ name, email, phone, message }) {
  if (!isSmtpConfigured()) {
    return {
      sent: false,
      reason: 'SMTP credentials are not configured in .env yet.',
    };
  }

  try {
    const transporter = createTransporter();
    const storeEmail = getStoreEmail();
    const from = getFromAddress();

    const text = [
      `New Contact Form Inquiry — HUMN`,
      ``,
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone / WhatsApp: ${phone}`,
      ``,
      `Message:`,
      message,
    ].join('\n');

    const html = `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0E0E0E;background:#FFFFFF;padding:24px;border:1px solid #E2E2DF;border-radius:16px;">
        <p style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#595956;margin:0;">HUMN Website Inquiry</p>
        <h2 style="font-size:20px;margin:8px 0 16px;">New message from ${escapeHtml(name)}</h2>
        <p style="font-size:14px;margin:4px 0;"><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p style="font-size:14px;margin:4px 0;"><strong>Phone / WhatsApp:</strong> ${escapeHtml(phone)}</p>
        <div style="margin-top:16px;padding:16px;background:#F3F3F2;border-radius:12px;font-size:14px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(message)}</div>
      </div>
    `;

    await transporter.sendMail({
      from,
      to: storeEmail,
      replyTo: email,
      subject: `[HUMN Contact] Message from ${name}`,
      text,
      html,
    });

    return { sent: true };
  } catch (err) {
    console.error('[HUMN Mailer] Failed to send contact email:', err.message);
    return {
      sent: false,
      reason: `SMTP send failed: ${err.message}`,
    };
  }
}
