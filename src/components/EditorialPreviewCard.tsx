'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { Editorial } from '@/types';
import { useUiVersion } from '@/components/UiVersionProvider';

type Props = {
  editorial: Editorial;
  index: number;
};

export default function EditorialPreviewCard({ editorial, index }: Props) {
  const t = useTranslations('editorial');
  const { version } = useUiVersion();

  if (version === 'v2') {
    return (
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.08 }}
        className="group grid items-center gap-6 rounded-2xl border border-white/15 bg-white/10 p-5 shadow-[0_20px_56px_-28px_rgba(0,25,55,0.45)] backdrop-blur-md transition-shadow duration-300 hover:border-white/25 hover:shadow-[0_28px_64px_-24px_rgba(0,22,48,0.5)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-10 md:p-8"
      >
        <Link
          href={`/editorial/${editorial.id}`}
          className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl ring-1 ring-white/20 md:aspect-[5/3]"
        >
          <Image
            src={editorial.image}
            alt={t('imageAlt', {
              title: editorial.title,
              category: editorial.category,
            })}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 45vw"
            referrerPolicy="no-referrer"
          />
        </Link>
        <div>
          <span className="mb-2 inline-block rounded-full border border-white/12 bg-[#040b14]/30 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-100">
            {editorial.category}
          </span>
          <h2 className="mb-3 text-2xl font-bold leading-tight tracking-tight text-white md:text-3xl">
            <Link
              href={`/editorial/${editorial.id}`}
              className="transition-colors hover:text-cyan-100"
            >
              {editorial.title}
            </Link>
          </h2>
          <p className="mb-5 line-clamp-3 border-l-2 border-cyan-200/40 pl-3 text-base text-white/85 md:text-lg">
            {editorial.subtitle}
          </p>
          <div className="mb-5 flex flex-wrap items-center gap-4 text-sm text-cyan-100/65">
            <span className="font-semibold text-white">{editorial.author}</span>
            <span>{editorial.date}</span>
          </div>
          <Link
            href={`/editorial/${editorial.id}`}
            className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm transition-colors hover:border-white/35 hover:bg-white/16"
          >
            {t('readEssay')}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </motion.article>
    );
  }

  if (version === 'v3') {
    return (
      <motion.article
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.08 }}
        className="group grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-10 items-center rounded-sm border border-stone-200 bg-white p-5 md:p-8 shadow-sm hover:shadow-md transition-shadow"
      >
        <Link
          href={`/editorial/${editorial.id}`}
          className="relative block aspect-[16/10] md:aspect-[5/3] w-full overflow-hidden rounded-sm ring-1 ring-stone-200"
        >
          <Image
            src={editorial.image}
            alt={t('imageAlt', {
              title: editorial.title,
              category: editorial.category,
            })}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 45vw"
            referrerPolicy="no-referrer"
          />
        </Link>
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-800 mb-2 block">
            {editorial.category}
          </span>
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-stone-900 tracking-tight mb-3 leading-tight">
            <Link href={`/editorial/${editorial.id}`} className="hover:text-amber-900 transition-colors">
              {editorial.title}
            </Link>
          </h2>
          <p className="text-stone-600 font-serif italic text-base md:text-lg mb-5 line-clamp-3">
            &ldquo;{editorial.subtitle}&rdquo;
          </p>
          <div className="flex flex-wrap items-center gap-4 text-sm text-stone-500 mb-5">
            <span className="font-semibold text-stone-800">{editorial.author}</span>
            <span>{editorial.date}</span>
          </div>
          <Link
            href={`/editorial/${editorial.id}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-amber-800 hover:text-amber-950 transition-colors"
          >
            {t('readEssay')}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08 }}
      className="group grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-10 items-center rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:p-8 hover:border-brand-blue/30 transition-colors"
    >
      <Link
        href={`/editorial/${editorial.id}`}
        className="relative block aspect-[16/10] md:aspect-[5/3] w-full overflow-hidden rounded-xl ring-1 ring-white/10"
      >
        <Image
          src={editorial.image}
          alt={t('imageAlt', {
            title: editorial.title,
            category: editorial.category,
          })}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 45vw"
          referrerPolicy="no-referrer"
        />
      </Link>

      <div>
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-blue mb-2 block">
          {editorial.category}
        </span>
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-white tracking-tight mb-3 leading-tight">
          <Link href={`/editorial/${editorial.id}`} className="hover:text-brand-blue transition-colors">
            {editorial.title}
          </Link>
        </h2>
        <p className="text-white/75 font-serif italic text-base md:text-lg mb-5 line-clamp-3">
          &ldquo;{editorial.subtitle}&rdquo;
        </p>
        <div className="flex flex-wrap items-center gap-4 text-sm text-white/60 mb-5">
          <span className="font-medium text-white/90">{editorial.author}</span>
          <span>{editorial.date}</span>
        </div>
        <Link
          href={`/editorial/${editorial.id}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-white hover:text-brand-blue transition-colors"
        >
          {t('readEssay')}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </motion.article>
  );
}
