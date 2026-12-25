class ResendApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ResendApiError';
    this.provider = 'resend';
    this.providerStatus = String(status || 'unknown');
    this.providerMessage = sanitizeProviderMessage(message);
  }
}

const sanitizeProviderMessage = (value) => String(value || 'Resend returned no error message.')
  .replace(/[\r\n\t]+/g, ' ')
  .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[email]')
  .replace(/\bre_[a-zA-Z0-9_-]+\b/g, '[redacted]')
  .slice(0, 240);

const getResendApiKey = () => {
  const apiKey = String(process.env.RESEND_API_KEY || '').trim();
  if (apiKey) return apiKey;
  const resendKey = String(process.env.SMTP_PASSWORD || '').trim();
  return /^re_\S+$/.test(resendKey) ? resendKey : '';
};

const sendResendEmail = async (message, fetchImpl = globalThis.fetch) => {
  const apiKey = getResendApiKey();
  if (!apiKey) throw new ResendApiError('not_configured', 'Resend API key is not configured.');
  if (typeof fetchImpl !== 'function') throw new ResendApiError('network_error', 'HTTPS fetch is unavailable.');

  let response;
  try {
    response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: message.from, to: [message.to], subject: message.subject, text: message.text, html: message.html }),
      signal: AbortSignal.timeout(10_000)
    });
  } catch (error) {
    throw new ResendApiError('network_error', error?.message || 'Could not reach Resend over HTTPS.');
  }

  let payload = {};
  try { payload = await response.json(); } catch { /* Provider may return an empty body. */ }
  if (!response.ok) {
    throw new ResendApiError(response.status, payload.message || payload.error || `Resend returned HTTP ${response.status}.`);
  }
  return payload;
};

module.exports = { ResendApiError, getResendApiKey, sanitizeProviderMessage, sendResendEmail };
