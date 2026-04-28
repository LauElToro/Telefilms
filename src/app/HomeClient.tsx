'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import { FilmRow } from '@/components/FilmRow';
import { EditorialSection } from '@/components/Editorial';
import type { Editorial, Film } from '@/types';
import type { HomeFilmRows } from '@/lib/cms/homeRows';
import type { HeroSlide } from '@/lib/cms/films';

type Props = {
  footer: ReactNode;
  heroSlides: HeroSlide[];
  /** Filas del home: solo carruseles de 10 películas (el servidor omite bloques incompletos). */
  homeRows: HomeFilmRows;
  editorials: Editorial[];
};

export default function HomeClient({
  footer,
  heroSlides,
  homeRows,
  editorials,
}: Props) {
  const t = useTranslations('pages.home');
  const shell =
    'min-h-screen bg-[#050505] text-white selection:bg-[#0072ce] selection:text-white transition-colors duration-500';

  const { trending, newReleases, awardWinning } = homeRows;

  return (
    <div className={shell}>
      <Navbar />

      <main>
        <Hero slides={heroSlides} />

        <div className="relative z-0 -mt-24 md:-mt-32">
          {trending.map((chunk, i) => (
            <FilmRow key={`home-trending-${i}`} films={chunk} />
          ))}
          {newReleases.map((chunk, i) => (
            <FilmRow key={`home-new-${i}`} films={chunk} />
          ))}
        </div>

        <section
          aria-labelledby="home-about-heading"
          className="relative border-y border-white/10 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(0,114,206,0.18),transparent_55%)]"
        >
          <div className="mx-auto w-full max-w-6xl px-6 py-14 md:px-10 md:py-18">
            <div className="grid gap-8 md:grid-cols-12 md:items-center">
              <div className="md:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-blue">
                  {t('aboutEyebrow')}
                </p>
                <h2
                  id="home-about-heading"
                  className="mt-4 text-3xl font-bold tracking-tight text-white md:text-4xl"
                >
                  {t('aboutTitle')}
                </h2>
              </div>
              <div className="md:col-span-7">
                <p className="text-base leading-relaxed text-white/75 md:text-lg">
                  {t('aboutBody')}
                </p>
              </div>
            </div>
          </div>
        </section>

        {editorials[0] ? <EditorialSection editorial={editorials[0]} /> : null}

        {awardWinning.map((chunk, i) => (
          <FilmRow key={`home-award-${i}`} films={chunk} />
        ))}
      </main>

      {footer}
    </div>
  );
}
