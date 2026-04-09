import { getLocale, getMessages } from 'next-intl/server';
import { getSiteUrl, SITE_NAME } from '@/lib/site';

type HomeMessages = {
  meta: { title: string; description: string };
  faqItems: { question: string; answer: string }[];
};

export default async function JsonLdHome() {
  const locale = await getLocale();
  const messages = (await getMessages()) as unknown as HomeMessages;
  const base = getSiteUrl();
  const pageUrl = `${base}/${locale}`;
  const logoUrl = `${base}/telefilms-logo.webp`;
  const { title, description } = messages.meta;
  const faqItems = messages.faqItems;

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
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: faqItems.map((item) => ({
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
