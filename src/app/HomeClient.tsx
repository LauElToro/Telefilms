'use client';

import type { ReactNode } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import { FilmRow } from '@/components/FilmRow';
import { EditorialSection } from '@/components/Editorial';
import type { Editorial, Film } from '@/types';
import type { HomeFilmRows } from '@/lib/cms/homeRows';

type Props = {
  footer: ReactNode;
  bannerFilms: Film[];
  /** Filas de la home (tendencia, novedades, …); si faltan títulos en una fila, el servidor ya aplicó fallback. */
  homeRows: HomeFilmRows;
  editorials: Editorial[];
};

export default function HomeClient({
  footer,
  bannerFilms,
  homeRows,
  editorials,
}: Props) {
  const shell =
    'min-h-screen bg-[#050505] text-white selection:bg-[#0072ce] selection:text-white transition-colors duration-500';

  const { trending, newReleases, awardWinning } = homeRows;

  return (
    <div className={shell}>
      <Navbar />

      <main>
        <Hero films={bannerFilms} />

        <div className="relative z-10 -mt-24 md:-mt-32">
          <FilmRow films={trending} />
          <FilmRow films={newReleases} />
        </div>

        {editorials[0] ? <EditorialSection editorial={editorials[0]} /> : null}

        <FilmRow films={awardWinning} />

        {editorials[1] ? <EditorialSection editorial={editorials[1]} /> : null}
      </main>

      {footer}
    </div>
  );
}
