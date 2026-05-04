'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import type { Editorial, Collection } from '@/types';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { PAGE_SHELL } from '@/constants/layout';
import { getEditorialInternalPath, isExternalEditorialLink } from '@/lib/editorialNav';

const ctaPill =
  'group/cta inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/12 px-3.5 py-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm transition-colors hover:border-brand-blue/50 hover:bg-white/18';

interface EditorialSectionProps {
  editorial: Editorial;
}

export function EditorialSection({ editorial }: EditorialSectionProps) {
  const t = useTranslations('editorial');
  const locale = useLocale();
  const external = isExternalEditorialLink(editorial);
  const hrefOut = external ? editorial.externalUrl!.trim() : null;
  const hrefIn = getEditorialInternalPath(editorial.id);
  const ctaLabel = external ? t('readMore') : t('readEssay');
  const rawCat = editorial.category?.trim();
  const cat =
    rawCat && locale === 'en' && rawCat === 'Prensa' ? t('defaultCategory') : rawCat || t('defaultCategory');
  const showAuthor = Boolean(editorial.author && editorial.author !== '—');

  const hasVideoBlock = Boolean(editorial.videoUrl || editorial.youtubeId);

  const extraMedia = hasVideoBlock ? (
      <section className="border-t border-white/10 bg-[#050505] py-12 text-white/90 md:py-16">
        <div className={`${PAGE_SHELL} max-w-3xl space-y-8`}>
          {editorial.youtubeId ? (
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black shadow-lg ring-1 ring-white/10">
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
              className="w-full max-w-3xl rounded-xl bg-black shadow-lg ring-1 ring-white/10"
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

  const bodyInCard = editorial.body ? (
    <div
      className="editorial-html-body mt-8 max-w-prose border-t border-white/10 pt-8 text-sm leading-relaxed text-white/65 md:text-base"
      dangerouslySetInnerHTML={{ __html: editorial.body }}
    />
  ) : null;

  const cardShell =
    'overflow-hidden rounded-xl bg-brand-black shadow-2xl shadow-black/50 ring-1 ring-white/10';

  const imageBlock = () => (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55 }}
      whileHover={{
        scale: 1.01,
        transition: { type: 'spring', stiffness: 260, damping: 22 },
      }}
      className="group relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/9] md:aspect-auto md:min-h-[min(72vw,22rem)] md:max-h-[28rem] lg:min-h-[26rem]"
    >
      <Image
        src={editorial.image}
        alt={t('imageAlt', {
          title: editorial.title,
          category: cat,
        })}
        fill
        sizes="(max-width: 768px) 100vw, 50vw"
        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        referrerPolicy="no-referrer"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-brand-black/90 via-brand-black/25 to-transparent md:opacity-95"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-0 shadow-[0_0_0_2px_rgba(0,114,206,0.55)] transition-opacity duration-300 group-hover:opacity-100 md:rounded-xl"
        aria-hidden
      />
    </motion.div>
  );

  const authorBlock =
    showAuthor || editorial.date ? (
      <div className="mb-6 flex items-center gap-3">
        {editorial.authorImage ? (
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full ring-1 ring-white/25">
            <Image
              src={editorial.authorImage}
              alt={
                showAuthor && editorial.author
                  ? t('authorPhotoAlt', { name: editorial.author })
                  : ''
              }
              fill
              className="object-cover"
              sizes="44px"
              referrerPolicy="no-referrer"
            />
          </div>
        ) : null}
        <div className="min-w-0">
          {showAuthor ? (
            <p className="truncate text-sm font-bold text-white">{editorial.author}</p>
          ) : null}
          <p className="text-xs text-white/50">{editorial.date}</p>
        </div>
      </div>
    ) : null;

  const ctaBlock = external ? (
    <motion.a
      href={hrefOut!}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ x: 3 }}
      whileTap={{ scale: 0.98 }}
      className={ctaPill}
    >
      <span>{ctaLabel}</span>
      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/cta:translate-x-0.5" />
    </motion.a>
  ) : (
    <Link href={hrefIn} className="inline-block">
      <motion.span
        whileHover={{ x: 3 }}
        whileTap={{ scale: 0.98 }}
        className={`${ctaPill} cursor-pointer`}
      >
        <span>{ctaLabel}</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/cta:translate-x-0.5" />
      </motion.span>
    </Link>
  );

  return (
    <>
      <section className="overflow-hidden bg-[#050505] py-8 text-white md:py-14 lg:py-16">
        <div className={`${PAGE_SHELL}`}>
          <div
            className={`grid items-stretch gap-0 md:grid-cols-2 md:gap-0 ${cardShell} md:items-center`}
          >
            <div className="order-2 flex flex-col justify-center px-6 pb-6 pt-4 sm:px-8 sm:pb-8 md:order-1 md:px-10 md:pb-10 md:pt-8 lg:px-12 lg:pb-12">
              <motion.div
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55 }}
              >
                <span className="-mt-0.5 mb-2 block text-[10px] font-bold uppercase tracking-[0.28em] text-brand-blue md:mb-3">
                  {cat}
                </span>
                <h2 className="mb-3 text-balance text-3xl font-bold leading-[1.08] tracking-tighter sm:text-4xl md:text-[2.35rem] lg:text-5xl">
                  {editorial.title}
                </h2>
                {editorial.subtitle ? (
                  <p className="mb-5 text-base leading-snug text-white/70 sm:text-lg md:text-xl">
                    &ldquo;{editorial.subtitle}&rdquo;
                  </p>
                ) : null}
                {authorBlock}
                {ctaBlock}
                {bodyInCard}
              </motion.div>
            </div>

            <div className="order-1 md:order-2 md:p-3 md:pl-0">
              {external ? (
                <a href={hrefOut!} target="_blank" rel="noopener noreferrer" className="block">
                  {imageBlock()}
                </a>
              ) : (
                <Link href={hrefIn} className="block">
                  {imageBlock()}
                </Link>
              )}
            </div>
          </div>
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
