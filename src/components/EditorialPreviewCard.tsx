'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { Editorial } from '@/types';
import { getEditorialInternalPath, isExternalEditorialLink } from '@/lib/editorialNav';

const ctaPill =
  'group/cta inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/12 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm transition-colors hover:border-brand-blue/50 hover:bg-white/18';

type Props = {
  editorial: Editorial;
  index: number;
};

export default function EditorialPreviewCard({ editorial, index }: Props) {
  const t = useTranslations('editorial');
  const external = isExternalEditorialLink(editorial);
  const hrefOut = external ? editorial.externalUrl!.trim() : null;
  const hrefIn = getEditorialInternalPath(editorial.id);
  const ctaLabel = external ? t('readMore') : t('readEssay');
  const cat = editorial.category?.trim() || 'Prensa';

  const imgWrapClass =
    'relative block aspect-[16/10] w-full overflow-hidden sm:aspect-[16/9] md:aspect-[5/3]';

  const img = (
    <>
      <Image
        src={editorial.image}
        alt={t('imageAlt', {
          title: editorial.title,
          category: cat,
        })}
        fill
        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        sizes="(max-width: 768px) 100vw, 45vw"
        referrerPolicy="no-referrer"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-brand-black/85 via-brand-black/20 to-transparent"
        aria-hidden
      />
    </>
  );

  const authorLine =
    editorial.author && editorial.author !== '—' ? (
      <div className="mb-5 flex min-w-0 items-center gap-3 text-sm text-white/60">
        {editorial.authorImage ? (
          <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full ring-1 ring-white/20">
            <Image
              src={editorial.authorImage}
              alt={t('authorPhotoAlt', { name: editorial.author })}
              fill
              className="object-cover"
              sizes="36px"
              referrerPolicy="no-referrer"
            />
          </div>
        ) : null}
        <div className="min-w-0">
          <span className="block truncate font-medium text-white/90">{editorial.author}</span>
          <span className="text-xs text-white/45">{editorial.date}</span>
        </div>
      </div>
    ) : (
      <p className="mb-5 text-sm text-white/50">{editorial.date}</p>
    );

  const cta = external ? (
    <a
      href={hrefOut!}
      target="_blank"
      rel="noopener noreferrer"
      className={ctaPill}
    >
      <span>{ctaLabel}</span>
      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/cta:translate-x-0.5" />
    </a>
  ) : (
    <Link href={hrefIn} className={ctaPill}>
      <span>{ctaLabel}</span>
      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/cta:translate-x-0.5" />
    </Link>
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08 }}
      className="group grid items-stretch gap-0 overflow-hidden rounded-xl bg-brand-black shadow-2xl shadow-black/50 ring-1 ring-white/10 transition-shadow hover:shadow-[0_0_42px_-12px_rgba(0,114,206,0.35)] md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-0"
      data-role="editorial-card"
    >
      {external ? (
        <a href={hrefOut!} target="_blank" rel="noopener noreferrer" className={imgWrapClass}>
          {img}
        </a>
      ) : (
        <Link href={hrefIn} className={imgWrapClass}>
          {img}
        </Link>
      )}

      <div className="flex flex-col justify-center border-t border-white/10 px-5 pb-5 pt-4 sm:px-6 sm:pb-6 md:border-t-0 md:border-l md:px-8 md:pb-8 md:pl-8 md:pr-8 md:pt-8">
        <span className="-mt-0.5 mb-2 block text-[10px] font-bold uppercase tracking-[0.24em] text-brand-blue md:mb-3">
          {cat}
        </span>
        <h2 className="mb-3 text-2xl font-bold leading-tight tracking-tight text-white md:text-3xl">
          {external ? (
            <a
              href={hrefOut!}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-brand-blue transition-colors"
            >
              {editorial.title}
            </a>
          ) : (
            <Link href={hrefIn} className="hover:text-brand-blue transition-colors">
              {editorial.title}
            </Link>
          )}
        </h2>
        {editorial.subtitle ? (
          <p className="mb-4 line-clamp-3 text-base leading-snug text-white/70 md:text-lg">
            &ldquo;{editorial.subtitle}&rdquo;
          </p>
        ) : null}
        {authorLine}
        {cta}
        {editorial.body ? (
          <div
            className="editorial-html-body mt-6 max-w-prose border-t border-white/10 pt-6 text-sm leading-relaxed text-white/60 line-clamp-6 md:text-base md:line-clamp-5"
            dangerouslySetInnerHTML={{ __html: editorial.body }}
          />
        ) : null}
      </div>
    </motion.article>
  );
}
