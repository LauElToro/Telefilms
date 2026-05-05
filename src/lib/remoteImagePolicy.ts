export function shouldUnoptimizeRemoteImage(src: string): boolean {
  try {
    const url = new URL(src);
    const host = url.hostname.toLowerCase();
    // Vercel Blob puede servir assets enormes (posters/masters). Next/Image intenta
    // bajar el original para optimizar y puede superar el límite.
    return host.endsWith('.public.blob.vercel-storage.com');
  } catch {
    // Si es una ruta relativa o inválida, dejamos que Next la maneje normal.
    return false;
  }
}

