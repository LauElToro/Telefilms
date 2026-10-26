/**
 * Sincroniza posters/backdrops desde carpeta local a Vercel Blob (`diamontfilms/films/…`)
 * y actualiza las URLs en la DB.
 *
 * Convención:
 * - Fuente: `seed-assets/films/posters/<slug>.(png|jpg|jpeg|webp)`
 * - Fuente: `seed-assets/films/backdrops/<slug>.(png|jpg|jpeg|webp)`
 *
 * Si no existe `seed-assets/…` no hace nada (no falla).
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { put } from '@vercel/blob';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const ROOT = process.cwd();
const SRC_BASE = join(ROOT, 'seed-assets', 'films');
const SRC_POSTERS = join(SRC_BASE, 'posters');
const SRC_BACKDROPS = join(SRC_BASE, 'backdrops');

const exts = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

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

async function uploadSeed(kind, filename, bytes, ext) {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!token) throw new Error('Falta BLOB_READ_WRITE_TOKEN');
  const blob = await put(`diamontfilms/films/${kind}/${filename}`, bytes, {
    access: 'public',
    token,
    contentType: MIME[ext] || 'application/octet-stream',
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  return blob.url;
}

async function main() {
  const posters = listBySlug(SRC_POSTERS);
  const backdrops = listBySlug(SRC_BACKDROPS);

  if (posters.size === 0 && backdrops.size === 0) {
    console.log('[sync-posters] No hay imágenes en seed-assets; omito.');
    return;
  }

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
      const dstName = `${slug}${p.ext}`;
      patch.thumbnailUrl = await uploadSeed('posters', dstName, readFileSync(join(SRC_POSTERS, p.name)), p.ext);
      copied += 1;
    }

    if (b) {
      const dstName = `${slug}${b.ext}`;
      patch.backdropUrl = await uploadSeed('backdrops', dstName, readFileSync(join(SRC_BACKDROPS, b.name)), b.ext);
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

