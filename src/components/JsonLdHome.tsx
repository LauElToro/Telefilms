import { getLocale, getMessages } from 'next-intl/server';
import { getSiteUrl, SITE_NAME } from '@/lib/site';

type HomeMessages = {
  meta: { title: string; description: string };
};

export default async function JsonLdHome() {
  const locale = await getLocale();
  const messages = (await getMessages()) as unknown as HomeMessages;
  const base = getSiteUrl();
  const pageUrl = `${base}/${locale}`;
  const logoUrl = `${base}/diamond-films-logo.png`;
  const { title, description } = messages.meta;

  const graph = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${base}/#organization`,
      name: SITE_NAME,
      url: base,
      description,
      logo: {
        '@type': 'ImageObject',
        url: logoUrl,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${base}/#website`,
      name: SITE_NAME,
      url: base,
      description,
      inLanguage: locale,
      publisher: { '@id': `${base}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      isPartOf: { '@id': `${base}/#website` },
      about: { '@id': `${base}/#organization` },
      inLanguage: locale,
      dateModified: new Date().toISOString().slice(0, 10),
    },
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}
