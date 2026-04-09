'use client';

import Image from 'next/image';
import { Play, Info, Plus, ChevronDown } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useTranslations } from 'next-intl';
import type { Film } from '@/types';
import { PAGE_SHELL } from '@/constants/layout';
import { useUiVersion } from '@/components/UiVersionProvider';

/** V1 — cine full-bleed oscuro (actual). */
function HeroCinematic({ film }: { film: Film }) {
  const t = useTranslations('hero');
  const reduceMotion = useReducedMotion();

  const scrollPastHero = () => {
    const target = Math.min(
      window.innerHeight * 0.88,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    window.scrollTo({ top: target, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <section className="relative h-screen w-full overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src={film.backdrop}
          alt={t('backdropAlt', { title: film.title, year: film.year })}
          fill
          priority
          sizes="100vw"
          className="object-cover scale-105 animate-pulse-slow"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-linear-to-t from-brand-black via-brand-black/40 to-transparent" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(5,5,5,0.55) 0%, rgba(5,5,5,0.2) 32%, transparent 58%)',
          }}
        />
      </div>

      <div
        className={`relative h-full ${PAGE_SHELL} flex flex-col justify-end pb-24 md:pb-32`}
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-2xl"
        >
          <h1 className="sr-only">{t('h1Sr')}</h1>
          <div className="flex items-center gap-3 mb-4">
            <motion.span
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35, duration: 0.4 }}
              className="px-2 py-0.5 bg-white/10 backdrop-blur-md border border-white/20 rounded text-[10px] font-bold tracking-widest uppercase text-white"
            >
              {t('featuredBadge')}
            </motion.span>
            <span className="text-white/90 text-sm font-medium">
              {film.year} • {film.duration}
            </span>
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="text-6xl md:text-8xl font-bold tracking-tighter mb-6 leading-tight text-white"
          >
            {film.title}
          </motion.h2>

          <p className="text-lg md:text-xl text-white/90 mb-8 leading-relaxed line-clamp-3">
            {film.description}
          </p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.5 }}
            className="flex flex-wrap items-center gap-4"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="px-8 py-4 bg-white text-neutral-900 rounded-full font-bold flex items-center gap-2 shadow-lg shadow-black/30 hover:bg-[#0072ce] hover:text-white transition-colors duration-300 group"
            >
              <Play
                size={20}
                fill="currentColor"
                className="transition-transform group-hover:scale-110"
              />
              <span>{t('watchNow')}</span>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -2, backgroundColor: 'rgba(255,255,255,0.18)' }}
              whileTap={{ scale: 0.97 }}
              className="px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full font-bold flex items-center gap-2 transition-colors duration-300"
            >
              <Plus size={20} />
              <span>{t('addToList')}</span>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.08, rotate: 8 }}
              whileTap={{ scale: 0.95 }}
              aria-label={t('infoAria')}
              className="w-14 h-14 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full flex items-center justify-center hover:bg-white/20 transition-colors duration-300"
            >
              <Info size={24} />
            </motion.button>
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 md:block"
      >
        <button
          type="button"
          onClick={scrollPastHero}
          aria-label={t('scroll')}
          className="group flex flex-col items-center gap-1 rounded-full p-2 text-white/75 outline-none transition-colors duration-300 hover:text-white focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        >
          {reduceMotion ? (
            <span aria-hidden className="inline-flex">
              <ChevronDown size={30} strokeWidth={1.35} className="drop-shadow-lg" />
            </span>
          ) : (
            <motion.span
              aria-hidden
              animate={{ y: [0, 9, 0], opacity: [0.65, 1, 0.65] }}
              transition={{
                duration: 2.4,
                repeat: Infinity,
                ease: [0.45, 0, 0.55, 1],
              }}
              className="inline-flex will-change-transform"
            >
              <ChevronDown
                size={30}
                strokeWidth={1.35}
                className="drop-shadow-lg transition-transform duration-500 ease-out group-hover:translate-y-0.5"
              />
            </motion.span>
          )}
        </button>
      </motion.div>
    </section>
  );
}

