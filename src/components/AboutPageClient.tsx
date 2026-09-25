'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import { PAGE_SHELL } from '@/constants/layout';

type Props = {
  footer: ReactNode;
  aboutBody: string;
};

export default function AboutPageClient({ footer, aboutBody }: Props) {
  const t = useTranslations('pages.about');
  const paragraphs = aboutBody.split('\n\n').map((p) => p.trim()).filter(Boolean);

  return (
    <InnerLayout footer={footer}>
      <main className={`${PAGE_SHELL} pb-24 pt-36 md:pb-32 md:pt-44`}>
        <h1 className="text-center font-ui text-[clamp(2.4rem,6vw,4.5rem)] font-semibold tracking-tight text-[#F6F6F7]">
          {t('title')}
        </h1>
        <div className="mx-auto mt-12 max-w-2xl space-y-6">
          {paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="text-base leading-[1.85] text-[#F6F6F7]/75 md:text-lg">
              {paragraph}
            </p>
          ))}
        </div>
      </main>
    </InnerLayout>
  );
}
