/**
 * Completa la fecha de estreno por país con el estreno teatral publicado en Box Office Mojo.
 * No pisa una fecha que ya esté cargada.
 *
 *   node --env-file=.env scripts/backfill-release-dates.mjs
 *   node --env-file=.env scripts/backfill-release-dates.mjs --apply
 */
import { PrismaClient } from '@prisma/client';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const APPLY = process.argv.includes('--apply');
const limitArg = process.argv.find((a) => a.startsWith('--limit='));
const LIMIT = limitArg ? Number(limitArg.slice('--limit='.length)) : 0;

const LATAM = ['AR', 'MX', 'CL', 'PE', 'CO', 'BO', 'UY', 'PY', 'EC'];
const COUNTRY_BY_NAME = {
  Argentina: 'AR',
  Mexico: 'MX',
  México: 'MX',
  Chile: 'CL',
  Peru: 'PE',
  Perú: 'PE',
  Colombia: 'CO',
  Bolivia: 'BO',
  Uruguay: 'UY',
  Paraguay: 'PY',
  Ecuador: 'EC',
  Spain: 'ES',
  España: 'ES',
};
const MONTHS = {
  Jan: 1,
  Feb: 2,
  Mar: 3,
  Apr: 4,
  May: 5,
  Jun: 6,
  Jul: 7,
  Aug: 8,
  Sep: 9,
  Oct: 10,
  Nov: 11,
  Dec: 12,
};

const CACHE_PATH = path.join(process.cwd(), 'scripts', '.cache', 'release-dates.json');
const REPORT_PATH = path.join(process.cwd(), 'scripts', '.cache', 'release-dates-report.json');

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

function loadCache() {
  try {
    return JSON.parse(readFileSync(CACHE_PATH, 'utf8'));
  } catch {
    return { searches: {}, pages: {} };
  }
}

function saveCache(cache) {
  mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
  writeFileSync(CACHE_PATH, JSON.stringify(cache));
}

function norm(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&amp;/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function decode(value) {
  return String(value ?? '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();
}

function stripHtml(value) {
  return decode(String(value ?? '').replace(/<[^>]+>/g, ' '));
}

function searchTitle(film) {
  const sub = stripHtml(film.subtitle ?? '');
  const labeled = sub.match(/^(?:t[ií]tulo original|original title)\s*:\s*(.+)$/i);
  if (labeled?.[1]) return labeled[1].trim();
  const en = stripHtml(film.titleEn ?? '');
  if (en && norm(en) !== norm(film.title)) return en;
  if (sub && norm(sub) !== norm(film.title)) return sub;
  if (en) return en;
  return stripHtml(film.title);
}

function targetsFor(film) {
  if (film.country) return [film.country];
  return film.region === 'EU' ? ['ES'] : LATAM;
}

function surnames(value) {
  return stripHtml(value)
    .split(/[,;\n]/)
    .map((part) => norm(part).split(' ').filter((w) => w.length > 2).at(-1))
    .filter(Boolean);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' },
    redirect: 'follow',
    signal: AbortSignal.timeout(25000),
  });
  const text = await res.text();
  if (res.status !== 200 || /Robot Check|opfcaptcha|captcha/i.test(text.slice(0, 2500))) {
    throw new Error(`Bloqueado o respuesta inválida (${res.status}) en ${url}`);
  }
  return text;
}

function parseSearch(html) {
  const out = [];
  const re =
    /<a class="a-size-medium a-link-normal a-text-bold" href="\/title\/(tt\d+)\/[^"]*">([^<]+)<\/a><span class="a-color-secondary"> \((\d{4})\)<\/span>([\s\S]{0,500}?)<\/span>/g;
  for (const match of html.matchAll(re)) {
    const cast = decode(match[4].replace(/<[^>]+>/g, ' '));
    out.push({
      imdb: match[1],
      title: decode(match[2]),
      year: Number(match[3]),
      cast,
    });
  }
  return out;
}

