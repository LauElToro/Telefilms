'use client';

import type { ReactNode } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import { FilmRow } from '@/components/FilmRow';
import { EditorialSection, CollectionGrid } from '@/components/Editorial';
import {
  FILMS,
  COLLECTIONS,
  EDITORIALS,
  getPrincipalBannerFilms,
} from '@/data/mockData';
import { useUiVersion } from '@/components/UiVersionProvider';

type Props = {
  footer: ReactNode;
  seoEnd: ReactNode;
};

export default function HomeClient({ footer, seoEnd }: Props) {
  const { version } = useUiVersion();
  const isV3 = version === 'v3';
  const isV2 = version === 'v2';

  const shell =
    isV3
      ? 'min-h-screen bg-stone-100 text-stone-900 selection:bg-blue-200 selection:text-stone-900 transition-colors duration-500'
      : isV2
        ? 'min-h-screen bg-[radial-gradient(ellipse_90%_55%_at_50%_-18%,rgba(255,255,255,0.14)_0%,transparent_52%),linear-gradient(180deg,#0a8fdc_0%,#0096ff_45%,#0078c8_100%)] text-white selection:bg-[#040b14]/90 selection:text-cyan-100 transition-colors duration-500'
        : 'min-h-screen bg-[#050505] text-white selection:bg-[#0072ce] selection:text-white transition-colors duration-500';

  return (
    <div className={shell}>
      <Navbar />

      <main>
        <Hero films={getPrincipalBannerFilms()} />

        <div
          className={
            isV3
              ? 'relative z-10 pt-8 md:pt-12'
              : 'relative z-10 -mt-24 md:-mt-32'
          }
        >
          <FilmRow rowKey="trending" films={FILMS} />
          <FilmRow rowKey="newReleases" films={[...FILMS].reverse()} />
        </div>

        <EditorialSection editorial={EDITORIALS[0]} />

        <FilmRow rowKey="awardWinning" films={FILMS.slice(2, 6)} />

        <CollectionGrid collections={COLLECTIONS} />

        <EditorialSection editorial={EDITORIALS[1]} />

        <FilmRow
          rowKey="becauseYouWatched"
          catalogTitle={FILMS[1].title}
          films={FILMS.slice(0, 4)}
        />

        {seoEnd}
      </main>

      {footer}
    </div>
  );
}
