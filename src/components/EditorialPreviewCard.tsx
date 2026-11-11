'use client';

import SafeImage from '@/components/SafeImage';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { Editorial } from '@/types';
import { getEditorialInternalPath, isExternalEditorialLink } from '@/lib/editorialNav';

const ctaPill =
  'group/cta inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.08] px-2.5 py-1.5 font-sans text-[9px] font-normal uppercase tracking-[0.12em] text-white/90 transition-colors hover:border-brand-highlight/45 hover:bg-white/14';

type Props = {
  editorial: Editorial;
  index: number;
  /** Home y listado: foto + título, sin fecha ni botón de leer. */
  variant?: 'default' | 'plain';
};

export default function EditorialPreviewCard({ editorial, variant = 'default' }: Props) {
  const t = useTranslations('editorial');
  const locale = useLocale();
  const external = isExternalEditorialLink(editorial);
  const hrefOut = external ? editorial.externalUrl!.trim() : null;
  const hrefIn = getEditorialInternalPath(editorial.id);
  const ctaLabel = external ? t('readMore') : t('readEssay');
  const rawCat = editorial.category?.trim();
  const cat =
    rawCat && locale === 'en' && rawCat === 'Prensa' ? t('defaultCategory') : rawCat || t('defaultCategory');

  if (variant === 'plain') {
    const media = (
      <>
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-md bg-black">
          <SafeImage
            src={editorial.image}
            alt={t('imageAlt', { title: editorial.title, category: cat })}
            fill
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            quality={90}
            referrerPolicy="no-referrer"
          />
        </div>
        <h2
          title={editorial.title}
          className="mt-2 line-clamp-2 font-ui text-[12px] font-normal leading-snug text-white/90 transition-colors group-hover:text-brand-highlight"
        >
          {editorial.title}
        </h2>
      </>
    );

    return (
      <article data-role="editorial-card">
        {external ? (
          <a href={hrefOut!} target="_blank" rel="noopener noreferrer" className="group block">
            {media}
          </a>
        ) : (
          <Link href={hrefIn} className="group block">
            {media}
          </Link>
        )}
      </article>
    );
  }

  const imgWrapClass =
    'relative block aspect-[3/2] w-full shrink-0 overflow-hidden sm:aspect-[16/10]';

  const img = (
    <>
      <SafeImage
        src={editorial.image}
        alt={t('imageAlt', {
          title: editorial.title,
          category: cat,
        })}
        fill
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        quality={90}
        referrerPolicy="no-referrer"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-brand-black/35 via-transparent to-transparent"
        aria-hidden
      />
    </>
  );

  const cta = external ? (
    <a
      href={hrefOut!}
      target="_blank"
      rel="noopener noreferrer"
      className={ctaPill}
    >
      <span>{ctaLabel}</span>
      <ArrowRight className="h-3 w-3 transition-transform group-hover/cta:translate-x-0.5" />
    </a>
  ) : (
    <Link href={hrefIn} className={ctaPill}>
      <span>{ctaLabel}</span>
      <ArrowRight className="h-3 w-3 transition-transform group-hover/cta:translate-x-0.5" />
    </Link>
  );

  return (
    <article
      className="group flex h-full flex-col overflow-hidden rounded-lg bg-brand-black/80 ring-1 ring-white/[0.08] transition-[ring-color] duration-300 hover:ring-white/20 md:rounded-xl"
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

      <div className="flex min-h-0 flex-1 flex-col gap-1.5 border-t border-white/10 px-3 pb-3 pt-2.5 sm:gap-2 sm:px-3.5 sm:pb-3.5 sm:pt-3">
        <span className="pr-[0.16em] font-ui text-[9px] font-semibold uppercase leading-normal tracking-[0.16em] text-brand-highlight">
          {cat}
        </span>
        <h2 className="line-clamp-2 font-ui text-[13px] font-semibold leading-snug text-white">
          {external ? (
            <a
              href={hrefOut!}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-brand-highlight"
            >
              {editorial.title}
            </a>
          ) : (
            <Link href={hrefIn} className="transition-colors hover:text-brand-highlight">
              {editorial.title}
            </Link>
          )}
        </h2>
        {editorial.subtitle ? (
          <p className="font-sans text-[11px] leading-snug text-white/55 sm:text-xs">
            &ldquo;{editorial.subtitle}&rdquo;
          </p>
        ) : null}
        {editorial.author && editorial.author !== '—' ? (
          <p className="text-[10px] leading-snug text-white/45">
            <span className="text-white/65">{editorial.author}</span>
            <span className="text-white/30"> · </span>
            <span>{editorial.date}</span>
          </p>
        ) : (
          <p className="text-[10px] text-white/40">{editorial.date}</p>
        )}
        <div className="mt-auto pt-0.5">{cta}</div>
      </div>
    </article>
  );
}
