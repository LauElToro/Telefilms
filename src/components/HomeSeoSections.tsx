import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import { PAGE_SHELL } from '@/constants/layout';

type HomeMessages = {
  faqItems: { question: string; answer: string }[];
};

export default async function HomeSeoSections() {
  const t = await getTranslations('seo');
  const locale = await getLocale();
  const messages = (await getMessages()) as unknown as HomeMessages;
  const items = messages.faqItems;
  const updated = new Date().toLocaleDateString(
    locale === 'es' ? 'es' : 'en-US',
    {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    },
  );

  return (
    <>
      <section
        className={`${PAGE_SHELL} border-t border-white/10 pt-12 pb-4`}
        aria-labelledby="intro-telefilms"
      >
        <h2 id="intro-telefilms" className="sr-only">
          {t('introTitleSr')}
        </h2>
        <p className="text-base md:text-lg text-white/90 max-w-3xl leading-relaxed">
          <strong className="text-white font-semibold">Telefilms</strong>{' '}
          {t('introAfterBrand')}
        </p>
        <p className="mt-3 text-xs text-white/50">{t('updated', { date: updated })}</p>
      </section>

      <section
        id="preguntas-frecuentes"
        className={`${PAGE_SHELL} py-16 md:py-20 border-t border-white/10`}
        aria-labelledby="faq-heading"
      >
        <h2
          id="faq-heading"
          className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2"
        >
          {t('faqTitle')}
        </h2>
        <p className="text-white/70 text-sm mb-10 max-w-2xl">{t('faqLead')}</p>
        <dl className="space-y-8 max-w-3xl">
          {items.map((item) => (
            <div key={item.question}>
              <dt className="text-lg font-semibold text-white mb-2">
                {item.question}
              </dt>
              <dd className="text-white/85 leading-relaxed text-base">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
