const sendEmailLoginCode = async (email, code) => {
  const apiKey = String(process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) {
    if (process.env.NODE_ENV === 'development') {
      console.info(`[Auth email] Development sign-in code for ${email}: ${code}`);
      return true;
    }
    return false;
  }

  const from = String(process.env.EMAIL_FROM || 'Kyraa Style <orders@mail.kyraastyle.com>').trim();
  const safeEmail = String(email).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  const safeCode = String(code).replace(/[^0-9]/g, '');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [email],
      subject: 'Your Kyraa Style sign-in code',
      text: `Your Kyraa Style sign-in code is ${safeCode}. It expires in 10 minutes. If you did not request this code, you can ignore this email.`,
      html: `<div style="margin:0;padding:32px 12px;background:#f7f4f1;font-family:Arial,Helvetica,sans-serif;color:#332621;"><div style="max-width:480px;margin:0 auto;padding:28px;border:1px solid #eadfd8;border-radius:14px;background:#fff;"><div style="font-family:Georgia,serif;font-size:24px;letter-spacing:2px;color:#5e1628;">KYRAA STYLE</div><p style="margin:20px 0 8px;color:#756b67;">Your sign-in code for ${safeEmail}</p><div style="margin:16px 0;padding:16px;border-radius:10px;background:#f3e8e4;color:#5e1628;text-align:center;font-size:30px;font-weight:700;letter-spacing:8px;">${safeCode}</div><p style="margin:0;color:#756b67;font-size:13px;line-height:1.6;">This code expires in 10 minutes. If you did not request it, you can ignore this email.</p></div></div>`
    })
  });
  if (!response.ok) throw new Error('Resend could not deliver the sign-in code.');
  return true;
};

module.exports = { sendEmailLoginCode };
