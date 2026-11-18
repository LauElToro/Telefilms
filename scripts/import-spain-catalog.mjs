/**
 * Carga el catálogo de diamondfilms.es (volcado SQL) en la región EU.
 * No pisa películas ni noticias que ya existen con el mismo título.
 *
 *   node --env-file=.env scripts/import-spain-catalog.mjs
 *   node --env-file=.env scripts/import-spain-catalog.mjs --apply
 */
import fs from 'node:fs';
import readline from 'node:readline';
import { PrismaClient } from '@prisma/client';

const SQL_PATH = 'e:/Telefilms/cambios web/diamondfilms_es_web .sql';
const ORIGIN = 'https://diamondfilms.es';
const APPLY = process.argv.includes('--apply');
const LOGO = '/diamond-films-logo.png';

const NAMED = {
  aacute: 'á',
  eacute: 'é',
  iacute: 'í',
  oacute: 'ó',
  uacute: 'ú',
  Aacute: 'Á',
  Eacute: 'É',
  Iacute: 'Í',
  Oacute: 'Ó',
  Uacute: 'Ú',
  ntilde: 'ñ',
  Ntilde: 'Ñ',
  uuml: 'ü',
  Uuml: 'Ü',
  nbsp: ' ',
  amp: '&',
  quot: '"',
  apos: "'",
  lt: '<',
  gt: '>',
  mdash: '—',
  ndash: '–',
  hellip: '…',
  laquo: '«',
  raquo: '»',
  iquest: '¿',
  iexcl: '¡',
  ordm: 'º',
  ordf: 'ª',
  shy: '',
  ldquo: '“',
  rdquo: '”',
  lsquo: '‘',
  rsquo: '’',
};

