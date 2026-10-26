'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import EditorialPreviewCard from '@/components/EditorialPreviewCard';
import PublicPageHeader from '@/components/PublicPageHeader';
import SectionReveal from '@/components/SectionReveal';
import CinematicCarousel, { type CinematicSlide } from '@/components/hero/CinematicCarousel';
import { PAGE_SHELL } from '@/constants/layout';
import { PAGE_LEAD, PAGE_TITLE } from '@/components/publicUi';
import { getEditorialInternalPath, isExternalEditorialLink } from '@/lib/editorialNav';
import type { Editorial } from '@/types';

const LIST_ANCHOR_ID = 'editorial-list';

type Props = {
  footer: ReactNode;
  editorials: Editorial[];
  carousel: Editorial[];
};

function toSlide(editorial: Editorial): CinematicSlide {
  return {
    key: editorial.id,
    image: editorial.image,
    imageAlt: editorial.title,
    title: editorial.title,
    synopsis: editorial.subtitle,
    href: isExternalEditorialLink(editorial)
      ? editorial.externalUrl!.trim()
      : getEditorialInternalPath(editorial.id),
  };
}

export default function EditorialIndexClient({ footer, editorials, carousel }: Props) {
  const t = useTranslations('pages.editorial');
  const tEditorial = useTranslations('editorial');

  return (
    <InnerLayout footer={footer}>
      <main className="min-h-[50vh]">
        {carousel.length > 0 ? (
          <>
            <CinematicCarousel
              slides={carousel.map(toSlide)}
              scrollTargetId={LIST_ANCHOR_ID}
              labels={{
                readMore: tEditorial('readMore'),
                prev: t('carouselPrevAria'),
                next: t('carouselNextAria'),
                status: (current, total) => t('carouselStatus', { current, total }),
                scrollDown: t('scrollDownAria'),
              }}
            />
            <header id={LIST_ANCHOR_ID} className={`${PAGE_SHELL} scroll-mt-20 pb-8 pt-12 md:pb-10 md:pt-16`}>
              <h1 className={PAGE_TITLE}>{t('title')}</h1>
              <p className={PAGE_LEAD}>{t('lead')}</p>
            </header>
          </>
        ) : (
          <PublicPageHeader title={t('title')} lead={t('lead')} />
        )}
        <section className={`${PAGE_SHELL} pb-16 md:pb-24`}>
          {editorials.length === 0 ? (
            <p className="py-16 text-center text-base text-white/55">
              {t('empty')}
            </p>
          ) : (
            <SectionReveal className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
              {editorials.map((editorial, index) => (
                <EditorialPreviewCard
                  key={editorial.id}
                  editorial={editorial}
                  index={index}
                  variant="plain"
                />
              ))}
            </SectionReveal>
          )}
        </section>
      </main>
    </InnerLayout>
  );
}
