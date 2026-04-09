'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import type { Editorial, Collection } from '@/types';
import { ArrowRight } from 'lucide-react';
import { PAGE_SHELL } from '@/constants/layout';
import { useUiVersion } from '@/components/UiVersionProvider';

interface EditorialSectionProps {
  editorial: Editorial;
}

export function EditorialSection({ editorial }: EditorialSectionProps) {
  const t = useTranslations('editorial');
  const { version } = useUiVersion();

  if (version === 'v2') {
    return (
      <section className="overflow-hidden border-y border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06)_0%,transparent_35%)] py-16 text-white md:py-24">
        <div
          className={`${PAGE_SHELL} grid md:grid-cols-2 gap-10 md:gap-14 items-center`}
        >
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <span className="mb-4 inline-block rounded-full border border-white/15 bg-[#040b14]/35 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-100 backdrop-blur-sm">
              {editorial.category}
            </span>
            <h2 className="mb-4 text-3xl font-bold leading-[1.08] tracking-tight sm:text-4xl md:text-5xl">
              {editorial.title}
            </h2>
            <p className="mb-6 border-l-2 border-cyan-200/45 pl-4 text-base leading-relaxed text-white/88 md:text-lg">
              {editorial.subtitle}
            </p>
            <div className="mb-8 flex items-center gap-3">
              <div className="h-10 w-10 shrink-0 rounded-full border border-white/15 bg-white/10 ring-1 ring-white/10 backdrop-blur-sm" />
              <div>
                <p className="text-sm font-semibold">{editorial.author}</p>
                <p className="text-xs text-cyan-100/70">{editorial.date}</p>
              </div>
            </div>
            <motion.button
              type="button"
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              className="group inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-md transition-colors hover:border-white/35 hover:bg-white/18"
            >
              <span>{t('readEssay')}</span>
              <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" size={18} />
            </motion.button>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative mx-auto h-52 w-full max-w-lg overflow-hidden rounded-2xl shadow-[0_24px_64px_-24px_rgba(0,25,55,0.55)] ring-1 ring-white/20 sm:h-60 md:h-72 md:max-w-none"
          >
            <Image
              src={editorial.image}
              alt={t('imageAlt', {
                title: editorial.title,
                category: editorial.category,
              })}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </div>
      </section>
    );
  }

  if (version === 'v3') {
    return (
      <section className="py-16 md:py-24 bg-white border-y border-stone-200">
        <div
          className={`${PAGE_SHELL} grid md:grid-cols-[1fr_minmax(0,1.1fr)] gap-12 items-start`}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800 mb-3 block">
              {editorial.category}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-[2.6rem] font-bold text-stone-900 tracking-tight mb-4 leading-tight">
              {editorial.title}
            </h2>
            <p className="text-stone-600 text-lg leading-relaxed mb-6">
              {editorial.subtitle}
            </p>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-11 h-11 shrink-0 rounded-full bg-amber-100 ring-1 ring-amber-200" />
              <div>
                <p className="font-semibold text-stone-900 text-sm">{editorial.author}</p>
                <p className="text-xs text-stone-500">{editorial.date}</p>
              </div>
            </div>
            <motion.button
              type="button"
              whileHover={{ x: 3 }}
              className="group inline-flex items-center gap-2 text-amber-800 font-semibold border-b-2 border-amber-700 pb-0.5 hover:text-amber-950"
            >
              {t('readEssay')}
              <ArrowRight className="group-hover:translate-x-1 transition-transform" size={18} />
            </motion.button>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative w-full aspect-[16/11] rounded-sm overflow-hidden shadow-lg ring-1 ring-stone-200"
          >
            <Image
              src={editorial.image}
              alt={t('imageAlt', {
                title: editorial.title,
                category: editorial.category,
              })}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 md:py-16 lg:py-20 bg-white text-brand-black overflow-hidden">
      <div
        className={`${PAGE_SHELL} grid md:grid-cols-2 gap-8 md:gap-10 lg:gap-14 items-center`}
      >
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-xl md:max-w-none"
        >
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-brand-blue mb-3 block">
            {editorial.category}
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-[2.75rem] lg:text-5xl font-serif font-bold tracking-tighter mb-4 leading-[1.1]">
            {editorial.title}
          </h2>
          <p className="text-base sm:text-lg md:text-xl font-serif italic text-gray-600 mb-5 leading-snug">
            &ldquo;{editorial.subtitle}&rdquo;
          </p>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 shrink-0 rounded-full bg-gray-200" />
            <div>
              <p className="font-bold text-sm">{editorial.author}</p>
              <p className="text-xs text-gray-500">{editorial.date}</p>
            </div>
          </div>
          <motion.button
            type="button"
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            className="group flex items-center gap-3 font-bold text-base border-b-2 border-brand-black pb-1 hover:border-brand-blue transition-colors"
          >
            <span>{t('readEssay')}</span>
            <ArrowRight className="group-hover:translate-x-2 transition-transform duration-300" />
          </motion.button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          whileHover={{
            scale: 1.02,
            transition: { type: 'spring', stiffness: 260, damping: 22 },
          }}
          className="group relative mx-auto w-full max-w-lg md:max-w-none h-52 sm:h-60 md:h-64 lg:h-72 rounded-2xl overflow-hidden shadow-xl ring-1 ring-black/5"
        >
          <Image
            src={editorial.image}
            alt={t('imageAlt', {
              title: editorial.title,
              category: editorial.category,
            })}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
        </motion.div>
      </div>
    </section>
  );
}

interface CollectionGridProps {
  collections: Collection[];
  hideIntro?: boolean;
}

export function CollectionGrid({ collections, hideIntro = false }: CollectionGridProps) {
  const t = useTranslations('editorial');
  const { version } = useUiVersion();

  if (version === 'v2') {
    return (
      <section className={hideIntro ? 'pb-16 md:pb-24' : 'py-20 md:py-28'}>
        {!hideIntro && (
          <div className={`${PAGE_SHELL} mb-14`}>
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-white md:text-5xl">
              {t('collectionsTitle')}
            </h2>
            <p className="max-w-xl border-l-2 border-cyan-200/40 pl-4 text-lg leading-relaxed text-cyan-50/85">
              {t('collectionsSubtitle')}
            </p>
          </div>
        )}
        <div className={`${PAGE_SHELL} grid gap-8 md:grid-cols-3`}>
          {collections.map((collection, index) => (
            <motion.div
              key={collection.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              whileHover={{ y: -6 }}
              className="group relative aspect-[16/10] cursor-pointer overflow-hidden rounded-2xl shadow-[0_20px_50px_-20px_rgba(0,30,60,0.45)] ring-1 ring-white/20 transition-shadow duration-300 hover:ring-white/35"
            >
              <Image
                src={collection.image}
                alt={`${collection.title}: ${collection.description}`}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#040b14]/88 via-[#040b14]/15 to-transparent transition-opacity duration-300 group-hover:from-[#040b14]/80" />
              <div className="absolute inset-0 flex flex-col justify-end p-7 md:p-8">
                <span className="mb-2 inline-flex w-fit rounded-full border border-white/12 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-100 backdrop-blur-sm">
                  {t('filmsCount', { count: collection.filmCount })}
                </span>
                <h3 className="mb-2 text-xl font-bold tracking-tight text-white md:text-2xl">
                  {collection.title}
                </h3>
                <p className="line-clamp-2 text-sm text-cyan-50/90 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  {collection.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    );
  }

  if (version === 'v3') {
    return (
      <section className={hideIntro ? 'pb-20 md:pb-28 bg-stone-100' : 'py-24 md:py-32 bg-stone-100'}>
        {!hideIntro && (
          <div className={`${PAGE_SHELL} mb-14`}>
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-stone-900 tracking-tight mb-4">
              {t('collectionsTitle')}
            </h2>
            <p className="text-stone-600 text-lg max-w-xl leading-relaxed">
              {t('collectionsSubtitle')}
            </p>
          </div>
        )}
        <div className={`${PAGE_SHELL} grid md:grid-cols-3 gap-10`}>
          {collections.map((collection, index) => (
            <motion.article
              key={collection.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group bg-white rounded-sm overflow-hidden shadow-md ring-1 ring-stone-200 hover:shadow-xl transition-shadow duration-300"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={collection.image}
                  alt={`${collection.title}: ${collection.description}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-800 mb-2">
                  {t('filmsCount', { count: collection.filmCount })}
                </p>
                <h3 className="font-serif text-xl font-bold text-stone-900 mb-2">
                  {collection.title}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed line-clamp-3">
                  {collection.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className={hideIntro ? 'pb-16 md:pb-24' : 'py-20 md:py-32'}>
      {!hideIntro && (
        <div className={`${PAGE_SHELL} mb-12`}>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tighter mb-4 text-white">
            {t('collectionsTitle')}
          </h2>
          <p className="text-white/85 text-lg max-w-xl">{t('collectionsSubtitle')}</p>
        </div>
      )}

      <div className={`${PAGE_SHELL} grid md:grid-cols-3 gap-8`}>
        {collections.map((collection, index) => (
          <motion.div
            key={collection.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -6, transition: { duration: 0.25 } }}
            className="group relative aspect-[16/10] rounded-xl overflow-hidden cursor-pointer ring-1 ring-white/10 shadow-lg shadow-black/40 hover:ring-brand-blue/30"
          >
            <Image
              src={collection.image}
              alt={`${collection.title}: ${collection.description}`}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-700 group-hover:scale-110"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-brand-black/40 group-hover:bg-brand-black/20 transition-colors duration-300" />
            <div className="absolute inset-0 p-8 flex flex-col justify-end">
              <span className="text-[10px] font-bold uppercase tracking-widest text-brand-blue mb-2">
                {t('filmsCount', { count: collection.filmCount })}
              </span>
              <h3 className="text-2xl font-bold mb-2 text-white">{collection.title}</h3>
              <p className="text-sm text-white/90 line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                {collection.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
