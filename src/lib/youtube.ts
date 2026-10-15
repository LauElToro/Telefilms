/**
 * Extrae el id de vídeo de YouTube desde una URL watch, shorts o youtu.be (incl. query ?v= y listas).
 */
export function extractYoutubeVideoId(url: string): string | null {
  const u = url.trim();
  if (!u) return null;
  try {
    const parsed = new URL(u);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      return id ? id.split('?')[0] ?? null : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v) return v;
      const m = parsed.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/);
      if (m?.[1]) return m[1];
    }
  } catch {
    return null;
  }
  return null;
}

export function isLikelyYoutubeUrl(url: string): boolean {
  return extractYoutubeVideoId(url) != null;
}

export function youtubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

/**
 * El sitio prioriza `youtubeTrailerId` sobre `videoUrl`: al guardar el tráiler hay que
 * recalcular ambos o queda pegado el ID anterior.
 */
export function trailerFieldsFromUrl(raw: unknown): { videoUrl: string | null; youtubeTrailerId: string | null } {
  const url = typeof raw === 'string' ? raw.trim() : '';
  if (!url) return { videoUrl: null, youtubeTrailerId: null };
  return { videoUrl: url, youtubeTrailerId: extractYoutubeVideoId(url) };
}
