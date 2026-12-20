const nodemailer = require('nodemailer');

let transporter;

const getTransporter = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
      }
    });
  }
  return transporter;
};

exports.sendOrderConfirmation = async (user, order) => {
  const mailer = getTransporter();
  if (!mailer) {
    console.warn('[Order email] SMTP is not configured; confirmation email was not sent.');
    return false;
  }

  const itemRows = order.items
    .map((item) => `${item.quantity} × ${item.name} (${item.size}, ${item.color}) — ₹${item.lineTotal.toLocaleString('en-IN')}`)
    .join('\n');
  const mobile = String(user.mobile || order.addressSnapshot?.mobile || '').trim();
  await mailer.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to: user.email,
    subject: `Kyraastyle order confirmation — ${order._id}`,
    text: [
      `Hello ${user.fullName},`,
      '',
      `Thank you for your order ${order._id}.`,
      `Order total: ₹${order.total.toLocaleString('en-IN')}`,
      `Payment status: ${order.paymentStatus}`,
      '',
      'Items:',
      itemRows,
      '',
      'Delivery address:',
      `${order.addressSnapshot.fullName}, ${order.addressSnapshot.addressLine1}, ${order.addressSnapshot.city}, ${order.addressSnapshot.state} ${order.addressSnapshot.pincode}`,
      ...(mobile ? [`Mobile: ${mobile}`] : [])
    ].join('\n')
  });
  return true;
};

exports.sendPasswordReset = async (user, resetUrl) => {
  const mailer = getTransporter();
  if (!mailer) return false;
  await mailer.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to: user.email,
    subject: 'Reset your Kyraa password',
    text: `Hello ${user.fullName},\n\nUse this link to reset your Kyraa password. It expires in 30 minutes:\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`
  });
  return true;
};
