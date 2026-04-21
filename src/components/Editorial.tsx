'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import type { Editorial, Collection } from '@/types';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { PAGE_SHELL } from '@/constants/layout';
import { getEditorialInternalPath, isExternalEditorialLink } from '@/lib/editorialNav';

interface EditorialSectionProps {
  editorial: Editorial;
}

export function EditorialSection({ editorial }: EditorialSectionProps) {
  const t = useTranslations('editorial');
  const external = isExternalEditorialLink(editorial);
  const hrefOut = external ? editorial.externalUrl!.trim() : null;
  const hrefIn = getEditorialInternalPath(editorial.id);
  const ctaLabel = external ? t('readMore') : t('readEssay');
  const cat = editorial.category?.trim() || 'Prensa';
  const showAuthor = Boolean(editorial.author && editorial.author !== '—');

  const extraMedia =
    editorial.body || editorial.videoUrl || editorial.youtubeId ? (
      <section className="border-t border-zinc-200 bg-white py-12 text-brand-black md:py-16">
        <div className={`${PAGE_SHELL} max-w-3xl space-y-8`}>
          {editorial.body ? (
            <div className="whitespace-pre-wrap text-base leading-relaxed text-zinc-800 md:text-lg">
              {editorial.body}
            </div>
          ) : null}
          {editorial.youtubeId ? (
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black shadow-lg ring-1 ring-black/10">
              <iframe
                title={editorial.title}
                src={`https://www.youtube-nocookie.com/embed/${editorial.youtubeId}?rel=0`}
                className="h-full w-full min-h-[200px]"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          ) : null}
          {editorial.videoUrl ? (
            <video
              className="w-full max-w-3xl rounded-xl bg-black shadow-lg ring-1 ring-black/10"
              controls
              playsInline
              preload="metadata"
              src={editorial.videoUrl}
            >
              <track kind="captions" />
            </video>
          ) : null}
        </div>
      </section>
    ) : null;

  return (
    <>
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
            {cat}
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-[2.75rem] lg:text-5xl font-serif font-bold tracking-tighter mb-4 leading-[1.1]">
            {editorial.title}
          </h2>
          <p className="text-base sm:text-lg md:text-xl font-serif italic text-gray-600 mb-5 leading-snug">
            &ldquo;{editorial.subtitle}&rdquo;
          </p>
          {showAuthor ? (
            <div className="flex items-center gap-3 mb-6">
              <div className="h-10 w-10 shrink-0 rounded-full bg-gray-200" />
              <div>
                <p className="text-sm font-bold">{editorial.author}</p>
                <p className="text-xs text-gray-500">{editorial.date}</p>
              </div>
            </div>
          ) : (
            <p className="mb-6 text-sm text-gray-500">{editorial.date}</p>
          )}
          {external ? (
            <motion.a
              href={hrefOut!}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              className="group inline-flex items-center gap-3 border-b-2 border-brand-black pb-1 text-base font-bold hover:border-brand-blue transition-colors"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="transition-transform duration-300 group-hover:translate-x-2" />
            </motion.a>
          ) : (
            <Link href={hrefIn} className="inline-block">
              <motion.span
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className="group flex cursor-pointer items-center gap-3 border-b-2 border-brand-black pb-1 text-base font-bold hover:border-brand-blue transition-colors"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="transition-transform duration-300 group-hover:translate-x-2" />
              </motion.span>
            </Link>
          )}
        </motion.div>

        {external ? (
          <a
            href={hrefOut!}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-auto block w-full max-w-lg md:max-w-none"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              whileHover={{
                scale: 1.02,
                transition: { type: 'spring', stiffness: 260, damping: 22 },
              }}
              className="group relative h-52 w-full overflow-hidden rounded-2xl shadow-xl ring-1 ring-black/5 sm:h-60 md:h-64 lg:h-72"
            >
              <Image
                src={editorial.image}
                alt={t('imageAlt', {
                  title: editorial.title,
                  category: cat,
                })}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          </a>
        ) : (
          <Link href={hrefIn} className="mx-auto block w-full max-w-lg md:max-w-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              whileHover={{
                scale: 1.02,
                transition: { type: 'spring', stiffness: 260, damping: 22 },
              }}
              className="group relative h-52 w-full overflow-hidden rounded-2xl shadow-xl ring-1 ring-black/5 sm:h-60 md:h-64 lg:h-72"
            >
              <Image
                src={editorial.image}
                alt={t('imageAlt', {
                  title: editorial.title,
                  category: cat,
                })}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          </Link>
        )}
      </div>
    </section>
    {extraMedia}
    </>
  );
}

interface CollectionGridProps {
  collections: Collection[];
  hideIntro?: boolean;
}

export function CollectionGrid({ collections, hideIntro = false }: CollectionGridProps) {
  const t = useTranslations('editorial');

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
