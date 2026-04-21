/**
 * Sube JPG/JPEG de una carpeta local a Vercel Blob (WebP optimizado) y actualiza Film en la BD.
 *
 * Requisitos en .env: BLOB_READ_WRITE_TOKEN, PRISMA_DATABASE_URL
 *
 * Uso (desde la raíz del repo):
 *   node --env-file=.env scripts/sync-posters-from-folder.mjs "C:\ruta\a\carpeta"
 *   node --env-file=.env scripts/sync-posters-from-folder.mjs "C:\ruta" --dry-run
 *   node --env-file=.env scripts/sync-posters-from-folder.mjs "C:\ruta" --backdrop-too
 *
 * Si `node --env-file` no está disponible, cargá las variables en el entorno antes de ejecutar.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { basename, extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import { put } from '@vercel/blob';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));

const IMAGE_MAX_W = 1920;
const WEBP_QUALITY = 82;
const BLOB_PREFIX = 'films/img';

function loadDotEnvFallback() {
  try {
    const p = join(__dirname, '..', '.env');
    const raw = readFileSync(p, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const i = t.indexOf('=');
      if (i <= 0) continue;
      const k = t.slice(0, i).trim();
      let v = t.slice(i + 1).trim();
      if (
        (v.startsWith('"') && v.endsWith('"')) ||
        (v.startsWith("'") && v.endsWith("'"))
      ) {
        v = v.slice(1, -1);
      }
      if (process.env[k] === undefined) process.env[k] = v;
    }
  } catch {
    /* sin .env */
  }
}

if (!process.env.BLOB_READ_WRITE_TOKEN) loadDotEnvFallback();

/** Clave estable para comparar nombre de archivo con película (minúsculas, sin acentos, solo a-z0-9). */
function normKey(s) {
  let x = String(s)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/\.(jpe?g)$/i, '')
    .replace(/hatefull/g, 'hateful'); // typo frecuente en nombres de archivo
  x = x.replace(/[^a-z0-9]+/g, '').trim();
  return x;
}

/** "The Hunger Games" → "Hunger Games" (más nombres de archivo en inglés). */
function stripLeadingArticle(s) {
  const t = String(s || '').trim();
  const m = t.match(/^(the|a|an|los|las|el|la)\s+/i);
  return m ? t.slice(m[0].length).trim() : t;
}

/** Desde "Título original: …" en doc-films. */
function keysFromSubtitle(sub) {
  const m = String(sub || '').match(/t[ií]tulo\s+original:\s*(.+)/i);
  if (!m) return [];
  const original = m[1].trim();
  const keys = new Set([normKey(original)]);
  const parts = original.match(/^(.+?)\s+(\d+)$/i);
  if (parts) keys.add(normKey(parts[1]));
  return [...keys];
}

function titleAliases(title) {
  const t = String(title || '').trim();
  if (!t) return [];
  const out = new Set([t]);
  const colon = t.indexOf(':');
  if (colon > 1) out.add(t.slice(0, colon).trim());
  const m = t.match(/^(.+?)\s*\([^)]+\)\s*$/);
  if (m) out.add(m[1].trim());
  return [...out];
}

function collectKeysForFilm(filmTitle, docRow) {
  const keys = new Set();
  for (const alias of titleAliases(filmTitle)) {
    keys.add(normKey(alias));
  }
  keys.add(normKey(filmTitle));
  if (docRow) {
    keys.add(normKey(docRow.slug));
    for (const alias of titleAliases(docRow.title)) {
      keys.add(normKey(alias));
    }
    if (docRow.titleEn) {
      for (const alias of titleAliases(docRow.titleEn)) {
        keys.add(normKey(alias));
      }
      keys.add(normKey(stripLeadingArticle(docRow.titleEn)));
    }
    if (docRow.subtitle) {
      for (const k of keysFromSubtitle(docRow.subtitle)) {
        keys.add(k);
      }
    }
  }
  return [...keys].filter(Boolean);
}

async function optimizeToWebpBuffer(input) {
  const meta = await sharp(input).metadata();
  const pipeline = sharp(input).rotate();
  const resized =
    meta.width && meta.width > IMAGE_MAX_W
      ? pipeline.resize(IMAGE_MAX_W, null, { withoutEnlargement: true })
      : pipeline;
  return resized.webp({ quality: WEBP_QUALITY, effort: 4 }).toBuffer();
}