function parsePage(html) {
  const dates = {};
  const links = {};
  const re = /<a[^>]*href="(\/release\/[^"?]*)[^"]*"[^>]*>([^<]+)<\/a><\/td><td>([^<]*)<\/td>/g;
  for (const match of html.matchAll(re)) {
    const code = COUNTRY_BY_NAME[decode(match[2])];
    const parsed = parseBomDate(decode(match[3]));
    if (!code || !parsed) continue;
    if (!dates[code] || parsed < dates[code]) {
      dates[code] = parsed;
      links[code] = `https://www.boxofficemojo.com${match[1]}/`;
    }
  }
  const header = html.match(/Release Date<\/span><span>([\s\S]{0,240}?)<\/span>/);
  if (header) {
    const plain = decode(header[1].replace(/<[^>]+>/g, ' '));
    const dated = parseBomDate(plain);
    const named = plain.match(/\(([^)]+)\)/);
    const code = named ? COUNTRY_BY_NAME[named[1].trim()] : null;
    if (dated && code && !dates[code]) {
      dates[code] = dated;
      const href = header[1].match(/href="(\/release\/[^"?]*)/);
      if (href) links[code] = `https://www.boxofficemojo.com${href[1]}/`;
    }
  }
  return { dates, links };
}

function parseBomDate(value) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  const monthFirst = text.match(
    /(?:(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+)?([A-Z][a-z]{2,8})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/,
  );
  const dayFirst = text.match(
    /(\d{1,2})(?:st|nd|rd|th)?\s+([A-Z][a-z]{2,8})\.?\s+(\d{4})/,
  );
  const match = monthFirst || (dayFirst ? [dayFirst[0], dayFirst[2], dayFirst[1], dayFirst[3]] : null);
  if (!match) return null;
  const month = MONTHS[match[1].slice(0, 3)];
  const day = Number(match[2]);
  const year = Number(match[3]);
  if (!month || day < 1 || day > 31) return null;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function comparableTitle(value) {
  return norm(value)
    .replace(/\b\d+\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function titleHits(results, query) {
  const wanted = norm(query);
  const exact = results.filter((row) => norm(row.title) === wanted);
  if (exact.length > 0) return exact;
  const loose = comparableTitle(query);
  if (loose.length < 10) return [];
  return results.filter((row) => comparableTitle(row.title) === loose);
}

function pickCandidate(results, film, query) {
  const hits = titleHits(results, query);
  if (hits.length === 0 || !film.year) return null;
  const within = (span) => hits.filter((row) => Math.abs(row.year - film.year) <= span);
  let pool = within(1);
  if (pool.length === 0 && hits.length === 1 && Math.abs(hits[0].year - film.year) <= 2) pool = hits;
  const sameYear = pool.filter((row) => row.year === film.year);
  if (sameYear.length === 1) return sameYear[0];
  if (pool.length === 1) return pool[0];
  if (pool.length < 2) return null;
  const names = new Set(surnames(film.castText));
  if (names.size === 0) return null;
  const castHits = pool.filter((row) => surnames(row.cast).some((name) => names.has(name)));
  return castHits.length === 1 ? castHits[0] : null;
}

function dateInWindow(iso, year) {
  const y = Number(iso.slice(0, 4));
  return y >= year - 2 && y <= year + 2;
}

function noonUtc(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12));
}

async function main() {
  const cache = loadCache();
  const prisma = new PrismaClient();
  const films = await prisma.film.findMany({
    select: {
      id: true,
      title: true,
      titleEn: true,
      subtitle: true,
      year: true,
      director: true,
      castText: true,
      country: true,
      region: true,
      releaseDate: true,
      published: true,
    },
    orderBy: [{ year: 'desc' }, { title: 'asc' }],
  });
  const selected = LIMIT > 0 ? films.slice(0, LIMIT) : films;

  const queries = [...new Set(selected.map(searchTitle).filter(Boolean))];
  let fetched = 0;
  for (const query of queries) {
    if (cache.searches[query]) continue;
    const html = await fetchText(`https://www.boxofficemojo.com/search/?q=${encodeURIComponent(query)}`);
    cache.searches[query] = parseSearch(html);
    fetched += 1;
    if (fetched % 10 === 0) {
      saveCache(cache);
      console.log(`búsquedas ${fetched}/${queries.length}`);
    }
    await sleep(650);
  }
  saveCache(cache);

  const report = [];
  const imdbNeeded = new Set();
  const chosen = new Map();
  for (const film of selected) {
    const query = searchTitle(film);
    const results = cache.searches[query] ?? [];
    const match = pickCandidate(results, film, query);
    chosen.set(film.id, { query, match, results: results.length });
    if (match) imdbNeeded.add(match.imdb);
  }

  fetched = 0;
  for (const imdb of imdbNeeded) {
    if (cache.pages[imdb]) continue;
    const html = await fetchText(`https://www.boxofficemojo.com/title/${imdb}/`);
    const parsed = parsePage(html);
    cache.pages[imdb] = parsed.dates;
    cache.links ??= {};
    cache.links[imdb] = parsed.links;
    fetched += 1;
    if (fetched % 10 === 0) {
      saveCache(cache);
      console.log(`fichas ${fetched}`);
    }
    await sleep(650);
  }
  saveCache(cache);

  const baseUpdates = [];
  const overrideUpdates = [];
  for (const film of selected) {
    const { query, match, results } = chosen.get(film.id);
    const targets = new Set(targetsFor(film));
    const page = match ? cache.pages[match.imdb] ?? {} : {};
    const dates = {};
    for (const [country, iso] of Object.entries(page)) {
      if (!targets.has(country) || !dateInWindow(iso, film.year)) continue;
      dates[country] = iso;
    }
    const row = {
      id: film.id,
      title: film.title,
      region: film.region,
      country: film.country,
      year: film.year,
      query,
      results,
      imdb: match?.imdb ?? null,
      bomTitle: match?.title ?? null,
      bomYear: match?.year ?? null,
      keptManual: Boolean(film.releaseDate),
      dates,
    };
    report.push(row);

    if (film.releaseDate) continue;
    if (targets.size === 1) {
      const only = [...targets][0];
      if (dates[only]) baseUpdates.push({ id: film.id, iso: dates[only] });
      continue;
    }
    for (const [country, iso] of Object.entries(dates)) {
      overrideUpdates.push({ filmId: film.id, country, iso });
    }
  }

  mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2));

  const withDates = report.filter((row) => Object.keys(row.dates).length > 0).length;
  console.log(
    JSON.stringify(
      {
        films: selected.length,
        matched: report.filter((row) => row.imdb).length,
        withDates,
        baseUpdates: baseUpdates.length,
        overrideUpdates: overrideUpdates.length,
        apply: APPLY,
      },
      null,
      2,
    ),
  );

  if (!APPLY) {
    await prisma.$disconnect();
    return;
  }

  for (const update of baseUpdates) {
    await prisma.$executeRaw`
      UPDATE "Film"
      SET "releaseDate" = ${noonUtc(update.iso)}
      WHERE "id" = ${update.id} AND "releaseDate" IS NULL
    `;
  }

  for (const update of overrideUpdates) {
    const date = noonUtc(update.iso);
    const changed = await prisma.$executeRaw`
      UPDATE "FilmCountryOverride"
      SET "releaseDate" = ${date}
      WHERE "filmId" = ${update.filmId} AND "country" = ${update.country} AND "releaseDate" IS NULL
    `;
    if (changed > 0) continue;
    const exists = await prisma.filmCountryOverride.findUnique({
      where: { filmId_country: { filmId: update.filmId, country: update.country } },
      select: { id: true },
    });
    if (exists) continue;
    await prisma.filmCountryOverride.create({
      data: { filmId: update.filmId, country: update.country, releaseDate: date },
    });
  }

  console.log('cargado');
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
