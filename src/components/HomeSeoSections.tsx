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
    <div className="home-seo-root">
      <section
        className={`${PAGE_SHELL} home-seo-border border-t border-white/10 pt-12 pb-4`}
        aria-labelledby="intro-telefilms"
      >
        <h2 id="intro-telefilms" className="sr-only">
          {t('introTitleSr')}
        </h2>
        <p className="home-seo-intro-body max-w-3xl text-base leading-relaxed text-white/90 md:text-lg">
          <strong className="home-seo-intro-strong font-semibold text-white">
            Telefilms
          </strong>{' '}
          {t('introAfterBrand')}
        </p>
        <p className="home-seo-updated mt-3 text-xs text-white/50">
          {t('updated', { date: updated })}
        </p>
      </section>

      <section
        id="preguntas-frecuentes"
        className={`${PAGE_SHELL} home-seo-border border-t border-white/10 py-16 md:py-20`}
        aria-labelledby="faq-heading"
      >
        <h2
          id="faq-heading"
          className="home-seo-faq-h2 mb-2 text-2xl font-bold tracking-tight text-white md:text-3xl"
        >
          {t('faqTitle')}
        </h2>
        <p className="home-seo-faq-lead mb-10 max-w-2xl text-sm text-white/70">
          {t('faqLead')}
        </p>
        <dl className="max-w-3xl space-y-8">
          {items.map((item) => (
            <div key={item.question}>
              <dt className="home-seo-dt mb-2 text-lg font-semibold text-white">
                {item.question}
              </dt>
              <dd className="home-seo-dd text-base leading-relaxed text-white/85">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
