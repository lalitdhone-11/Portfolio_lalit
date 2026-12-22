import { Resend } from 'resend';
import { env } from '../config/env.js';

export function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatIstTimestamp(dateInput = new Date()) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return `${new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)} IST`;
}

export function getEmailConfig() {
  const apiKey = (process.env.RESEND_API_KEY ?? env.RESEND_API_KEY ?? '').trim();
  const toEmail = (
    process.env.CONTACT_NOTIFICATION_EMAIL ??
    env.CONTACT_NOTIFICATION_EMAIL ??
    ''
  ).trim();
  const fromEmail = (
    process.env.CONTACT_FROM_EMAIL ??
    env.CONTACT_FROM_EMAIL ??
    ''
  ).trim();
  const clientBase = (env.CLIENT_URL[0] || 'http://localhost:5173').replace(/\/+$/, '');

  return {
    apiKey,
    toEmail,
    fromEmail,
    adminMessagesUrl: `${clientBase}/admin/messages`,
    configured: Boolean(apiKey && toEmail && fromEmail),
  };
}

export function buildContactNotificationEmail(message, { adminMessagesUrl }) {
  const safeName = escapeHtml(message.name);
  const safeEmail = escapeHtml(message.email);
  const safeSubject = escapeHtml(message.subject);
  const safeBody = escapeHtml(message.message).replace(/\r?\n/g, '<br />');
  const safeAdminUrl = escapeHtml(adminMessagesUrl);
  const timestampIst = formatIstTimestamp(message.createdAt || new Date());

  const subject = `New Portfolio Contact Message – ${String(message.name || '').trim()}`;

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:24px;background-color:#10131a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#e1e2ec;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#191b23;border:1px solid #424754;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:24px 28px;border-bottom:1px solid #424754;background-color:#0b0e15;">
          <p style="margin:0 0 6px 0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#adc6ff;">Portfolio Contact Notification</p>
          <h1 style="margin:0;font-size:20px;font-weight:600;color:#e1e2ec;">New message from ${safeName}</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px 28px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:20px;">
            <tr>
              <td style="padding:6px 0;width:110px;font-size:13px;color:#8c909f;vertical-align:top;">Name</td>
              <td style="padding:6px 0;font-size:14px;color:#e1e2ec;">${safeName}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-size:13px;color:#8c909f;vertical-align:top;">Email</td>
              <td style="padding:6px 0;font-size:14px;"><a href="mailto:${safeEmail}" style="color:#adc6ff;text-decoration:none;">${safeEmail}</a></td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-size:13px;color:#8c909f;vertical-align:top;">Subject</td>
              <td style="padding:6px 0;font-size:14px;color:#e1e2ec;">${safeSubject}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-size:13px;color:#8c909f;vertical-align:top;">Received</td>
              <td style="padding:6px 0;font-size:14px;color:#c2c6d6;">${escapeHtml(timestampIst)}</td>
            </tr>
          </table>

          <div style="padding:16px;border-radius:8px;background-color:#0b0e15;border:1px solid #424754;">
            <p style="margin:0 0 8px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:#8c909f;">Message</p>
            <p style="margin:0;font-size:14px;line-height:1.6;color:#e1e2ec;">${safeBody}</p>
          </div>

          <div style="margin-top:24px;">
            <a href="${safeAdminUrl}" style="display:inline-block;padding:10px 20px;border-radius:8px;background-color:#4d8eff;color:#001c46;font-size:14px;font-weight:600;text-decoration:none;">Open Admin Messages</a>
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 28px;border-top:1px solid #424754;background-color:#0b0e15;font-size:12px;color:#8c909f;">
          Sent automatically after saving the submission to MongoDB.
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    'New Portfolio Contact Message',
    '',
    `Name: ${message.name}`,
    `Email: ${message.email}`,
    `Subject: ${message.subject}`,
    `Received: ${timestampIst}`,
    '',
    'Message:',
    String(message.message || ''),
    '',
    `Open Admin Messages: ${adminMessagesUrl}`,
  ].join('\n');

  return { subject, html, text };
}

export async function sendContactNotificationEmail(message, { resendClient } = {}) {
  const config = getEmailConfig();

  if (!config.configured && !resendClient) {
    console.warn('[email] Contact notification skipped: Resend environment variables not configured.');
    return { sent: false, skipped: true, reason: 'email_not_configured' };
  }

  const emailContent = buildContactNotificationEmail(message, {
    adminMessagesUrl: config.adminMessagesUrl,
  });

  try {
    const client = resendClient || new Resend(config.apiKey);
    const result = await client.emails.send({
      from: config.fromEmail,
      to: [config.toEmail],
      replyTo: message.email,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
    });

    if (result?.error) {
      console.error('[email] Contact notification delivery rejected by provider.');
      return { sent: false, error: true };
    }

    return { sent: true, id: result?.data?.id || null };
  } catch {
    // Log safely without exposing API secrets or personal message contents
    console.error('[email] Contact notification failed due to a delivery error.');
    return { sent: false, error: true };
  }
}
