'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import NewsletterForm from '@/components/NewsletterForm';
import SectionReveal from '@/components/SectionReveal';
import { EYEBROW } from '@/components/publicUi';
import { PAGE_SHELL } from '@/constants/layout';

export default function HomeNewsletter() {
  const t = useTranslations('pages.newsletter');
  const [done, setDone] = useState(false);

  return (
    <section aria-labelledby="home-newsletter-heading" className="border-t border-white/10">
      <SectionReveal className={`${PAGE_SHELL} py-14 md:py-20`}>
        <div className="grid items-start gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <p className={EYEBROW}>{t('eyebrow')}</p>
            <h2
              id="home-newsletter-heading"
              className="mt-3 text-balance text-[clamp(1.7rem,3.4vw,2.6rem)] font-bold leading-[1.1] tracking-tight text-white"
            >
              {t('title')}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/55 md:text-base">
              {t('lead')}
            </p>
          </div>
          <div>
            {done ? (
              <p className="text-lg font-semibold text-white">{t('ok')}</p>
            ) : (
              <NewsletterForm variant="inline" onSuccess={() => setDone(true)} />
            )}
          </div>
        </div>
      </SectionReveal>
    </section>
  );
}
