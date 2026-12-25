const { sendResendEmail, sanitizeProviderMessage } = require('./resendClient');

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const formatDate = (value) => {
  if (!value) return 'To be confirmed';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'To be confirmed';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
};

const statusLabel = (status) => ({
  pending: 'Order placed',
  paid: 'Payment verified',
  confirmed: 'Order confirmed',
  processing: 'Processing',
  packed: 'Packed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for delivery',
  'out for delivery': 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  failed: 'Payment failed'
}[String(status || '').toLowerCase()] || String(status || 'Order update'));

const getPublicUrl = (value, baseUrl) => {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (!baseUrl) return '';
  try { return new URL(raw, `${baseUrl.replace(/\/$/, '')}/`).toString(); }
  catch { return ''; }
};

const getPublicApiUrl = () => {
  const fallback = process.env.NODE_ENV === 'production'
    ? 'https://kyraa-backend.onrender.com'
    : 'http://localhost:5000';
  const configured = String(process.env.PUBLIC_API_URL || process.env.BACKEND_PUBLIC_URL || '').trim().replace(/\/+$/, '');
  if (!configured) return fallback;
  try {
    const host = new URL(configured).hostname.toLowerCase();
    if (process.env.NODE_ENV === 'production' && ['localhost', '127.0.0.1', '0.0.0.0'].includes(host)) return fallback;
  } catch {
    return fallback;
  }
  return configured;
};

const getItemImageUrl = (image) => {
  let value = String(image || '').trim();
  if (process.env.NODE_ENV === 'production' && /^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      if (['localhost', '127.0.0.1', '0.0.0.0'].includes(url.hostname.toLowerCase())) value = `${url.pathname}${url.search}`;
    } catch {}
  }
  return getPublicUrl(value, getPublicApiUrl());
};

const getAddressText = (address = {}) => [
  address.fullName,
  address.addressLine1,
  address.addressLine2,
  address.landmark,
  [address.city, address.state, address.pincode].filter(Boolean).join(', '),
  address.mobile ? `Mobile: ${address.mobile}` : ''
].filter(Boolean).join(', ');

