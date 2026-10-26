import { isBlobStorageUrl } from '@/lib/blobMedia';

/** Los archivos de Blob pueden ser muy pesados: Next/Image no debe redescargarlos para optimizar. */
export function shouldUnoptimizeRemoteImage(src: string): boolean {
  return isBlobStorageUrl(src);
}

