'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useTranslations } from 'next-intl';
import SafeImage from '@/components/SafeImage';
import { Link } from '@/i18n/navigation';
import { getEditorialInternalPath, isExternalEditorialLink } from '@/lib/editorialNav';
import { MOTION_DURATION, MOTION_EASE, MOTION_HERO_CROSSFADE } from '@/lib/motion';
import type { Editorial } from '@/types';

const SLIDE_MS = 6000;

export default function EditorialNewsBanner({ items }: { items: Editorial[] }) {
  const t = useTranslations('pages.editorial');
  const tEditorial = useTranslations('editorial');
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = items.length;
  const item = items[index % Math.max(1, total)];

  const goTo = useCallback((next: number) => {
    setIndex(((next % total) + total) % total);
  }, [total]);

  useEffect(() => {
    if (total <= 1 || paused || reduceMotion) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % total), SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [index, total, paused, reduceMotion]);

  if (!item) return null;

  const external = isExternalEditorialLink(item);
  const href = external ? item.externalUrl!.trim() : getEditorialInternalPath(item.id);
  const category = item.category?.trim() || tEditorial('defaultCategory');
  const overlayClass =
    'absolute inset-0 z-[1] rounded-[inherit] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-highlight';

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t('title')}
      className="relative flex flex-col overflow-hidden md:grid md:min-h-[clamp(20rem,36vw,36rem)] md:grid-cols-[minmax(0,4fr)_minmax(0,9fr)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className="sr-only" aria-live="polite">
        {t('carouselStatus', { current: index + 1, total })}
      </span>

      <div className="relative aspect-[16/10] w-full overflow-hidden bg-black md:order-2 md:aspect-auto">
        <AnimatePresence initial={false}>
          <m.div
            key={item.id}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : MOTION_HERO_CROSSFADE, ease: MOTION_EASE }}
          >
            <SafeImage
              src={item.image}
              alt={tEditorial('imageAlt', { title: item.title, category })}
              fill
              priority={index === 0}
              sizes="(max-width: 768px) 100vw, 62vw"
              quality={90}
              className="object-cover"
              referrerPolicy="no-referrer"
            />
          </m.div>
        </AnimatePresence>
        {total > 1 ? (
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label={t('carouselNextAria')}
            className="absolute right-3 top-1/2 z-[2] -translate-y-1/2 rounded-full bg-black/85 p-2 text-white shadow-lg transition-colors hover:text-brand-highlight md:right-5"
          >
            <ChevronRight size={20} strokeWidth={2.5} />
          </button>
        ) : null}
      </div>

      <div className="relative flex flex-col justify-center gap-6 py-6 md:order-1 md:py-10 md:pr-10 lg:pr-14">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={item.id}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : MOTION_DURATION, ease: MOTION_EASE }}
          >
            <h2 className="line-clamp-5 font-ui font-normal uppercase leading-[1.15] text-[#162745] [font-size:clamp(1.3rem,2.3vw,2.25rem)]">
              {item.title}
            </h2>
          </m.div>
        </AnimatePresence>

        {total > 1 ? (
          <div data-news-dots className="relative z-[2] flex gap-1.5 md:absolute md:bottom-6 md:left-0">
            {items.map((entry, i) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={t('carouselStatus', { current: i + 1, total })}
                aria-current={i === index ? 'true' : undefined}
                className={
                  i === index
                    ? 'h-1.5 w-6 bg-brand-highlight'
                    : 'h-1.5 w-1.5 bg-[#162745]/35 transition-colors hover:bg-[#162745]'
                }
              />
            ))}
          </div>
        ) : null}
      </div>

      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={overlayClass}>
          <span className="sr-only">{`${tEditorial('readMore')}: ${item.title}`}</span>
        </a>
      ) : (
        <Link href={href} className={overlayClass}>
          <span className="sr-only">{`${tEditorial('readMore')}: ${item.title}`}</span>
        </Link>
      )}
    </section>
  );
}
