import { NextRequest, NextResponse } from 'next/server';
import { COUNTRY_LABELS, isCountryCode } from '@/lib/countries';
import { cmsGetSiteSettings } from '@/lib/cms/siteSettings';
import { getPrisma } from '@/lib/prisma';
import { utmFromBody } from '@/lib/utm';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const country = String(body.country ?? '').trim().toUpperCase();
  const age = Math.round(Number(body.age));

  if (!name || !email.includes('@') || !isCountryCode(country) || !Number.isFinite(age) || age < 1 || age > 120) {
    return NextResponse.json({ error: 'invalid_fields' }, { status: 400 });
  }

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'database_unconfigured' }, { status: 503 });

  const utm = utmFromBody(body.utm);
  const lead = await prisma.newsletterLead.create({
    data: {
      name,
      email,
      country,
      age,
      utmSource: utm?.source ?? null,
      utmMedium: utm?.medium ?? null,
      utmCampaign: utm?.campaign ?? null,
    },
  });

  const settings = await cmsGetSiteSettings(country);
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_EMAIL_TO?.trim() || settings.contactEmail;
  if (apiKey && to) {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL?.trim() || 'Diamond Films <onboarding@resend.dev>',
        to: [to],
        subject: `[Diamond Films — newsletter] ${name}`,
        html: `<p><strong>Nombre:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>País:</strong> ${COUNTRY_LABELS[country]}</p><p><strong>Edad:</strong> ${age}</p>${utm ? `<p><strong>Campaña:</strong> ${escapeHtml([utm.source, utm.medium, utm.campaign].filter(Boolean).join(' / '))}</p>` : ''}`,
      }),
    }).catch(() => {});
  }

  return NextResponse.json({ ok: true, id: lead.id });
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
