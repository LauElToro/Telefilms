import 'dotenv/config';
import { writeFile } from 'node:fs/promises';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function isImage(url) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(20000) });
      const type = res.headers.get('content-type') || '';
      return res.ok && type.startsWith('image/');
    } catch {
      if (attempt === 1) return false;
    }
  }
  return false;
}

async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

const remote = (url) => typeof url === 'string' && /^https?:\/\//.test(url);

const [films, overrides, images, press, pressOverrides, banners] = await Promise.all([
  prisma.film.findMany({ select: { id: true, title: true, thumbnailUrl: true, backdropUrl: true } }),
  prisma.filmCountryOverride.findMany({ select: { id: true, thumbnailUrl: true, backdropUrl: true } }),
  prisma.filmImage.findMany({ select: { id: true, filmId: true, url: true } }),
  prisma.pressArticle.findMany({ select: { id: true, title: true, imageUrl: true, authorImageUrl: true } }),
  prisma.pressCountryOverride.findMany({ select: { id: true, imageUrl: true } }),
  prisma.homeBanner.findMany({ select: { id: true, imageUrl: true } }),
]);

const urls = new Set();
for (const f of films) [f.thumbnailUrl, f.backdropUrl].filter(remote).forEach((u) => urls.add(u));
for (const o of overrides) [o.thumbnailUrl, o.backdropUrl].filter(remote).forEach((u) => urls.add(u));
for (const i of images) if (remote(i.url)) urls.add(i.url);
for (const p of press) [p.imageUrl, p.authorImageUrl].filter(remote).forEach((u) => urls.add(u));
for (const p of pressOverrides) if (remote(p.imageUrl)) urls.add(p.imageUrl);
for (const b of banners) if (remote(b.imageUrl)) urls.add(b.imageUrl);

const list = [...urls];
console.log(`Revisando ${list.length} URLs…`);
const ok = await pool(list, 16, isImage);
const broken = list.filter((_, i) => !ok[i]);
console.log(`Rotas: ${broken.length}`);
await writeFile('broken-images.json', JSON.stringify(broken, null, 2));
await prisma.$disconnect();
