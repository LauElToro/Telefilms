'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import { PAGE_SHELL } from '@/constants/layout';
import { DEFAULT_ABOUT_VIDEO_SRC } from '@/lib/aboutVideo';
import { extractYoutubeVideoId } from '@/lib/youtube';

type Props = {
  footer: ReactNode;
  aboutBody: string;
  aboutVideoUrl?: string;
};

export default function AboutPageClient({ footer, aboutBody, aboutVideoUrl }: Props) {
  const t = useTranslations('pages.about');
  const paragraphs = aboutBody.split('\n\n').map((p) => p.trim()).filter(Boolean);
  const videoSrc = aboutVideoUrl?.trim() || DEFAULT_ABOUT_VIDEO_SRC;
  const youtubeId = extractYoutubeVideoId(videoSrc);

  return (
    <InnerLayout footer={footer}>
      <main className={`${PAGE_SHELL} pb-24 pt-36 md:pb-32 md:pt-44`}>
        <h1 className="text-center font-ui text-[clamp(2.4rem,6vw,4.5rem)] font-bold tracking-tight text-white">
          {t('title')}
        </h1>
        <div className="mx-auto mt-10 max-w-3xl overflow-hidden border border-white/10 bg-black">
          {youtubeId ? (
            <iframe
              title={t('videoLabel')}
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`}
              className="aspect-video w-full bg-black"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              className="aspect-video w-full bg-black"
              src={videoSrc}
              controls
              playsInline
              autoPlay
              muted
              loop
              preload="metadata"
              aria-label={t('videoLabel')}
            />
          )}
        </div>
        <div className="mx-auto mt-12 max-w-2xl space-y-6">
          {paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="text-base leading-[1.85] text-white/75 md:text-lg">
              {paragraph}
            </p>
          ))}
        </div>
      </main>
    </InnerLayout>
  );
}
