'use client';

import type { ReactNode } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import { FilmRow } from '@/components/FilmRow';
import { EditorialSection, CollectionGrid } from '@/components/Editorial';
import type { Collection, Editorial, Film } from '@/types';
import type { HomeFilmRows } from '@/lib/cms/homeRows';

type Props = {
  footer: ReactNode;
  seoEnd: ReactNode;
  bannerFilms: Film[];
  /** Filas de la home (tendencia, novedades, …); si faltan títulos en una fila, el servidor ya aplicó fallback. */
  homeRows: HomeFilmRows;
  editorials: Editorial[];
  collections: Collection[];
};

export default function HomeClient({
  footer,
  seoEnd,
  bannerFilms,
  homeRows,
  editorials,
  collections,
}: Props) {
  const shell =
    'min-h-screen bg-[#050505] text-white selection:bg-[#0072ce] selection:text-white transition-colors duration-500';

  const { trending, newReleases, awardWinning, becauseYouWatched, becauseCatalogTitle } = homeRows;

  return (
    <div className={shell}>
      <Navbar />

      <main>
        <Hero films={bannerFilms} />

        <div className="relative z-10 -mt-24 md:-mt-32">
          <FilmRow rowKey="trending" films={trending} />
          <FilmRow rowKey="newReleases" films={newReleases} />
        </div>

        {editorials[0] ? <EditorialSection editorial={editorials[0]} /> : null}

        <FilmRow rowKey="awardWinning" films={awardWinning} />

        {collections.length > 0 ? <CollectionGrid collections={collections} /> : null}

        {editorials[1] ? <EditorialSection editorial={editorials[1]} /> : null}

        <FilmRow
          rowKey="becauseYouWatched"
          catalogTitle={becauseCatalogTitle}
          films={becauseYouWatched}
        />

        {seoEnd}
      </main>

      {footer}
    </div>
  );
}
