'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import FeaturedFilms from '@/components/FeaturedFilms';
import EditorialPreviewCard from '@/components/EditorialPreviewCard';
import type { Editorial, Film } from '@/types';
import type { HeroSlide } from '@/lib/cms/films';
import { HOME_CATALOG_ANCHOR_ID, PAGE_SHELL } from '@/constants/layout';
import SectionReveal from '@/components/SectionReveal';

type Props = {
  footer: ReactNode;
  heroSlides: HeroSlide[];
  catalogFilms: Film[];
  catalogGenres: string[];
  editorials: Editorial[];
};

export default function HomeClient({
  footer,
  heroSlides,
  catalogFilms,
  catalogGenres,
  editorials,
}: Props) {
  const t = useTranslations('pages.home');
  const shell =
    'flex min-h-dvh flex-col bg-brand-ink text-white selection:bg-brand-highlight selection:text-black transition-colors duration-500';

  return (
    <div className={shell}>
      <Navbar />

      <main className="min-h-0 flex-1 flex flex-col">
        <Hero slides={heroSlides} />

        <FeaturedFilms films={catalogFilms} genres={catalogGenres} anchorId={HOME_CATALOG_ANCHOR_ID} />

        {editorials.length > 0 ? (
          <SectionReveal>
            <section
              aria-labelledby="home-press-heading"
              data-surface="soft"
              className="border-t border-white/10 pb-14 md:pb-20"
            >
              <div className={`${PAGE_SHELL} pt-10 md:pt-14`}>
                <h2
                  id="home-press-heading"
                  className="font-ui text-[clamp(2rem,5vw,3.5rem)] font-bold tracking-tight text-white"
                >
                  {t('pressEyebrow')}
                </h2>
                <div className="mt-8 grid grid-cols-1 gap-8 min-[480px]:grid-cols-2 min-[480px]:gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
                  {editorials.map((editorial, index) => (
                    <EditorialPreviewCard
                      key={editorial.id}
                      editorial={editorial}
                      index={index}
                      variant="plain"
                    />
                  ))}
                </div>
              </div>
            </section>
          </SectionReveal>
        ) : null}
      </main>

      <div className="shrink-0">{footer}</div>
    </div>
  );
}
