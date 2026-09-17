'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import { FilmRow } from '@/components/FilmRow';
import FeaturedFilms from '@/components/FeaturedFilms';
import EditorialPreviewCard from '@/components/EditorialPreviewCard';
import HomeNewsletter from '@/components/HomeNewsletter';
import type { Editorial, Film } from '@/types';
import type { HeroSlide } from '@/lib/cms/films';
import { HOME_CATALOG_ANCHOR_ID, PAGE_SHELL } from '@/constants/layout';
import { Link } from '@/i18n/navigation';
import SectionReveal from '@/components/SectionReveal';
import { EYEBROW, SEE_ALL } from '@/components/publicUi';

type Props = {
  footer: ReactNode;
  heroSlides: HeroSlide[];
  primaryCarouselFilms: Film[];
  featuredFilms: Film[];
  editorials: Editorial[];
};

export default function HomeClient({
  footer,
  heroSlides,
  primaryCarouselFilms,
  featuredFilms,
  editorials,
}: Props) {
  const t = useTranslations('pages.home');
  const shell =
    'flex min-h-dvh flex-col bg-[#050505] text-white selection:bg-[#0072ce] selection:text-white transition-colors duration-500';

  return (
    <div className={shell}>
      <Navbar />

      <main className="min-h-0 flex-1 flex flex-col">
        <Hero slides={heroSlides} />

        <FeaturedFilms films={featuredFilms} anchorId={HOME_CATALOG_ANCHOR_ID} />

        <div
          id={featuredFilms.length === 0 ? HOME_CATALOG_ANCHOR_ID : undefined}
          className="relative z-0 border-t border-white/10"
        >
          <SectionReveal>
            <section aria-labelledby="home-content-heading">
              <div className={`${PAGE_SHELL} pb-1 pt-8 md:pb-2 md:pt-10`}>
                <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4 md:mb-8">
                  <h2 id="home-content-heading" className={EYEBROW}>
                    {t('contentEyebrow')}
                  </h2>
                  <Link href="/browse" className={SEE_ALL}>
                    {t('contentSeeAll')}
                  </Link>
                </div>
              </div>
              {primaryCarouselFilms.length > 0 ? (
                <FilmRow films={primaryCarouselFilms} />
              ) : null}
            </section>
          </SectionReveal>
        </div>

        {editorials.length > 0 ? (
          <SectionReveal>
            <section
              aria-labelledby="home-press-heading"
              className="border-t border-white/10 pb-14 md:pb-20"
            >
              <div className={`${PAGE_SHELL} pt-10 md:pt-14`}>
                <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4 md:mb-8">
                  <h2 id="home-press-heading" className={EYEBROW}>
                    {t('pressEyebrow')}
                  </h2>
                  <Link href="/editorial" className={SEE_ALL}>
                    {t('pressSeeAll')}
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-5 md:gap-6 lg:grid-cols-3">
                  {editorials.map((editorial, index) => (
                    <EditorialPreviewCard
                      key={editorial.id}
                      editorial={editorial}
                      index={index}
                    />
                  ))}
                </div>
              </div>
            </section>
          </SectionReveal>
        ) : null}

        <HomeNewsletter />
      </main>

      <div className="shrink-0">{footer}</div>
    </div>
  );
}
