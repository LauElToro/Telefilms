'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import { PAGE_SHELL } from '@/constants/layout';

/** Reel institucional público de Diamond Films (el del moodboard). */
const ABOUT_VIDEO_SRC =
  'https://apsydzwokyskxevodckn.supabase.co/storage/v1/object/public/strapi_uploads/onboarding/onboarding.webm';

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
        <div className="mx-auto mt-10 max-w-3xl overflow-hidden border border-white/10 bg-black">
          <video
            className="aspect-video w-full bg-black"
            src={ABOUT_VIDEO_SRC}
            controls
            playsInline
            autoPlay
            muted
            loop
            preload="metadata"
            aria-label={t('videoLabel')}
          />
        </div>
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
