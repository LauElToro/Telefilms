'use client';

import { Fragment, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import { FilmRow } from '@/components/FilmRow';
import EditorialPreviewCard from '@/components/EditorialPreviewCard';
import type { Editorial, Film } from '@/types';
import type { HeroSlide } from '@/lib/cms/films';
import { HOME_CATALOG_ANCHOR_ID, PAGE_SHELL } from '@/constants/layout';
import { Link } from '@/i18n/navigation';
import SectionReveal from '@/components/SectionReveal';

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
          <SectionReveal className={`${PAGE_SHELL} py-12 md:py-14 lg:py-16`}>
            <div className="flex flex-col gap-8 md:flex-row md:items-center md:gap-6 lg:gap-8">
              <div className="shrink-0 pt-1 pl-4 sm:pl-5 md:w-[32%] md:max-w-[17.5rem] md:pt-0 md:pl-6 lg:pl-8 md:pr-5 lg:pr-6">
                <h2
                  id="home-about-heading"
                  className="m-0 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-white md:text-4xl lg:text-[2.5rem]"
                >
                  {t('aboutTitle')}
                </h2>
              </div>
              <div className="flex min-w-0 flex-1 flex-col md:border-l md:border-white/10 md:pl-8 lg:pl-10">
                {t('aboutBody')
                  .split('\n\n')
                  .map((paragraph, index, paragraphs) => (
                    <Fragment key={index}>
                      <p className="m-0 text-base leading-[1.75] text-white/75 md:text-lg md:leading-[1.75]">
                        {paragraph}
                      </p>
                      {index < paragraphs.length - 1 ? (
                        <div
                          aria-hidden
                          className="min-h-[2rem] shrink-0 md:min-h-[2.25rem]"
                        />
                      ) : null}
                    </Fragment>
                  ))}
              </div>
            </div>
          </SectionReveal>
        </section>

        <div className="relative z-0 border-t border-white/10">
          <SectionReveal>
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
          </SectionReveal>
        ) : null}
      </main>

      <div className="shrink-0">{footer}</div>
    </div>
  );
}