const renderOrderEmail = (user, order, kind = 'confirmation') => {
  const orderId = String(order._id || order.id || '');
  const orderNumber = escapeHtml(orderId);
  const customerName = escapeHtml(user.fullName || 'Kyraa customer');
  const status = String(order.status || (kind === 'cancelled' ? 'cancelled' : 'confirmed')).toLowerCase();
  const label = statusLabel(kind === 'cancelled' ? 'cancelled' : status);
  const frontendUrl = String(process.env.FRONTEND_URL || 'https://www.kyraastyle.com').split(',')[0].trim().replace(/\/$/, '');
  const orderUrl = `${frontendUrl}/orders/${encodeURIComponent(orderId)}`;
  const items = Array.isArray(order.items) ? order.items : [];
  const totalQuantity = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const orderDate = formatDate(order.createdAt || order.milestones?.placed);
  const deliveryDate = formatDate(order.expectedDelivery || order.estimatedDelivery);
  const paymentMethod = ({ cashfree: 'Cashfree', razorpay: 'Razorpay', cod: 'Cash on Delivery' }[order.paymentMethod] || order.paymentMethod || 'Not available');
  const paymentStatus = ({ paid: 'Paid', pending: 'Pending', failed: 'Failed' }[order.paymentStatus] || order.paymentStatus || 'Pending');
  const addressText = getAddressText(order.addressSnapshot || {});
  const trackingId = String(order.trackingId || '').trim();
  const cancelReason = kind === 'cancelled' ? String(order.cancelReason || '').trim() : '';

  let heading = 'Your order is placed';
  let intro = 'Thank you for shopping with Kyraa Style. We have received your order and will keep you updated as it moves along.';
  let subject = `Order placed · #${orderId}`;
  if (kind === 'cancelled' || status === 'cancelled') {
    heading = 'Your order has been cancelled';
    intro = 'The cancellation has been recorded. Your order details are included below for reference.';
    subject = `Order cancelled · #${orderId}`;
  } else if (kind === 'status') {
    heading = `Order update: ${label}`;
    intro = status === 'delivered'
      ? 'Your order has been delivered. We hope you love your Kyraa Style pieces.'
      : `Your order status is now ${label.toLowerCase()}. We’ll continue to share updates as it progresses.`;
    subject = `${label} · Order #${orderId}`;
  } else if (status === 'paid') {
    intro = 'Your payment is verified and your order is placed. We’ll keep you updated as it progresses.';
  }

  const itemRowsHtml = items.map((item) => {
    const name = escapeHtml(item.name || 'Kyraa Style product');
    const imageUrl = getItemImageUrl(item.image);
    const imageCell = imageUrl
      ? `<img src="${escapeHtml(imageUrl)}" width="64" height="80" alt="${name}" style="display:block;width:64px;height:80px;object-fit:cover;border-radius:6px;background:#f6f1ed;">`
      : '<div style="width:64px;height:80px;border-radius:6px;background:#f6f1ed;"></div>';
    const details = `Size ${escapeHtml(item.size || '—')} · ${escapeHtml(item.color || '—')} · Qty ${Number(item.quantity || 0)}`;
    return `<tr><td style="padding:14px 0;border-bottom:1px solid #f0e8e3;vertical-align:middle;width:76px;">${imageCell}</td><td style="padding:14px 8px;border-bottom:1px solid #f0e8e3;vertical-align:middle;"><div style="font-size:14px;font-weight:600;color:#292321;line-height:1.45;">${name}</div><div style="margin-top:5px;font-size:12px;color:#756b67;">${details}</div><div style="margin-top:5px;font-size:12px;color:#756b67;">${money(item.unitPrice)} each</div></td><td style="padding:14px 0;border-bottom:1px solid #f0e8e3;vertical-align:middle;text-align:right;white-space:nowrap;font-size:13px;font-weight:600;color:#332621;">${money(item.lineTotal)}</td></tr>`;
  }).join('');

  const textItems = items.map((item) => `• ${item.name} — Size ${item.size}, ${item.color}, Qty ${item.quantity}; ${money(item.unitPrice)} each; line total ${money(item.lineTotal)}`).join('\n');
  const text = [
    `Hello ${user.fullName || 'Kyraa customer'},`, '', heading, intro, '',
    `Order #${orderId}`, `Order placed: ${orderDate}`, `Status: ${label}`,
    `Payment: ${paymentMethod} (${paymentStatus})`, `Expected delivery: ${deliveryDate}`,
    ...(trackingId ? [`Tracking ID: ${trackingId}`] : []),
    ...(cancelReason ? [`Cancellation reason: ${cancelReason}`] : []), '',
    'Items:', textItems || 'No item details available.', '',
    `Subtotal: ${money(order.subtotal)}`, `Shipping: ${money(order.shipping)}`,
    ...(Number(order.discount || 0) > 0 ? [`Discount${order.couponCode ? ` (${order.couponCode})` : ''}: −${money(order.discount)}`] : []),
    `Order total: ${money(order.total)}`, '', `Delivery address: ${addressText || 'Not available'}`,
    `View order: ${orderUrl}`
  ].join('\n');

  const cancellationBlock = cancelReason
    ? `<p style="margin:12px 0 0;color:#756b67;font-size:13px;"><strong style="color:#332621;">Reason:</strong> ${escapeHtml(cancelReason)}</p>`
    : '';
  const trackingBlock = trackingId
    ? `<tr><td style="padding:7px 0;color:#756b67;">Tracking ID</td><td style="padding:7px 0;text-align:right;color:#332621;font-weight:600;">${escapeHtml(trackingId)}</td></tr>`
    : '';
  const discountBlock = Number(order.discount || 0) > 0
    ? `<tr><td style="padding:7px 0;color:#756b67;">Discount${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ''}</td><td style="padding:7px 0;text-align:right;color:#24734b;">−${money(order.discount)}</td></tr>`
    : '';
  const address = escapeHtml(addressText || 'Not available');
  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#f7f4f1;font-family:Arial,Helvetica,sans-serif;color:#332621;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f7f4f1;padding:28px 12px;"><tr><td align="center"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#ffffff;border:1px solid #eadfd8;border-radius:14px;overflow:hidden;"><tr><td style="background:#6b1b2e;padding:22px 28px;color:#ffffff;"><div style="font-family:Georgia,serif;font-size:24px;letter-spacing:2px;">KYRAA STYLE</div><div style="margin-top:5px;font-size:11px;letter-spacing:2px;color:#f0d8c9;">ORDER UPDATE</div></td></tr><tr><td style="padding:26px 28px 12px;"><p style="margin:0 0 10px;font-size:14px;color:#756b67;">Hello ${customerName},</p><h1 style="margin:0;font-family:Georgia,serif;font-size:25px;font-weight:normal;color:#6b1b2e;">${escapeHtml(heading)}</h1><p style="margin:12px 0 0;font-size:14px;line-height:1.6;color:#5f5753;">${escapeHtml(intro)}</p>${cancellationBlock}</td></tr><tr><td style="padding:14px 28px 8px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #f0e8e3;border-radius:9px;background:#fdfbf9;"><tr><td style="padding:14px 16px;"><div style="font-size:11px;color:#8c6b3e;text-transform:uppercase;letter-spacing:1px;">Order number</div><div style="margin-top:4px;font-size:14px;font-weight:700;color:#332621;">#${orderNumber}</div></td><td style="padding:14px 16px;text-align:right;"><div style="font-size:11px;color:#8c6b3e;text-transform:uppercase;letter-spacing:1px;">Status</div><div style="margin-top:4px;font-size:14px;font-weight:700;color:#6b1b2e;">${escapeHtml(label)}</div></td></tr></table></td></tr><tr><td style="padding:12px 28px 0;"><h2 style="margin:0 0 2px;font-family:Georgia,serif;font-size:18px;font-weight:normal;color:#332621;">Your items</h2><table role="presentation" width="100%" cellspacing="0" cellpadding="0">${itemRowsHtml || '<tr><td style="padding:14px 0;color:#756b67;">No item details available.</td></tr>'}</table></td></tr><tr><td style="padding:14px 28px 0;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #f0e8e3;padding-top:8px;"><tr><td style="padding:7px 0;color:#756b67;">Items (${totalQuantity})</td><td style="padding:7px 0;text-align:right;color:#332621;">${money(order.subtotal)}</td></tr><tr><td style="padding:7px 0;color:#756b67;">Shipping</td><td style="padding:7px 0;text-align:right;color:#332621;">${money(order.shipping)}</td></tr>${discountBlock}<tr><td style="padding:12px 0;border-top:1px solid #f0e8e3;font-size:15px;font-weight:700;color:#332621;">Order total</td><td style="padding:12px 0;border-top:1px solid #f0e8e3;text-align:right;font-size:16px;font-weight:700;color:#6b1b2e;">${money(order.total)}</td></tr></table></td></tr><tr><td style="padding:16px 28px 0;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td style="padding:7px 0;color:#756b67;">Order placed</td><td style="padding:7px 0;text-align:right;color:#332621;">${escapeHtml(orderDate)}</td></tr><tr><td style="padding:7px 0;color:#756b67;">Payment</td><td style="padding:7px 0;text-align:right;color:#332621;">${escapeHtml(paymentMethod)} · ${escapeHtml(paymentStatus)}</td></tr><tr><td style="padding:7px 0;color:#756b67;">Expected delivery</td><td style="padding:7px 0;text-align:right;color:#332621;">${escapeHtml(deliveryDate)}</td></tr>${trackingBlock}</table></td></tr><tr><td style="padding:16px 28px 0;"><div style="font-size:11px;color:#8c6b3e;text-transform:uppercase;letter-spacing:1px;">Delivery address</div><p style="margin:7px 0 0;font-size:13px;line-height:1.55;color:#5f5753;">${address}</p></td></tr><tr><td style="padding:24px 28px 28px;text-align:center;"><a href="${escapeHtml(orderUrl)}" style="display:inline-block;padding:13px 22px;border-radius:6px;background:#6b1b2e;color:#ffffff;text-decoration:none;font-size:13px;font-weight:700;">View / track your order</a><p style="margin:18px 0 0;font-size:11px;line-height:1.5;color:#928781;">Thank you for choosing Kyraa Style.</p></td></tr></table></td></tr></table></body></html>`;

  return { subject, text, html };
};

