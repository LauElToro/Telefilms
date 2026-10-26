import { isDirectVideoFileUrl } from '@/lib/blobMedia';
import { extractYoutubeVideoId, youtubeWatchUrl } from '@/lib/youtube';

/** YouTube o archivo de vídeo (Blob, ruta del sitio u otra URL con extensión de vídeo). */
export function isPlayableTrailerUrl(url: string): boolean {
  const t = url.trim();
  if (!t) return false;
  return Boolean(extractYoutubeVideoId(t) || isDirectVideoFileUrl(t));
}

/**
 * Valor del campo de tráiler en el panel.
 * Si hay un archivo, manda el archivo: un id de YouTube viejo no debe taparlo.
 */
export function editorTrailerValue(videoUrl: string | null | undefined, youtubeId: string | null | undefined): string {
  const url = videoUrl?.trim() ?? '';
  if (url && isDirectVideoFileUrl(url)) return url;
  const id = youtubeId?.trim() || (url ? extractYoutubeVideoId(url) : null);
  if (id) return youtubeWatchUrl(id);
  return url;
}
