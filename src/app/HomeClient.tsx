'use client';

import type { ReactNode } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import { FilmRow } from '@/components/FilmRow';
import { EditorialSection, CollectionGrid } from '@/components/Editorial';
import { FILMS, COLLECTIONS, EDITORIALS } from '@/data/mockData';

type Props = {
  footer: ReactNode;
  seoEnd: ReactNode;
};

export default function HomeClient({ footer, seoEnd }: Props) {
  return (
    <div className="min-h-screen bg-brand-black selection:bg-brand-blue selection:text-white transition-colors duration-500">
      <Navbar />

      <main>
        <Hero film={FILMS[0]} />

        <div className="relative z-10 -mt-24 md:-mt-32">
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
