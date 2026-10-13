'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import type { Editorial, Collection } from '@/types';
import { PAGE_SHELL } from '@/constants/layout';
import SectionReveal from '@/components/SectionReveal';
import { getEditorialInternalPath, isExternalEditorialLink } from '@/lib/editorialNav';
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

  return (
    <article className="pb-16 text-white md:pb-24">
      <header className={`${PAGE_SHELL} max-w-4xl`}>
        {cat ? (
          <p className="font-ui text-[10px] font-semibold uppercase tracking-[0.28em] text-brand-muted">{cat}</p>
        ) : null}
        <h1 className="mt-3 text-balance font-ui text-[clamp(2.2rem,5vw,4.2rem)] font-bold leading-[1.05] tracking-tight">
          {editorial.title}
        </h1>
        {editorial.subtitle ? (
          <p className="mt-5 max-w-2xl font-ui text-lg font-semibold leading-snug text-white/75">{editorial.subtitle}</p>
        ) : null}
        {editorial.date ? <p className="mt-4 font-sans text-sm text-brand-muted">{editorial.date}</p> : null}
      </header>

      <div className={`${PAGE_SHELL} mt-8`}>
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
          <Image
            src={editorial.image}
            alt={t('imageAlt', { title: editorial.title, category: cat })}
            fill
            priority
            sizes="100vw"
            className="object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>

      {editorial.body ? (
        <div
          className={`${PAGE_SHELL} editorial-html-body mt-10 max-w-3xl text-base leading-[1.85] text-white/80 md:text-lg`}
          dangerouslySetInnerHTML={{ __html: editorial.body }}
        />
      ) : null}

      {hasVideoBlock ? (
        <div className={`${PAGE_SHELL} mt-10 max-w-3xl space-y-8`}>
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

      {related.length > 0 ? (
        <section className={`${PAGE_SHELL} mt-16 border-t border-white/10 pt-12`} aria-labelledby="related-news-heading">
          <h2 id="related-news-heading" className="font-ui text-sm font-semibold uppercase tracking-[0.22em]">
            {tPage('related')}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => {
              const external = isExternalEditorialLink(item);
              const href = external ? item.externalUrl!.trim() : getEditorialInternalPath(item.id);
              const card = (
                <>
                  <div className="relative aspect-[16/10] overflow-hidden bg-black">
                    <Image src={item.image} alt="" fill sizes="33vw" className="object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <h3 className="mt-2.5 line-clamp-2 font-ui text-[13px] font-semibold leading-snug group-hover:text-brand-highlight">
                    {item.title}
                  </h3>
                </>
              );
              return external ? (
                <a key={item.id} href={href} target="_blank" rel="noopener noreferrer" className="group block">
                  {card}
                </a>
              ) : (
                <Link key={item.id} href={href} className="group block">
                  {card}
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
    </article>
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
