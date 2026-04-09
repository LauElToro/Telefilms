import { getSiteUrl, SITE_NAME, SITE_DESCRIPTION, SITE_TITLE } from '@/lib/site';
import { FAQ_ITEMS } from '@/lib/faq-seo';

export default function JsonLdHome() {
  const base = getSiteUrl();
  const logoUrl = `${base}/telefilms-logo.webp`;

  const graph = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${base}/#organization`,
      name: SITE_NAME,
      url: base,
      description: SITE_DESCRIPTION,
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
      description: SITE_DESCRIPTION,
      inLanguage: 'es',
      publisher: { '@id': `${base}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${base}/#webpage`,
      url: base,
      name: SITE_TITLE,
      description: SITE_DESCRIPTION,
      isPartOf: { '@id': `${base}/#website` },
      about: { '@id': `${base}/#organization` },
      inLanguage: 'es',
      dateModified: new Date().toISOString().slice(0, 10),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${base}/#faq`,
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}
