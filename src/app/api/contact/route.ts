import { NextRequest, NextResponse } from 'next/server';
import {
  getContactEmailLabels,
  parseContactLocale,
} from '@/lib/contactEmailLocale';
import { cmsGetSiteSettings } from '@/lib/cms/siteSettings';

const MAX_FILE_BYTES = 5 * 1024 * 1024;

const ALLOWED_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'application/pdf',
]);

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.RESEND_API_KEY;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: 'invalid_form' }, { status: 400 });
  }

  let to = process.env.CONTACT_EMAIL_TO?.trim();
  if (!to) {
    const country = String(formData.get('country') ?? '').trim();
    const settings = await cmsGetSiteSettings(country || undefined);
    to = settings.contactEmail?.trim() || undefined;
  }

  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const subject = String(formData.get('subject') ?? '').trim();
  const message = String(formData.get('message') ?? '').trim();
  const locale = parseContactLocale(String(formData.get('locale') ?? ''));
  const labels = getContactEmailLabels(locale);
  const file = formData.get('attachment');

  if (!name || !email || !subject || !message) {
    return NextResponse.json({ error: 'missing_fields' }, { status: 400 });
  }

  if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email)) {
    return NextResponse.json({ error: 'invalid_email' }, { status: 400 });
  }

  if (name.length > 200 || email.length > 200 || subject.length > 300 || message.length > 20_000) {
    return NextResponse.json({ error: 'too_long' }, { status: 400 });
  }

  let attachment:
    | {
        filename: string;
        content: string;
      }
    | undefined;

  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: 'file_too_large' }, { status: 400 });
    }
    const mime = (file.type || '').toLowerCase();
    if (!ALLOWED_MIME.has(mime)) {
      return NextResponse.json({ error: 'file_type' }, { status: 400 });
    }
    const raw = file.name.replace(/[^\w.\-()+ ]/g, '_').slice(0, 120);
    const filename = raw || labels.defaultAttachmentName;
    const buf = Buffer.from(await file.arrayBuffer());
    attachment = {
      filename,
      content: buf.toString('base64'),
    };
  }

  if (!apiKey || !to) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }

  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    'Diamond Films <onboarding@resend.dev>';

  const html = `<p><strong>${escapeHtml(labels.htmlName)}:</strong> ${escapeHtml(name)}</p>
<p><strong>${escapeHtml(labels.htmlEmail)}:</strong> ${escapeHtml(email)}</p>
<p><strong>${escapeHtml(labels.htmlSubject)}:</strong> ${escapeHtml(subject)}</p>
<hr />
<p style="white-space:pre-wrap;font-family:system-ui,sans-serif">${escapeHtml(message)}</p>`;

  const payload: Record<string, unknown> = {
    from,
    to: [to],
    reply_to: email,
    subject: `${labels.emailSubjectPrefix} ${subject}`,
    html,
  };

  if (attachment) {
    payload.attachments = [
      { filename: attachment.filename, content: attachment.content },
    ];
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    console.error('[contact] Resend error', res.status, detail);
    return NextResponse.json({ error: 'send_failed' }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
