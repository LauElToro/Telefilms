'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import NewsletterForm from '@/components/NewsletterForm';
import { EYEBROW } from '@/components/publicUi';
import { PAGE_SHELL } from '@/constants/layout';

export default function HomeNewsletter() {
  const t = useTranslations('pages.newsletter');
  const [done, setDone] = useState(false);

  return (
    <section
      aria-labelledby="prefooter-newsletter-heading"
      data-surface="contact"
      className="border-t border-white/10"
    >
      <div className={`${PAGE_SHELL} py-8 md:py-10`}>
        <div className="mb-5 flex flex-col gap-2 md:flex-row md:flex-wrap md:items-baseline md:gap-x-4 md:gap-y-1">
          <p className={EYEBROW}>{t('eyebrow')}</p>
          <h2
            id="prefooter-newsletter-heading"
            className="font-ui text-xl font-bold tracking-tight text-white md:text-2xl"
          >
            {t('title')}
          </h2>
          <p className="text-sm leading-relaxed text-white/55">{t('lead')}</p>
        </div>
        {done ? (
          <p className="font-ui text-lg font-semibold text-white">{t('ok')}</p>
        ) : (
          <NewsletterForm variant="inline" onSuccess={() => setDone(true)} />
        )}
      </div>
    </section>
  );
}
