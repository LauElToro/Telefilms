'use client';

import { useTranslations } from 'next-intl';
import { HOME_CATALOG_ANCHOR_ID } from '@/constants/layout';
import { formatFilmYear } from '@/lib/filmYear';
import type { HeroSlide } from '@/lib/cms/films';
import type { Film } from '@/types';
import { isDirectVideoFileUrl } from '@/lib/blobMedia';
import { extractYoutubeVideoId } from '@/lib/youtube';
import CinematicCarousel, { type CinematicSlide } from '@/components/hero/CinematicCarousel';

type BackdropAlt = (title: string, year: number) => string;

function filmPlayback(film: Film): Pick<CinematicSlide, 'videoFile' | 'youtubeId'> {
  const video = film.videoUrl?.trim() ?? '';
  const youtubeFromUrl = video ? extractYoutubeVideoId(video) : null;
  if (video && !youtubeFromUrl && isDirectVideoFileUrl(video)) {
    return { videoFile: video, youtubeId: null };
  }
  return { youtubeId: film.youtubeTrailerId?.trim() || youtubeFromUrl || null };
}

function toCinematic(s: HeroSlide, backdropAlt: BackdropAlt): CinematicSlide {
  if (s.kind === 'film') {
    return {
      key: `film:${s.film.id}`,
      image: s.film.backdrop,
      imageAlt: backdropAlt(s.film.title, s.film.year),
      title: s.film.title,
      synopsis: s.film.description.trim(),
      href: `/film/${s.film.id}`,
      seconds: s.seconds,
      ...filmPlayback(s.film),
    };
  }
  const title = (s.banner.title ?? '').trim();
  const video = s.banner.videoUrl?.trim() ?? '';
  const isFile = Boolean(video) && isDirectVideoFileUrl(video);
  return {
    key: `banner:${s.banner.id}`,
    image: s.banner.imageUrl,
    imageAlt: backdropAlt(title || 'Diamond Films', s.banner.year ?? new Date().getFullYear()),
    title,
    synopsis: (s.banner.subtitle ?? '').trim(),
    href: s.banner.linkUrl?.trim() || null,
    seconds: s.seconds,
    videoFile: isFile ? video : undefined,
    youtubeId: video && !isFile ? extractYoutubeVideoId(video) : null,
  };
}

export default function HeroByVersion({ slides }: { slides: HeroSlide[] }) {
  const t = useTranslations('hero');
  if (slides.length === 0) return null;
  const backdropAlt: BackdropAlt = (title, year) => t('backdropAlt', { title, year: formatFilmYear(year) });
  return (
    <CinematicCarousel
      slides={slides.map((s) => toCinematic(s, backdropAlt))}
      scrollTargetId={HOME_CATALOG_ANCHOR_ID}
      srHeading={t('h1Sr')}
      labels={{
        readMore: t('readMore'),
        prev: t('carouselPrevAria'),
        next: t('carouselNextAria'),
        status: (current, total) => t('carouselStatus', { current, total }),
        scrollDown: t('scrollDownAria'),
      }}
    />
  );
}
