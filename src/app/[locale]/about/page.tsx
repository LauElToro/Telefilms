import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import Footer from '@/components/Footer';
import InnerLayout from '@/components/InnerLayout';
import { PAGE_SHELL } from '@/constants/layout';
import { getSiteUrl, SITE_NAME } from '@/lib/site';
import { cmsGetSiteSettings } from '@/lib/cms/siteSettings';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: `Quiénes somos | ${SITE_NAME}`,
    description: 'Diamond Films: quiénes somos y cómo contactarnos.',
    alternates: { canonical: `/${locale}/about` },
  };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const settings = await cmsGetSiteSettings(locale);
  const social = Object.entries(settings.social).filter(([, url]) => url);

  return (
    <InnerLayout footer={<Footer />}>
      <main className={`${PAGE_SHELL} py-28`}>
        <h1 className="text-3xl font-semibold tracking-tight">Quiénes somos</h1>
        <p className="mt-6 max-w-2xl whitespace-pre-line text-white/75">
          {settings.aboutBody ||
            'Diamond Films es el distribuidor de cine independiente más importante en Latinoamérica, con presencia regional y en España.'}
        </p>
        {settings.contactPhone ? (
          <p className="mt-6 text-white/80">Tel: {settings.contactPhone}</p>
        ) : null}
        <p className="mt-2 text-white/80">
          <a className="underline" href={`mailto:${settings.contactEmail}`}>
            {settings.contactEmail}
          </a>
        </p>
        {social.length ? (
          <ul className="mt-8 flex flex-wrap gap-4 text-sm uppercase tracking-wider text-white/70">
            {social.map(([name, url]) => (
              <li key={name}>
                <a href={url} target="_blank" rel="noreferrer" className="hover:text-white">
                  {name}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </main>
    </InnerLayout>
  );
}
