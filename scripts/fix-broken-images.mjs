import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { PrismaClient } from '@prisma/client';
import { parseDump } from './import-diamante.mjs';

const APPLY = process.argv.includes('--apply');
const IMG = 'https://diamondfilms.com';
const prisma = new PrismaClient();
const broken = new Set(JSON.parse(await readFile('broken-images.json', 'utf8')));

async function isImage(url) {
  if (!url || broken.has(url)) return false;
  if (url.startsWith('/')) return true;
  try {
    const res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(20000) });
    return res.ok && (res.headers.get('content-type') || '').startsWith('image/');
  } catch {
    return false;
  }
}

async function firstImage(candidates) {
  for (const url of candidates) if (await isImage(url)) return url;
  return '';
}

const dump = await parseDump();
const legacyPosters = (filmId) => {
  const legacy = filmId.startsWith('df-') ? filmId.slice(3) : '';
  return (dump.extras.get(legacy) || [])
    .map((row) => (row.image || '').trim())
    .filter((name) => name && name !== 'NULL')
    .map((name) => `${IMG}/img/poster/${name}`);
};

const report = [];

const galleryBroken = await prisma.filmImage.findMany({ where: { url: { in: [...broken] } } });
for (const row of galleryBroken) {
  report.push(`Galería ${row.filmId}: quitar ${row.url}`);
  if (APPLY) await prisma.filmImage.delete({ where: { id: row.id } });
}

const films = await prisma.film.findMany({
  where: { OR: [{ thumbnailUrl: { in: [...broken] } }, { backdropUrl: { in: [...broken] } }] },
  include: { gallery: { orderBy: { sortOrder: 'asc' } } },
});
for (const film of films) {
  const gallery = film.gallery.map((img) => img.url).filter((url) => !broken.has(url));
  const data = {};
  if (broken.has(film.thumbnailUrl)) {
    data.thumbnailUrl = await firstImage([...legacyPosters(film.id), ...gallery]);
  }
  if (broken.has(film.backdropUrl)) {
    data.backdropUrl = await firstImage([...gallery, data.thumbnailUrl || film.thumbnailUrl]);
  }
  if (data.thumbnailUrl === '') data.published = false;
  report.push(`Película ${film.id} «${film.title}»: ${JSON.stringify(data)}`);
  if (APPLY) await prisma.film.update({ where: { id: film.id }, data });
}

const overrides = await prisma.filmCountryOverride.findMany({
  where: { OR: [{ thumbnailUrl: { in: [...broken] } }, { backdropUrl: { in: [...broken] } }] },
});
for (const row of overrides) {
  const data = {};
  if (broken.has(row.thumbnailUrl)) data.thumbnailUrl = null;
  if (broken.has(row.backdropUrl)) data.backdropUrl = null;
  report.push(`Override película ${row.id}: ${JSON.stringify(data)}`);
  if (APPLY) await prisma.filmCountryOverride.update({ where: { id: row.id }, data });
}

const press = await prisma.pressArticle.findMany({
  where: { OR: [{ imageUrl: { in: [...broken] } }, { authorImageUrl: { in: [...broken] } }] },
});
for (const article of press) {
  const data = {};
  if (broken.has(article.imageUrl)) {
    const legacy = dump.news.find((row) => `df-press-${row.legacyId}` === article.id);
    const candidates = [legacy?.image, legacy?.imageEn]
      .map((name) => (name || '').trim())
      .filter((name) => name && name !== 'NULL' && /\.(jpe?g|png|webp|gif)$/i.test(name))
      .map((name) => `${IMG}/img/noticias/${name}`);
    data.imageUrl = await firstImage(candidates);
    if (!data.imageUrl) data.published = false;
  }
  if (broken.has(article.authorImageUrl)) data.authorImageUrl = '';
  report.push(`Noticia ${article.id} «${article.title}»: ${JSON.stringify(data)}`);
  if (APPLY) await prisma.pressArticle.update({ where: { id: article.id }, data });
}

const pressOverrides = await prisma.pressCountryOverride.findMany({ where: { imageUrl: { in: [...broken] } } });
for (const row of pressOverrides) {
  report.push(`Override noticia ${row.id}: imageUrl → null`);
  if (APPLY) await prisma.pressCountryOverride.update({ where: { id: row.id }, data: { imageUrl: null } });
}

const banners = await prisma.homeBanner.findMany({ where: { imageUrl: { in: [...broken] } } });
for (const row of banners) report.push(`Banner ${row.id}: imagen rota (revisar a mano)`);

console.log(report.join('\n'));
console.log(APPLY ? 'Aplicado.' : 'Simulación: correr con --apply para guardar.');
await prisma.$disconnect();
