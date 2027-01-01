/** Resend HTTP API'si; ayrı bir SDK gerektirmez. */
export const isMailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);

export async function sendMail({ to, subject, text }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: process.env.MAIL_FROM, to, subject, text }),
  });
  if (!res.ok) {
    console.error('E-posta gönderilemedi:', res.status, await res.text());
    throw new Error('E-posta gönderilemedi');
  }
}
