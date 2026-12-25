const { sendTestEmail, logEmailProviderFailure } = require('../services/orderEmail');

const validEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());

exports.sendTestEmail = async (req, res) => {
  const email = String(req.body?.email || '').trim();
  if (!validEmail(email)) return res.status(400).json({ success: false, error: 'Enter a valid test email address.' });
  try {
    await sendTestEmail(email);
    return res.json({ success: true, data: { message: 'Test email sent.' } });
  } catch (error) {
    const failure = logEmailProviderFailure('test email', error);
    return res.status(502).json({ success: false, error: failure.message, providerStatus: failure.status });
  }
};
