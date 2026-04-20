'use client';

import type { ReactNode } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import { FilmRow } from '@/components/FilmRow';
import { EditorialSection, CollectionGrid } from '@/components/Editorial';
import type { Collection, Editorial, Film } from '@/types';

type Props = {
  footer: ReactNode;
  seoEnd: ReactNode;
  bannerFilms: Film[];
  catalogFilms: Film[];
  editorials: Editorial[];
  collections: Collection[];
};

export default function HomeClient({
  footer,
  seoEnd,
  bannerFilms,
  catalogFilms,
  editorials,
  collections,
}: Props) {
  const shell =
    'min-h-screen bg-[#050505] text-white selection:bg-[#0072ce] selection:text-white transition-colors duration-500';

  const trending = catalogFilms.slice(0, 8);
  const newReleases = [...catalogFilms].reverse();
  const award = catalogFilms.slice(2, 6);
  const becauseTitle = catalogFilms[1]?.title ?? catalogFilms[0]?.title ?? '—';
  const because = catalogFilms.slice(0, 4);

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

        <FilmRow rowKey="awardWinning" films={award.length ? award : catalogFilms.slice(0, 4)} />

        {collections.length > 0 ? <CollectionGrid collections={collections} /> : null}

        {editorials[1] ? <EditorialSection editorial={editorials[1]} /> : null}

        <FilmRow
          rowKey="becauseYouWatched"
          catalogTitle={becauseTitle}
          films={because.length ? because : catalogFilms}
        />

        {seoEnd}
      </main>

      {footer}
    </div>
  );
}
