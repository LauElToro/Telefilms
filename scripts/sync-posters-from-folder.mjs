/**
 * Sincroniza posters/backdrops desde carpeta local a `public/uploads`
 * y actualiza URLs en la DB para que apunten a archivos locales.
 *
 * Convención:
 * - Fuente: `seed-assets/films/posters/<slug>.(png|jpg|jpeg|webp)`
 * - Fuente: `seed-assets/films/backdrops/<slug>.(png|jpg|jpeg|webp)`
 * - Destino: `public/uploads/films/posters/<slug>.<ext>`
 * - Destino: `public/uploads/films/backdrops/<slug>.<ext>`
 *
 * Si no existe `seed-assets/…` no hace nada (no falla).
 */
import { existsSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const ROOT = process.cwd();
const SRC_BASE = join(ROOT, 'seed-assets', 'films');
const SRC_POSTERS = join(SRC_BASE, 'posters');
const SRC_BACKDROPS = join(SRC_BASE, 'backdrops');

const DST_BASE = join(ROOT, 'public', 'uploads', 'films');
const DST_POSTERS = join(DST_BASE, 'posters');
const DST_BACKDROPS = join(DST_BASE, 'backdrops');

const exts = new Set(['.png', '.jpg', '.jpeg', '.webp']);

function listBySlug(dir) {
  if (!existsSync(dir)) return new Map();
  const m = new Map();
  for (const name of readdirSync(dir)) {
    const lower = name.toLowerCase();
    const dot = lower.lastIndexOf('.');
    if (dot <= 0) continue;
    const ext = lower.slice(dot);
    if (!exts.has(ext)) continue;
    const slug = lower.slice(0, dot);
    m.set(slug, { name, ext });
  }
  return m;
}

function ensureDirs() {
  mkdirSync(DST_POSTERS, { recursive: true });
  mkdirSync(DST_BACKDROPS, { recursive: true });
}

function toPublicUrl(kind, filename) {
  return `/uploads/films/${kind}/${filename}`;
}

async function main() {
  const posters = listBySlug(SRC_POSTERS);
  const backdrops = listBySlug(SRC_BACKDROPS);

  if (posters.size === 0 && backdrops.size === 0) {
    console.log('[sync-posters] No hay imágenes en seed-assets; omito.');
    return;
  }

  ensureDirs();

  const films = await prisma.film.findMany({ select: { id: true, title: true } });
  let copied = 0;
  let updated = 0;

  for (const f of films) {
    const slug = String(f.title ?? '')
      .trim()
      .toLowerCase()
      .replace(/['".,]+/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const p = posters.get(slug);
    const b = backdrops.get(slug);

    const patch = {};

    if (p) {
      const src = join(SRC_POSTERS, p.name);
      const dstName = `${slug}${p.ext}`;
      const dst = join(DST_POSTERS, dstName);
      copyFileSync(src, dst);
      patch.thumbnailUrl = toPublicUrl('posters', dstName);
      copied += 1;
    }

    if (b) {
      const src = join(SRC_BACKDROPS, b.name);
      const dstName = `${slug}${b.ext}`;
      const dst = join(DST_BACKDROPS, dstName);
      copyFileSync(src, dst);
      patch.backdropUrl = toPublicUrl('backdrops', dstName);
      copied += 1;
    }

    if (Object.keys(patch).length) {
      await prisma.film.update({ where: { id: f.id }, data: patch });
      updated += 1;
    }
  }

  console.log(`[sync-posters] Copias: ${copied}. Films actualizadas: ${updated}.`);
  console.log('[sync-posters] Nota: el slug se deriva del título. Si no matchea, renombrá archivos al slug o ajustá el script.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

