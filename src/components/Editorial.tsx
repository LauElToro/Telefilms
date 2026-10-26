'use client';

import SafeImage from '@/components/SafeImage';
import { useLocale, useTranslations } from 'next-intl';
import type { Editorial, Collection } from '@/types';
import { PAGE_SHELL } from '@/constants/layout';
import SectionReveal from '@/components/SectionReveal';
import EditorialPreviewCard from '@/components/EditorialPreviewCard';
import EditorialShare from '@/components/EditorialShare';
import { SEE_ALL } from '@/components/publicUi';
import { Link } from '@/i18n/navigation';
import { getEditorialInternalPath, isExternalEditorialLink } from '@/lib/editorialNav';
import { isDirectVideoFileUrl } from '@/lib/blobMedia';
import { extractYoutubeVideoId } from '@/lib/youtube';

interface EditorialSectionProps {
  editorial: Editorial;
  related?: Editorial[];
}

function RelatedListItem({ item }: { item: Editorial }) {
  const external = isExternalEditorialLink(item);
  const body = (
    <>
      <span className="relative aspect-video w-28 shrink-0 overflow-hidden bg-black xl:w-32">
        <SafeImage src={item.image} alt="" fill sizes="128px" className="object-cover" referrerPolicy="no-referrer" />
      </span>
      <span className="line-clamp-3 font-ui text-[13px] font-semibold leading-snug text-white transition-colors group-hover:text-brand-highlight">
        {item.title}
      </span>
    </>
  );
  const className = 'group flex items-start gap-3';
  return external ? (
    <a href={item.externalUrl!.trim()} target="_blank" rel="noopener noreferrer" className={className}>
      {body}
    </a>
  ) : (
    <Link href={getEditorialInternalPath(item.id)} className={className}>
      {body}
    </Link>
  );
}

export function EditorialSection({ editorial, related = [] }: EditorialSectionProps) {
  const t = useTranslations('editorial');
  const tPage = useTranslations('pages.article');
  const locale = useLocale();
  const rawCat = editorial.category?.trim();
  const cat =
    rawCat && locale === 'en' && rawCat === 'Prensa' ? t('defaultCategory') : rawCat || t('defaultCategory');
  const fileVideo = editorial.videoUrl && isDirectVideoFileUrl(editorial.videoUrl) ? editorial.videoUrl : '';
  const youtubeId =
    editorial.youtubeId?.trim() ||
    (editorial.videoUrl ? extractYoutubeVideoId(editorial.videoUrl) : null) ||
    '';
  const hasVideoBlock = Boolean(fileVideo || youtubeId);
  const author = editorial.author && editorial.author !== '—' ? editorial.author : '';

  return (
    <>
      <div
        className={`${PAGE_SHELL} grid gap-10 pb-16 md:pb-24 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_23rem] xl:gap-16`}
      >
        <article className="min-w-0 text-white">
          <header>
            {cat ? (
              <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-highlight">{cat}</p>
            ) : null}
            <h1 className="mt-4 max-w-5xl text-balance font-ui [font-size:clamp(2rem,4.2vw,4rem)] font-bold leading-[1.06] tracking-tight text-white">
              {editorial.title}
            </h1>
            {editorial.subtitle ? (
              <p className="mt-5 max-w-4xl text-pretty font-ui text-lg font-semibold leading-snug text-white/60 md:text-xl">
                {editorial.subtitle}
              </p>
            ) : null}
            <div className="mt-8 flex flex-col gap-4 border-y border-white/10 py-4 sm:flex-row sm:items-center sm:justify-between lg:hidden">
              <p className="font-sans text-sm text-brand-muted">
                {author ? (
                  <span className="inline-flex items-center gap-2 text-white">
                    {editorial.authorImage ? (
                      <span className="relative h-8 w-8 overflow-hidden rounded-full bg-white/10">
                        <SafeImage src={editorial.authorImage} alt="" fill sizes="32px" className="object-cover" />
                      </span>
                    ) : null}
                    {author}
                  </span>
                ) : null}
                {author && editorial.date ? <span aria-hidden> · </span> : null}
                {editorial.date ? <time>{editorial.date}</time> : null}
              </p>
              <EditorialShare title={editorial.title} />
            </div>
          </header>

          <div className="relative mt-8 aspect-video w-full overflow-hidden bg-black lg:mt-10 lg:aspect-[2/1]">
            <SafeImage
              src={editorial.image}
              alt={t('imageAlt', { title: editorial.title, category: cat })}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 75vw"
              quality={90}
              className="object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          {editorial.body ? (
            <div
              className="editorial-html-body mt-10 max-w-4xl font-sans text-[1.0625rem] leading-[1.8] text-white/80 md:mt-12 md:text-lg"
              dangerouslySetInnerHTML={{ __html: editorial.body }}
            />
          ) : null}

          {hasVideoBlock ? (
            <div className="mt-12 max-w-4xl space-y-8">
              {youtubeId ? (
                <div className="aspect-video w-full overflow-hidden bg-black">
                  <iframe
                    title={editorial.title}
                    src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`}
                    className="h-full w-full min-h-[200px]"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              ) : null}
              {fileVideo ? (
                <video className="w-full bg-black" controls playsInline preload="metadata" src={fileVideo}>
                  <track kind="captions" />
                </video>
              ) : null}
            </div>
          ) : null}
        </article>

        <aside className="hidden lg:block">
          <div className="sticky top-28 space-y-10">
            <div className="space-y-5 border-y border-white/10 py-5">
              <p className="font-sans text-sm text-brand-muted">
                {author ? (
                  <span className="flex items-center gap-2 text-base text-white">
                    {editorial.authorImage ? (
                      <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white/10">
                        <SafeImage src={editorial.authorImage} alt="" fill sizes="36px" className="object-cover" />
                      </span>
                    ) : null}
                    {author}
                  </span>
                ) : null}
                {editorial.date ? <time>{editorial.date}</time> : null}
              </p>
              <EditorialShare title={editorial.title} />
            </div>

            {related.length > 0 ? (
              <nav aria-labelledby="aside-related-heading">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 id="aside-related-heading" className="font-ui text-xl font-bold tracking-tight text-white">
                    {tPage('related')}
                  </h2>
                  <Link href="/editorial" className={SEE_ALL}>
                    {tPage('seeAll')}
                  </Link>
                </div>
                <ul className="mt-5 space-y-5">
                  {related.map((item) => (
                    <li key={item.id}>
                      <RelatedListItem item={item} />
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section
          aria-labelledby="related-news-heading"
          data-surface="soft"
          className="border-t border-white/10 pb-14 md:pb-20 lg:hidden"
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
            <div className="mt-8 grid grid-cols-1 gap-8 min-[480px]:grid-cols-2 min-[480px]:gap-4 sm:grid-cols-3">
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
            <SafeImage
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