const sendOrderEmail = async (user, order, kind) => {
  if (!user?.email) throw Object.assign(new Error('Customer email is missing.'), { providerStatus: 'invalid_recipient', providerMessage: 'Customer email is missing.' });
  const message = renderOrderEmail(user, order, kind);
  await sendResendEmail({
    from: process.env.EMAIL_FROM || 'Kyraa Style <orders@mail.kyraastyle.com>',
    to: user.email,
    subject: `Kyraa Style ${message.subject}`,
    text: message.text,
    html: message.html
  });
  return true;
};

exports.sendOrderConfirmation = async (user, order) => sendOrderEmail(user, order, 'confirmation');

exports.sendOrderStatusUpdate = async (user, order) => {
  try {
    return await sendOrderEmail(user, order, order?.status === 'cancelled' ? 'cancelled' : 'status');
  } catch (error) {
    exports.logEmailProviderFailure(`status update order=${String(order?._id || 'unknown')}`, error);
    return false;
  }
};

exports.sendPasswordReset = async (user, resetUrl) => {
  if (!user?.email) throw Object.assign(new Error('Customer email is missing.'), { providerStatus: 'invalid_recipient', providerMessage: 'Customer email is missing.' });
  await sendResendEmail({
    from: process.env.EMAIL_FROM || 'Kyraa Style <orders@mail.kyraastyle.com>',
    to: user.email,
    subject: 'Reset your Kyraa password',
    text: `Hello ${user.fullName},\n\nUse this link to reset your Kyraa password. It expires in 30 minutes:\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
    html: `<p>Hello ${escapeHtml(user.fullName)},</p><p>Use this link to reset your Kyraa password. It expires in 30 minutes:</p><p><a href="${escapeHtml(resetUrl)}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`
  });
  return true;
};

exports.sendTestEmail = async (email) => {
  const from = String(process.env.EMAIL_FROM || 'Kyraa Style <orders@mail.kyraastyle.com>').trim();
  await sendResendEmail({
    from,
    to: email,
    subject: 'Kyraa Style email delivery test',
    text: 'This test confirms that Kyraa Style can send email through Resend.',
    html: '<p>This test confirms that Kyraa Style can send email through Resend.</p>'
  });
  return true;
};

exports.logEmailProviderFailure = (context, error) => {
  const status = error?.providerStatus || error?.statusCode || 'network_error';
  const message = sanitizeProviderMessage(error?.providerMessage || error?.message || 'Email delivery failed.');
  console.error(`[Order email] ${context} provider=resend status=${status} message=${message}`);
  return { status: String(status), message };
};

exports.renderOrderEmail = renderOrderEmail;