async function uploadWebp(pathnamePrefix, buffer, originalBase) {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) throw new Error('Falta BLOB_READ_WRITE_TOKEN en el entorno o .env');
  const safeBase = originalBase.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80);
  const pathname = `${pathnamePrefix}/${safeBase}.webp`;
  const blob = await put(pathname, buffer, {
    access: 'public',
    token,
    contentType: 'image/webp',
    addRandomSuffix: true,
  });
  return blob.url;
}

async function main() {
  const argv = process.argv.slice(2);
  const dryRun = argv.includes('--dry-run');
  const backdropToo = argv.includes('--backdrop-too');
  const dirArg = argv.find((a) => !a.startsWith('--'));

  if (!dirArg) {
    console.error(
      'Uso: node --env-file=.env scripts/sync-posters-from-folder.mjs "<carpeta con jpg>" [--dry-run] [--backdrop-too]',
    );
    process.exit(1);
  }

  const prisma = new PrismaClient();
  try {
    const docPath = join(__dirname, '..', 'prisma', 'seed-data', 'doc-films.json');
    /** @type {Array<{slug:string,title:string,titleEn?:string,subtitle?:string}>} */
    const docRows = JSON.parse(readFileSync(docPath, 'utf8'));
    const docByTitle = new Map(docRows.map((r) => [r.title, r]));

    const films = await prisma.film.findMany({
      select: { id: true, title: true, thumbnailUrl: true, backdropUrl: true },
    });

    /** @type {Map<string, {id:string,title:string}>} normKey -> film (último gana; se avisa si colisión) */
    const keyToFilm = new Map();
    const collisions = [];

    for (const f of films) {
      const doc = docByTitle.get(f.title) ?? null;
      const keys = collectKeysForFilm(f.title, doc);
      for (const k of keys) {
        if (!k) continue;
        const prev = keyToFilm.get(k);
        if (prev && prev.id !== f.id) {
          collisions.push({ key: k, a: prev.title, b: f.title });
        }
        keyToFilm.set(k, { id: f.id, title: f.title });
      }
    }

    if (collisions.length) {
      console.warn('[sync-posters] Claves duplicadas (se usará la última película registrada):');
      for (const c of collisions) console.warn(`  ${c.key}: "${c.a}" vs "${c.b}"`);
    }

    const extOk = new Set(['.jpg', '.jpeg']);
    let names;
    try {
      names = readdirSync(dirArg).filter((n) => extOk.has(extname(n).toLowerCase()));
    } catch (e) {
      console.error(`No se pudo leer la carpeta: ${dirArg}`, e.message);
      process.exit(1);
    }

    if (!names.length) {
      console.error(`No hay archivos .jpg/.jpeg en: ${dirArg}`);
      process.exit(1);
    }

    console.log(`[sync-posters] ${names.length} imagen(es). dryRun=${dryRun} backdropToo=${backdropToo}\n`);

    const usedFilmIds = new Set();
    let ok = 0;
    let skipped = 0;

    for (const name of names) {
      const stem = basename(name, extname(name));
      const k = normKey(stem);
      const film = keyToFilm.get(k);
      if (!film) {
        console.warn(`[sin coincidencia] ${name} (clave "${k}")`);
        skipped++;
        continue;
      }
      if (usedFilmIds.has(film.id)) {
        console.warn(`[duplicado BD] ${name} → ya había otra imagen para "${film.title}"; se omite.`);
        skipped++;
        continue;
      }
      usedFilmIds.add(film.id);

      const fullPath = join(dirArg, name);
      const buf = readFileSync(fullPath);

      if (dryRun) {
        console.log(`[dry-run] ${name} → "${film.title}" (${film.id})`);
        ok++;
        continue;
      }

      const webp = await optimizeToWebpBuffer(buf);
      const url = await uploadWebp(BLOB_PREFIX, webp, stem);
      const data = { thumbnailUrl: url };
      if (backdropToo) data.backdropUrl = url;

      await prisma.film.update({
        where: { id: film.id },
        data,
      });
      console.log(`[ok] ${name} → "${film.title}" → ${url}`);
      ok++;
    }

    console.log(`\n[sync-posters] Listo: ${ok} actualizadas/validadas, ${skipped} omitidas.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