function decodeEntities(value) {
  return String(value ?? '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (all, name) => NAMED[name] ?? NAMED[name.toLowerCase()] ?? all);
}

function htmlToText(html) {
  return decodeEntities(
    String(html ?? '')
      .replace(/<\s*br\s*\/?>/gi, '\n')
      .replace(/<\/\s*p\s*>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function absolutizeHtml(html) {
  return String(html ?? '').replace(
    /(src|href)=(["'])\/(?!\/)/gi,
    `$1=$2${ORIGIN}/`,
  );
}

function assetUrl(path) {
  const raw = String(path ?? '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${ORIGIN}/${raw
    .replace(/^\/+/, '')
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/')}`;
}

function normTitle(title) {
  return String(title ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function youtubeId(url) {
  const value = String(url ?? '').trim();
  const match = value.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{6,})/,
  );
  return match?.[1] ?? null;
}

function parseTuple(line) {
  const start = line.indexOf('(');
  if (start < 0) return null;
  let i = start + 1;
  const values = [];
  while (i < line.length) {
    while (line[i] === ' ' || line[i] === '\t') i += 1;
    if (line[i] === ')' || line[i] === undefined) break;
    if (/^null\b/i.test(line.slice(i, i + 5))) {
      values.push(null);
      i += 4;
    } else if (line[i] === "'") {
      i += 1;
      let out = '';
      let closed = false;
      while (i < line.length) {
        const ch = line[i];
        if (ch === '\\') {
          const next = line[i + 1];
          if (next === undefined) return { incomplete: true };
          if (next === 'n') out += '\n';
          else if (next === 'r') out += '\r';
          else if (next === 't') out += '\t';
          else out += next;
          i += 2;
          continue;
        }
        if (ch === "'") {
          if (line[i + 1] === "'") {
            out += "'";
            i += 2;
            continue;
          }
          closed = true;
          i += 1;
          break;
        }
        out += ch;
        i += 1;
      }
      if (!closed) return { incomplete: true };
      values.push(out);
    } else {
      let j = i;
      while (j < line.length && line[j] !== ',' && line[j] !== ')') j += 1;
      values.push(line.slice(i, j).trim());
      i = j;
    }
    while (line[i] === ' ' || line[i] === '\t') i += 1;
    if (line[i] === ',') i += 1;
  }
  return { values };
}

function keepLargest(map, id, url, area) {
  if (!id || !url) return;
  const prev = map.get(id);
  if (!prev || area > prev.area) map.set(id, { url, area });
}

function labeled(text, label) {
  const match = text.match(new RegExp(`${label}\\s*:?\\s*([^\\n]+)`, 'i'));
  return match ? match[1].replace(/\s+/g, ' ').trim() : '';
}

function genresOf(value) {
  return [
    ...new Set(
      String(value ?? '')
        .split(/[,/·|]/)
        .map((part) => part.trim())
        .filter((part) => part && part.length < 40),
    ),
  ];
}

function yearOf(raw, estreno) {
  const year = Number(raw);
  if (year >= 1900 && year <= 2100) return year;
  const fromDate = String(estreno ?? '').slice(0, 4);
  const parsed = Number(fromDate);
  return parsed >= 1900 && parsed <= 2100 ? parsed : new Date().getFullYear();
}

function dateOrNull(value) {
  const match = String(value ?? '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const year = Number(match[1]);
  if (year < 1900 || year > 2100) return null;
  const date = new Date(Date.UTC(year, Number(match[2]) - 1, Number(match[3]), 12));
  return Number.isFinite(date.getTime()) ? date : null;
}

function sectionOf(line) {
  if (line.startsWith('INSERT INTO `archivos`')) return 'archivos';
  if (line.startsWith('INSERT INTO `peliculas_youtubes`')) return 'youtube';
  if (line.startsWith('INSERT INTO `peliculas_estados`')) return 'estados';
  if (line.startsWith('INSERT INTO `peliculas`')) return 'peliculas';
  if (line.startsWith('INSERT INTO `noticias`')) return 'noticias';
  if (line.startsWith('INSERT INTO `') || line.startsWith('CREATE TABLE')) return '';
  return null;
}

async function readDump() {
  const posters = new Map();
  const backdrops = new Map();
  const galleries = new Map();
  const trailers = new Map();
  const films = [];
  const news = [];
  let section = '';
  let buffer = '';

  const consume = (line) => {
    const parsed = parseTuple(buffer ? `${buffer}\n${line}` : line);
    if (!parsed || parsed.incomplete) {
      buffer = buffer ? `${buffer}\n${line}` : line;
      if (buffer.length > 8_000_000) buffer = '';
      return;
    }
    buffer = '';
    const v = parsed.values;
    if (section === 'archivos') {
      const filename = v[5];
      const folder = String(v[7] ?? '');
      const type = String(v[8] ?? '');
      const enabled = String(v[16] ?? '1') !== '0';
      const filmId = String(v[21] ?? '');
      if (!enabled || type !== 'imagenes' || !filename || !filmId) return;
      const area = Number(v[11] || 0) * Number(v[12] || 0);
      const url = assetUrl(`${folder}/${filename}`);
      if (/\/cartel(?:\/|$)/i.test(folder)) keepLargest(posters, filmId, url, area || 1);
      else if (/banner_de_peliculas/i.test(folder)) keepLargest(backdrops, filmId, url, area || 1);
      else if (/fotografias/i.test(folder)) {
        const list = galleries.get(filmId) ?? [];
        list.push({ url, area });
        galleries.set(filmId, list);
      }
    } else if (section === 'youtube') {
      const filmId = String(v[1] ?? '');
      const title = String(v[2] ?? '');
      const order = Number(v[3] ?? 99);
      const id = youtubeId(v[4]);
      if (!filmId || !id) return;
      const isTrailer = /tr[aá]iler|trailer/i.test(title);
      const prev = trailers.get(filmId);
      const score = (isTrailer ? 0 : 100) + order;
      if (!prev || score < prev.score) trailers.set(filmId, { id, score });
    } else if (section === 'peliculas') {
      const sheet = htmlToText(v[12]);
      const id = String(v[0]);
      films.push({
        legacyId: id,
        title: decodeEntities(v[2] ?? '').replace(/\s+/g, ' ').trim(),
        original: decodeEntities(v[3] ?? '').replace(/\s+/g, ' ').trim(),
        castText: decodeEntities(v[4] ?? '').replace(/\s+/g, ' ').trim(),
        genres: genresOf(decodeEntities(v[5] ?? '')),
        director: decodeEntities(v[6] ?? '').replace(/\s+/g, ' ').trim() || labeled(sheet, 'Dirección'),
        year: yearOf(v[8], v[48]),
        duration: labeled(sheet, 'Duración'),
        rating: labeled(sheet, 'Calificación'),
        description: htmlToText(v[13]),
        releaseDate: dateOrNull(v[48]),
      });
    } else if (section === 'noticias') {
      const body = absolutizeHtml(v[3] ?? '');
      const imageFromBody = body.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ?? '';
      news.push({
        legacyId: String(v[0]),
        title: decodeEntities(v[2] ?? '').replace(/\s+/g, ' ').trim(),
        body,
        image: assetUrl(v[6]) || assetUrl(imageFromBody),
        publishedAt: dateOrNull(String(v[12] ?? '').slice(0, 10)) ?? new Date(),
        filmId: String(v[14] ?? ''),
      });
    }
  };

  await new Promise((resolve, reject) => {
    const rl = readline.createInterface({
      input: fs.createReadStream(SQL_PATH, { encoding: 'utf8' }),
      crlfDelay: Infinity,
    });
    rl.on('line', (line) => {
      const next = sectionOf(line);
      if (next !== null) {
        section = next;
        buffer = '';
        return;
      }
      if (!section || !line.startsWith('(')) return;
      consume(line);
    });
    rl.on('close', resolve);
    rl.on('error', reject);
  });

  return { posters, backdrops, galleries, trailers, films, news };
}

function excerpt(text, max = 180) {
  const plain = htmlToText(text).replace(/\s+/g, ' ').trim();
  if (plain.length <= max) return plain;
  return `${plain.slice(0, max - 1).trim()}…`;
}

async function main() {
  const dump = await readDump();
  const withPoster = dump.films.filter((film) => dump.posters.has(film.legacyId)).length;
  const withTrailer = dump.films.filter((film) => dump.trailers.has(film.legacyId)).length;
  const newsWithImage = dump.news.filter((item) => item.image || dump.posters.has(item.filmId)).length;
  console.log(
    JSON.stringify(
      {
        films: dump.films.length,
        withPoster,
        withTrailer,
        news: dump.news.length,
        newsWithImage,
        sample: dump.films.slice(0, 3).map((film) => film.title),
      },
      null,
      2,
    ),
  );
  if (!APPLY) {
    console.log('Dry run. Pasá --apply para escribir en la base.');
    return;
  }

  const prisma = new PrismaClient();
  const existingFilms = await prisma.film.findMany({
    where: { region: 'EU' },
    select: { title: true },
  });
  const existingNews = await prisma.pressArticle.findMany({
    where: { region: 'EU' },
    select: { title: true },
  });
  const filmTitles = new Set(existingFilms.map((row) => normTitle(row.title)));
  const newsTitles = new Set(existingNews.map((row) => normTitle(row.title)));

  let filmsCreated = 0;
  let filmsSkipped = 0;
  let newsCreated = 0;
  let newsSkipped = 0;

  for (const film of dump.films) {
    const key = normTitle(film.title);
    if (!film.title || filmTitles.has(key)) {
      filmsSkipped += 1;
      continue;
    }
    filmTitles.add(key);
    const poster = dump.posters.get(film.legacyId)?.url || dump.backdrops.get(film.legacyId)?.url || LOGO;
    const backdrop = dump.backdrops.get(film.legacyId)?.url || poster;
    const trailer = dump.trailers.get(film.legacyId)?.id ?? null;
    const created = await prisma.film.create({
      data: {
        title: film.title,
        subtitle: film.original && normTitle(film.original) !== key ? film.original : null,
        year: film.year,
        director: film.director || '—',
        thumbnailUrl: poster,
        backdropUrl: backdrop,
        rating: film.rating,
        duration: film.duration,
        genresJson: JSON.stringify(film.genres),
        description: film.description,
        castText: film.castText,
        youtubeTrailerId: trailer,
        videoUrl: trailer ? `https://www.youtube.com/watch?v=${trailer}` : null,
        region: 'EU',
        country: null,
        published: true,
        releaseDate: film.releaseDate,
        homeSectionsJson: '[]',
      },
      select: { id: true },
    });
    const shots = (dump.galleries.get(film.legacyId) ?? [])
      .sort((a, b) => b.area - a.area)
      .slice(0, 12);
    if (shots.length) {
      await prisma.filmImage.createMany({
        data: shots.map((shot, index) => ({
          filmId: created.id,
          url: shot.url,
          sortOrder: index,
        })),
      });
    }
    filmsCreated += 1;
  }

  for (const item of dump.news) {
    const key = normTitle(item.title);
    if (!item.title || newsTitles.has(key)) {
      newsSkipped += 1;
      continue;
    }
    const image = item.image || dump.posters.get(item.filmId)?.url || '';
    if (!image) {
      newsSkipped += 1;
      continue;
    }
    newsTitles.add(key);
    await prisma.pressArticle.create({
      data: {
        title: item.title,
        subtitle: excerpt(item.body) || '—',
        body: item.body,
        category: 'Prensa',
        author: 'Diamond Films',
        imageUrl: image,
        publishedAt: item.publishedAt,
        published: true,
        region: 'EU',
        country: null,
        featuredOnHome: false,
        featuredInCarousel: false,
      },
    });
    newsCreated += 1;
  }

  const [filmCount, newsCount] = await Promise.all([
    prisma.film.count({ where: { region: 'EU', published: true } }),
    prisma.pressArticle.count({ where: { region: 'EU', published: true, imageUrl: { not: '' } } }),
  ]);
  console.log(JSON.stringify({ filmsCreated, filmsSkipped, newsCreated, newsSkipped, filmCount, newsCount }, null, 2));
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
