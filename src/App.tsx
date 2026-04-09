import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import { FilmRow } from './components/FilmRow';
import { EditorialSection, CollectionGrid } from './components/Editorial';
import Footer from './components/Footer';
import { FILMS, COLLECTIONS, EDITORIALS } from './data/mockData';

export default function App() {
  return (
    <div className="min-h-screen bg-brand-black selection:bg-brand-blue selection:text-white">
      <Navbar />
      
      <main>
        {/* Hero Section */}
        <Hero film={FILMS[0]} />

        {/* Film Rows */}
        <div className="relative z-10 -mt-24 md:-mt-32">
          <FilmRow title="Trending Now" films={FILMS} />
          <FilmRow title="New Releases" films={[...FILMS].reverse()} />
        </div>

        {/* Editorial Section 1 */}
        <EditorialSection editorial={EDITORIALS[0]} />

        {/* More Film Rows */}
        <FilmRow title="Award Winning" films={FILMS.slice(2, 6)} />
        
        {/* Collections Grid */}
        <CollectionGrid collections={COLLECTIONS} />

        {/* Editorial Section 2 */}
        <EditorialSection editorial={EDITORIALS[1]} />

        {/* Final Row */}
        <FilmRow title="Because you watched Neon Noir" films={FILMS.slice(0, 4)} />
      </main>

      <Footer />
    </div>
  );
}

