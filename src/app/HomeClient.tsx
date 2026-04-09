'use client';

import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import { FilmRow } from '@/components/FilmRow';
import { EditorialSection, CollectionGrid } from '@/components/Editorial';
import Footer from '@/components/Footer';
import HomeSeoSections from '@/components/HomeSeoSections';
import { FILMS, COLLECTIONS, EDITORIALS } from '@/data/mockData';

export default function HomeClient() {
  return (
    <div className="min-h-screen bg-brand-black selection:bg-brand-blue selection:text-white">
      <Navbar />

      <main>
        <Hero film={FILMS[0]} />

        <div className="relative z-10 -mt-24 md:-mt-32">
          <FilmRow title="Trending Now" films={FILMS} />
          <FilmRow title="New Releases" films={[...FILMS].reverse()} />
        </div>

        <EditorialSection editorial={EDITORIALS[0]} />

        <FilmRow title="Award Winning" films={FILMS.slice(2, 6)} />

        <CollectionGrid collections={COLLECTIONS} />

        <EditorialSection editorial={EDITORIALS[1]} />

        <FilmRow title="Because you watched Neon Noir" films={FILMS.slice(0, 4)} />

        <HomeSeoSections />
      </main>

      <Footer />
    </div>
  );
}
