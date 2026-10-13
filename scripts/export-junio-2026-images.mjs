/**
 * Reexporta el key art de Junio 2026 desde los originales de "cambios web/Aplicar".
 * El hero se ve a pantalla completa, así que el fondo queda hasta 3840 px y calidad 90.
 * Ejecutar: node scripts/export-junio-2026-images.mjs
 */
import sharp from 'sharp';
import { statSync } from 'fs';

const BACKDROP_MAX = 3840;
const POSTER_MAX = 1400;
const QUALITY = 90;

const items = [
  { file: 'POWER BALLAD.jpg', slug: 'power-ballad', cx: 0.5, trim: false },
  { file: 'DEEP WATER.png', slug: 'deep-water', cx: 0.48, trim: true },
  { file: 'ICE CREAM MAN.jpg', slug: 'ice-cream-man', cx: 0.51, trim: false },
  { file: 'INSACIABLE.png', slug: 'insaciable', cx: 0.47, trim: false },
];

const kb = (path) => `${Math.round(statSync(path).size / 1024)} KB`;

for (const item of items) {
  let pipeline = sharp(`cambios web/Aplicar/${item.file}`, { limitInputPixels: false }).rotate();
  if (item.trim) {
    const scaled = await pipeline
      .resize(BACKDROP_MAX, null, { withoutEnlargement: true })
      .png()
      .toBuffer();
    const trimmed = await sharp(scaled).trim({ background: '#000000', threshold: 20 }).toBuffer();
    pipeline = sharp(trimmed);
  }

  const base = await pipeline.toBuffer();
  const { width: W, height: H } = await sharp(base).metadata();

  const backdrop = `public/films/${item.slug}.webp`;
  await sharp(base)
    .resize(Math.min(W, BACKDROP_MAX), null, { withoutEnlargement: true })
    .webp({ quality: QUALITY, effort: 5, smartSubsample: false })
    .toFile(backdrop);

  const cropW = Math.round(H * (2 / 3));
  const left = Math.max(0, Math.min(W - cropW, Math.round(item.cx * W - cropW / 2)));
  const poster = `public/films/${item.slug}-poster.webp`;
  await sharp(base)
    .extract({ left, top: 0, width: cropW, height: H })
    .resize(Math.min(cropW, POSTER_MAX), null, { withoutEnlargement: true })
    .webp({ quality: QUALITY, effort: 5, smartSubsample: false })
    .toFile(poster);

  const backdropMeta = await sharp(backdrop).metadata();
  const posterMeta = await sharp(poster).metadata();
  console.log(
    item.slug,
    `fondo ${backdropMeta.width}x${backdropMeta.height} ${kb(backdrop)}`,
    `poster ${posterMeta.width}x${posterMeta.height} ${kb(poster)}`,
  );
}
