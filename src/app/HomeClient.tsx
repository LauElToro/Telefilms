'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import { FilmRow } from '@/components/FilmRow';
import EditorialPreviewCard from '@/components/EditorialPreviewCard';
import type { Editorial, Film } from '@/types';
import type { HeroSlide } from '@/lib/cms/films';
import { HOME_CATALOG_ANCHOR_ID, PAGE_SHELL } from '@/constants/layout';
import { Link } from '@/i18n/navigation';

type Props = {
  footer: ReactNode;
  heroSlides: HeroSlide[];
  primaryCarouselFilms: Film[];
  editorials: Editorial[];
};

export default function HomeClient({
  footer,
  heroSlides,
  primaryCarouselFilms,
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

        <section
          id={HOME_CATALOG_ANCHOR_ID}
          aria-labelledby="home-about-heading"
          className="relative z-0 scroll-mt-24 border-t border-white/10 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(0,114,206,0.18),transparent_55%)] md:scroll-mt-28"
        >
          <div className="mx-auto w-full max-w-6xl px-6 py-14 md:px-10 md:py-18">
            <div className="grid gap-8 md:grid-cols-12 md:items-center">
              <div className="md:col-span-5">
                <h2
                  id="home-about-heading"
                  className="mt-4 text-3xl font-bold tracking-tight text-white md:text-4xl"
                >
                  {t('aboutTitle')}
                </h2>
              </div>
              <div className="md:col-span-7 space-y-4">
                {t('aboutBody')
                  .split('\n\n')
                  .map((paragraph, index) => (
                    <p
                      key={index}
                      className="text-base leading-relaxed text-white/75 md:text-lg"
                    >
                      {paragraph}
                    </p>
                  ))}
              </div>
            </div>
          </div>
        </section>

        <div className="relative z-0 border-t border-white/10">
          <section aria-labelledby="home-content-heading">
            <div className={`${PAGE_SHELL} pb-1 pt-8 md:pb-2 md:pt-10`}>
              <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4 md:mb-8">
                <h2
                  id="home-content-heading"
                  className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-blue"
                >
                  {t('contentEyebrow')}
                </h2>
                <Link
                  href="/browse"
                  className="text-sm font-medium text-white/55 transition-colors hover:text-white"
                >
                  {t('contentSeeAll')}
                </Link>
              </div>
            </div>
            {primaryCarouselFilms.length > 0 ? (
              <FilmRow films={primaryCarouselFilms} />
            ) : null}
          </section>
        </div>

        {editorials.length > 0 ? (
          <section
            aria-labelledby="home-press-heading"
            className="border-t border-white/10 pb-14 md:pb-20"
          >
            <div className={`${PAGE_SHELL} pt-10 md:pt-14`}>
              <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4 md:mb-8">
                <h2
                  id="home-press-heading"
                  className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-blue"
                >
                  {t('pressEyebrow')}
                </h2>
                <Link
                  href="/editorial"
                  className="text-sm font-medium text-white/55 transition-colors hover:text-white"
                >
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
        ) : null}
      </main>

      <div className="shrink-0">{footer}</div>
    </div>
  );
}
