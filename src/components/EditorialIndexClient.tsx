'use client';

import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import InnerLayout from '@/components/InnerLayout';
import EditorialNewsBanner from '@/components/EditorialNewsBanner';
import EditorialPreviewCard from '@/components/EditorialPreviewCard';
import PublicPageHeader from '@/components/PublicPageHeader';
import SectionReveal from '@/components/SectionReveal';
import { Link } from '@/i18n/navigation';
import type { Editorial } from '@/types';

type Props = {
  footer: ReactNode;
  banner: Editorial[];
  rest: Editorial[];
  page: number;
  pages: number;
  total: number;
  pageSize: number;
};

function pageHref(n: number) {
  return n <= 1 ? '/editorial' : `/editorial?page=${n}`;
}

function pageWindow(page: number, pages: number): Array<number | 'gap'> {
  const wanted = [1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages);
  const nums = [...new Set(wanted)].sort((a, b) => a - b);
  const out: Array<number | 'gap'> = [];
  let prev = 0;
  for (const n of nums) {
    if (prev && n - prev > 1) out.push('gap');
    out.push(n);
    prev = n;
  }
  return out;
}

const pageBtn =
  'inline-flex h-9 min-w-9 items-center justify-center rounded-full px-2.5 font-sans text-sm text-[#162745] transition-colors hover:bg-brand-highlight hover:text-[#162745]';

export default function EditorialIndexClient({
  footer,
  banner,
  rest,
  page,
  pages,
  total,
  pageSize,
}: Props) {
  const t = useTranslations('pages.editorial');
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <InnerLayout footer={footer} page="news">
      <main className="min-h-[50vh]">
        <PublicPageHeader title={t('title')} lead={t('lead')} shellClassName="news-shell" />
        {banner.length === 0 && rest.length === 0 ? (
          <p className="news-shell py-16 text-center text-base text-[#162745]/70">{t('empty')}</p>
        ) : (
          <div className="news-shell pb-16 md:pb-24">
            {banner.length > 0 ? <EditorialNewsBanner items={banner} /> : null}
            {rest.length > 0 ? (
              <SectionReveal className="mt-10 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 md:mt-14 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
                {rest.map((editorial, index) => (
                  <EditorialPreviewCard
                    key={editorial.id}
                    editorial={editorial}
                    index={index}
                    variant="plain"
                  />
                ))}
              </SectionReveal>
            ) : null}
            {pages > 1 ? (
              <nav aria-label={t('pageLabel')} className="mt-12 flex flex-col items-center gap-4 md:mt-16">
                <p className="font-sans text-sm text-[#162745]/70">
                  {t('pageRange', { from, to, total })}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {page <= 1 ? (
                    <span className="inline-flex h-9 items-center gap-1 rounded-full px-3 font-sans text-sm text-[#162745]/35">
                      <ChevronLeft className="h-4 w-4" aria-hidden />
                      {t('pagePrev')}
                    </span>
                  ) : (
                    <Link href={pageHref(page - 1)} className={`${pageBtn} gap-1 px-3`}>
                      <ChevronLeft className="h-4 w-4" aria-hidden />
                      {t('pagePrev')}
                    </Link>
                  )}
                  {pageWindow(page, pages).map((item, i) =>
                    item === 'gap' ? (
                      <span key={`gap-${i}`} className="px-1 text-sm text-[#162745]/45" aria-hidden>
                        …
                      </span>
                    ) : item === page ? (
                      <span
                        key={item}
                        aria-current="page"
                        className="inline-flex h-9 min-w-9 items-center justify-center rounded-full bg-brand-highlight px-2.5 font-sans text-sm font-semibold text-[#162745]"
                      >
                        {item}
                      </span>
                    ) : (
                      <Link key={item} href={pageHref(item)} className={pageBtn}>
                        {item}
                      </Link>
                    ),
                  )}
                  {page >= pages ? (
                    <span className="inline-flex h-9 items-center gap-1 rounded-full px-3 font-sans text-sm text-[#162745]/35">
                      {t('pageNext')}
                      <ChevronRight className="h-4 w-4" aria-hidden />
                    </span>
                  ) : (
                    <Link href={pageHref(page + 1)} className={`${pageBtn} gap-1 px-3`}>
                      {t('pageNext')}
                      <ChevronRight className="h-4 w-4" aria-hidden />
                    </Link>
                  )}
                </div>
              </nav>
            ) : null}
          </div>
        )}
      </main>
    </InnerLayout>
  );
}
