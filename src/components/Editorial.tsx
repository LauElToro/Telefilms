'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import type { Editorial, Collection } from '@/types';
import { PAGE_SHELL } from '@/constants/layout';
import SectionReveal from '@/components/SectionReveal';
import EditorialPreviewCard from '@/components/EditorialPreviewCard';
import EditorialShare from '@/components/EditorialShare';
import { SEE_ALL } from '@/components/publicUi';
import { Link } from '@/i18n/navigation';

interface EditorialSectionProps {
  editorial: Editorial;
  related?: Editorial[];
}

export function EditorialSection({ editorial, related = [] }: EditorialSectionProps) {
  const t = useTranslations('editorial');
  const tPage = useTranslations('pages.article');
  const locale = useLocale();
  const rawCat = editorial.category?.trim();
  const cat =
    rawCat && locale === 'en' && rawCat === 'Prensa' ? t('defaultCategory') : rawCat || t('defaultCategory');
  const hasVideoBlock = Boolean(editorial.videoUrl || editorial.youtubeId);
  const author = editorial.author && editorial.author !== '—' ? editorial.author : '';

  return (
    <>
      <article className="pb-16 text-white md:pb-24">
        <header className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          {cat ? (
            <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-highlight">{cat}</p>
          ) : null}
          <h1 className="mt-4 text-balance font-ui [font-size:clamp(2rem,4.6vw,3.6rem)] font-bold leading-[1.08] tracking-tight text-white">
            {editorial.title}
          </h1>
          {editorial.subtitle ? (
            <p className="mt-5 text-pretty font-ui text-lg font-semibold leading-snug text-white/60 md:text-xl">
              {editorial.subtitle}
            </p>
          ) : null}
          <div className="mt-8 flex flex-col gap-4 border-y border-white/10 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-sans text-sm text-brand-muted">
              {author ? <span className="text-white">{author}</span> : null}
              {author && editorial.date ? <span aria-hidden> · </span> : null}
              {editorial.date ? <time>{editorial.date}</time> : null}
            </p>
            <EditorialShare title={editorial.title} />
          </div>
        </header>

        <div className="mx-auto mt-10 w-full max-w-5xl px-4 sm:px-6">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
            <Image
              src={editorial.image}
              alt={t('imageAlt', { title: editorial.title, category: cat })}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {editorial.body ? (
          <div
            className="editorial-html-body mx-auto mt-12 w-full max-w-2xl px-4 font-sans text-[1.0625rem] leading-[1.8] text-white/80 sm:px-6 md:mt-14 md:text-lg"
            dangerouslySetInnerHTML={{ __html: editorial.body }}
          />
        ) : null}

        {hasVideoBlock ? (
          <div className="mx-auto mt-12 w-full max-w-3xl space-y-8 px-4 sm:px-6">
            {editorial.youtubeId ? (
              <div className="aspect-video w-full overflow-hidden bg-black">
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
              <video className="w-full bg-black" controls playsInline preload="metadata" src={editorial.videoUrl}>
                <track kind="captions" />
              </video>
            ) : null}
          </div>
        ) : null}
      </article>

      {related.length > 0 ? (
        <section
          aria-labelledby="related-news-heading"
          data-surface="soft"
          className="border-t border-white/10 pb-14 md:pb-20"
        >
          <div className={`${PAGE_SHELL} pt-10 md:pt-14`}>
            <div className="flex items-end justify-between gap-6">
              <h2
                id="related-news-heading"
                className="font-ui [font-size:clamp(1.75rem,4vw,2.75rem)] font-bold tracking-tight text-white"
              >
                {tPage('related')}
              </h2>
              <Link href="/editorial" className={`${SEE_ALL} shrink-0 pb-1.5`}>
                {tPage('seeAll')}
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-8 min-[480px]:grid-cols-2 min-[480px]:gap-4 sm:grid-cols-3 lg:gap-5">
              {related.map((item, index) => (
                <EditorialPreviewCard key={item.id} editorial={item} index={index} variant="plain" />
              ))}
            </div>
          </div>
        </section>
      ) : null}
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
          <h2 className="mb-4 font-ui text-3xl font-bold tracking-tight text-white md:text-5xl">
            {t('collectionsTitle')}
          </h2>
          <p className="max-w-xl text-lg text-white/75">{t('collectionsSubtitle')}</p>
        </div>
      )}

      <SectionReveal className={`${PAGE_SHELL} grid gap-8 md:grid-cols-3`}>
        {collections.map((collection) => (
          <div key={collection.id} className="group relative aspect-[16/10] overflow-hidden">
            <Image
              src={collection.image}
              alt={`${collection.title}: ${collection.description}`}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] motion-reduce:transition-none"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-brand-ink/40 transition-colors duration-300 group-hover:bg-brand-ink/20" />
            <div className="absolute inset-0 flex flex-col justify-end p-8">
              <span className="mb-2 font-ui text-[10px] font-semibold uppercase tracking-widest text-brand-highlight">
                {t('filmsCount', { count: collection.filmCount })}
              </span>
              <h3 className="mb-2 font-ui text-2xl font-bold text-white">{collection.title}</h3>
              <p className="font-sans text-sm leading-snug text-white/90 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                {collection.description}
              </p>
            </div>
          </div>
        ))}
      </SectionReveal>
    </section>
  );
}
