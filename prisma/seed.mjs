/**
 * Carga el catálogo extraído de PELICULAS_-_SITIO_WEB_TLFS.docx (ver prisma/seed-data/doc-films.json).
 * Imágenes: placeholders picsum (misma convención que los mocks antiguos).
 *
 * PRISMA_SEED_MODE=reset  → borra todas las películas y vuelve a insertar.
 * (por defecto)          → si ya hay películas publicadas, no hace nada.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

const __dirname = dirname(fileURLToPath(import.meta.url));
const prisma = new PrismaClient();

const SEED_TAG = 'doc:PELICULAS_-_SITIO_WEB_TLFS';

function picsum(slug, w, h) {
  return `https://picsum.photos/seed/tlfs-${slug}/${w}/${h}`;
}

async function main() {
  await prisma.siteSettings.upsert({
    where: { id: 1 },
    create: { id: 1 },
    update: {},
  });

  const mode = process.env.PRISMA_SEED_MODE ?? '';
  const existing = await prisma.film.count({ where: { published: true } });

  if (existing > 0 && mode !== 'reset') {
    console.log(`[seed] Hay ${existing} película(s) en la BD; omito seed (usa PRISMA_SEED_MODE=reset para reemplazar).`);
    return;
  }

  if (mode === 'reset') {
    await prisma.film.deleteMany({});
    console.log('[seed] Tabla Film vaciada (reset).');
  }

  const raw = readFileSync(join(__dirname, 'seed-data', 'doc-films.json'), 'utf8');
  /** @type {Array<{slug:string,title:string,subtitle?:string,year:number,director:string,genres:string[],cast:string,description:string,trailerUrl:string,youtubeTrailerId?:string|null,bannerOrder?:number}>} */
  const items = JSON.parse(raw);

  for (const row of items) {
    const description = `Reparto: ${row.cast}\n\n${row.description}`;
    const trailerUrl = row.trailerUrl ?? null;
    await prisma.film.create({
      data: {
        title: row.title,
        subtitle: row.subtitle ?? null,
        year: row.year,
        director: row.director,
        thumbnailUrl: picsum(row.slug, 600, 900),
        backdropUrl: picsum(`${row.slug}-bg`, 1920, 1080),
        rating: '—',
        duration: '—',
        genresJson: JSON.stringify(row.genres),
        description,
        youtubeTrailerId: row.youtubeTrailerId ?? null,
        videoUrl: trailerUrl,
        avgRating: 4.5,
        published: true,
        bannerOrder: row.bannerOrder ?? null,
      },
    });
  }

  console.log(`[seed] ${items.length} películas insertadas (${SEED_TAG}). Editable desde el panel admin.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