/** V2 — broadcast azul: degradados suaves, vidrio y tipografía sin gritar. */
function HeroElectric({ film }: { film: Film }) {
  const t = useTranslations('hero');
  const reduceMotion = useReducedMotion();

  const scrollPastHero = () => {
    const target = Math.min(
      window.innerHeight * 0.88,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    window.scrollTo({ top: target, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <section className="relative h-screen w-full overflow-hidden rounded-b-[2rem] md:rounded-b-[3rem] shadow-[0_32px_80px_-24px_rgba(6,20,40,0.5)]">
      <div className="absolute inset-0">
        <Image
          src={film.backdrop}
          alt={t('backdropAlt', { title: film.title, year: film.year })}
          fill
          priority
          sizes="100vw"
          className="object-cover scale-[1.03]"
          referrerPolicy="no-referrer"
        />
        {/* Capas: imagen visible arriba, transición suave a azul abajo */}
        <div className="absolute inset-0 bg-linear-to-t from-[#0096ff] from-20% via-[#0096ff]/45 via-45% to-transparent to-75%" />
        <div className="absolute inset-0 bg-linear-to-br from-[#040b14]/25 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-linear-to-t from-[#0060a8]/40 to-transparent mix-blend-multiply opacity-80" />
        <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-white/10" />
      </div>

      <div
        className={`relative h-full ${PAGE_SHELL} flex flex-col justify-end pb-28 md:pb-36`}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <h1 className="sr-only">{t('h1Sr')}</h1>
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span className="inline-flex items-center rounded-full border border-white/15 bg-[#040b14]/85 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-100 shadow-lg backdrop-blur-md">
              {t('featuredBadge')}
            </span>
            <span className="text-sm font-medium text-cyan-50/90">
              {film.year} · {film.duration}
            </span>
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.02] text-white drop-shadow-[0_6px_32px_rgba(0,0,0,0.35)]"
            style={{
              background:
                'linear-gradient(115deg, #ffffff 0%, #f0f9ff 45%, #bae6fd 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            {film.title}
          </motion.h2>

          <p className="mb-10 max-w-xl border-l-2 border-cyan-200/50 pl-5 text-base leading-relaxed text-white/90 md:text-lg">
            {film.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 md:gap-4">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#040b14] px-8 py-3.5 text-sm font-semibold text-cyan-50 shadow-xl shadow-black/25 ring-1 ring-white/10 transition-colors hover:bg-[#0a1f35]"
            >
              <Play size={18} fill="currentColor" className="opacity-95" />
              {t('watchNow')}
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="inline-flex items-center gap-2 rounded-xl border border-white/45 bg-white/10 px-8 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <Plus size={18} strokeWidth={2.25} />
              {t('addToList')}
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              aria-label={t('infoAria')}
              className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-md transition-colors hover:border-white/50 hover:bg-white/15"
            >
              <Info size={22} strokeWidth={2} />
            </motion.button>
          </div>
        </motion.div>
      </div>

      <div className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 md:block">
        <button
          type="button"
          onClick={scrollPastHero}
          aria-label={t('scroll')}
          className="rounded-full p-2 text-white/85 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ChevronDown size={32} strokeWidth={2} className="drop-shadow-md" />
        </button>
      </div>
    </section>
  );
}

/** V3 — revista editorial clara: rejilla, serif, imagen en marco (otra web). */
function HeroJournal({ film }: { film: Film }) {
  const t = useTranslations('hero');

  return (
    <section className="relative w-full bg-stone-100 pt-28 pb-16 md:pt-32 md:pb-24 border-b border-stone-200">
      <div
        className={`${PAGE_SHELL} grid gap-12 lg:grid-cols-2 lg:gap-16 lg:items-center`}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="order-2 lg:order-1"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-800 mb-4">
            {t('featuredBadge')}
          </p>
          <h1 className="sr-only">{t('h1Sr')}</h1>
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold text-stone-900 tracking-tight leading-[1.08] mb-6">
            {film.title}
          </h2>
          <p className="text-stone-500 text-sm font-medium mb-3">
            {film.year} · {film.duration}
          </p>
          <p className="text-lg text-stone-600 leading-relaxed mb-10 max-w-prose">
            {film.description}
          </p>
          <div className="flex flex-wrap gap-4">
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-amber-700 text-white font-semibold rounded-sm shadow-md hover:bg-amber-800 transition-colors"
            >
              <Play size={18} fill="currentColor" />
              {t('watchNow')}
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 px-8 py-3.5 border border-stone-400 text-stone-800 font-semibold rounded-sm hover:border-stone-600 transition-colors"
            >
              <Plus size={18} />
              {t('addToList')}
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              aria-label={t('infoAria')}
              className="w-12 h-12 rounded-full border border-stone-300 text-stone-700 flex items-center justify-center hover:bg-stone-200 transition-colors"
            >
              <Info size={20} />
            </motion.button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="order-1 lg:order-2 relative aspect-[4/5] w-full max-w-lg mx-auto lg:max-w-none lg:mx-0 lg:h-[min(72vh,560px)] rounded-sm overflow-hidden shadow-[0_32px_64px_-24px_rgba(28,25,23,0.35)] ring-1 ring-stone-300/80"
        >
          <Image
            src={film.backdrop}
            alt={t('backdropAlt', { title: film.title, year: film.year })}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 pointer-events-none bg-linear-to-t from-stone-900/20 to-transparent" />
        </motion.div>
      </div>
    </section>
  );
}

export default function HeroByVersion({ film }: { film: Film }) {
  const { version } = useUiVersion();
  if (version === 'v2') return <HeroElectric film={film} />;
  if (version === 'v3') return <HeroJournal film={film} />;
  return <HeroCinematic film={film} />;
}
