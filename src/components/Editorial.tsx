'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import type { Editorial, Collection } from '@/types';
import { ArrowRight } from 'lucide-react';
import { PAGE_SHELL } from '@/constants/layout';

interface EditorialSectionProps {
  editorial: Editorial;
}

export function EditorialSection({ editorial }: EditorialSectionProps) {
  const t = useTranslations('editorial');

  return (
    <section className="py-20 md:py-32 bg-white text-brand-black overflow-hidden">
      <div className={`${PAGE_SHELL} grid md:grid-cols-2 gap-12 md:gap-24 items-center`}>
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-brand-blue mb-4 block">
            {editorial.category}
          </span>
          <h2 className="text-5xl md:text-7xl font-serif font-bold tracking-tighter mb-6 leading-tight">
            {editorial.title}
          </h2>
          <p className="text-xl md:text-2xl font-serif italic text-gray-600 mb-8">
            &ldquo;{editorial.subtitle}&rdquo;
          </p>
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-full bg-gray-200" />
            <div>
              <p className="font-bold text-sm">{editorial.author}</p>
              <p className="text-xs text-gray-500">{editorial.date}</p>
            </div>
          </div>
          <motion.button
            type="button"
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            className="group flex items-center gap-3 font-bold text-lg border-b-2 border-brand-black pb-1 hover:border-brand-blue transition-colors"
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
          className="group relative aspect-square md:aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl ring-1 ring-black/5"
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
}

export function CollectionGrid({ collections }: CollectionGridProps) {
  const t = useTranslations('editorial');

  return (
    <section className="py-20 md:py-32">
      <div className={`${PAGE_SHELL} mb-12`}>
        <h2 className="text-3xl md:text-5xl font-bold tracking-tighter mb-4">
          {t('collectionsTitle')}
        </h2>
        <p className="text-white/85 text-lg max-w-xl">{t('collectionsSubtitle')}</p>
      </div>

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
              <h3 className="text-2xl font-bold mb-2">{collection.title}</h3>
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
