/**
 * Pasa al Postgres actual lo que sirve del dump MariaDB `diamante`
 * (diamondfilms.com_db_2026-10-15.sql):
 *   - catálogo de películas, reparto, trailers, estreno por país
 *   - archivo de noticias
 *   - contacto de cada sucursal
 *   - newsletter, solo correos con formato real
 *
 * Reejecutar el script vuelve a cargar el newsletter (borra los leads y los inserta de nuevo).
 * Las películas y noticias que ya entraron no se duplican.
 * No importa usuarios, sesiones, contraseñas, secretos, críticas ni sliders viejos.
 * No borra las notas ni los banners que ya están en esta base.
 * Si una película ya existe (mismo título), conserva su póster local o de Blob.
 *
 *   node --env-file=.env scripts/import-diamante.mjs
 *   node --env-file=.env scripts/import-diamante.mjs --dry
 */
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import sanitizeHtml from 'sanitize-html';

const DUMP = new URL('../diamondfilms.com_db_2026-10-15.sql', import.meta.url);
const DRY = process.argv.includes('--dry');
const IMG = 'https://diamondfilms.com';
/** Vacío: el sitio muestra su propio reemplazo (`SafeImage`) cuando no hay imagen. */
const FALLBACK_IMG = '';
const AS_OF = new Date('2026-10-15T00:00:00Z');

const PAIS = {
  1: 'AR',
  3: 'MX',
  4: 'CL',
  5: 'ES',
  6: 'CO',
  7: 'BR',
  8: 'PE',
  9: 'BO',
};
const KNOWN = ['AR', 'MX', 'CL', 'PE', 'CO', 'BO', 'ES'];
const BAD_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'mailinator.com',
  'guerrillamail.com',
  'yopmail.com',
  'tempmail.com',
  'email.tst',
  'sharklasers.com',
  'trashmail.com',
  '10minutemail.com',
]);

const NAMED = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&apos;': "'",
  '&nbsp;': ' ',
  '&aacute;': 'á',
  '&eacute;': 'é',
  '&iacute;': 'í',
  '&oacute;': 'ó',
  '&uacute;': 'ú',
  '&ntilde;': 'ñ',
  '&uuml;': 'ü',
  '&Aacute;': 'Á',
  '&Eacute;': 'É',
  '&Iacute;': 'Í',
  '&Oacute;': 'Ó',
  '&Uacute;': 'Ú',
  '&Ntilde;': 'Ñ',
  '&iquest;': '¿',
  '&iexcl;': '¡',
  '&ldquo;': '“',
  '&rdquo;': '”',
  '&mdash;': '—',
  '&ndash;': '–',
  '&rsquo;': '’',
  '&lsquo;': '‘',
};

function decode(value) {
  if (!value) return '';
  let s = value
    .replace(/&#(\d+);/g, (_, n) => {
      const code = Number(n);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
  s = s.replace(/&[a-z]+;/gi, (ent) => NAMED[ent] || NAMED[ent.toLowerCase()] || ent);
  if (s.includes('&')) s = s.replace(/&[a-z]+;/gi, (ent) => NAMED[ent] || NAMED[ent.toLowerCase()] || ent);
  return s;
}

function htmlToText(html) {
  const decoded = decode(html || '');
  return decoded
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function sanitizeBody(html) {
  const withAbs = (html || '').replace(
    /href=(["'])\.\.\/([^"']+)/g,
    'href=$1https://diamondfilms.com/ar/$2',
  );
  return sanitizeHtml(withAbs, {
    allowedTags: ['p', 'br', 'strong', 'b', 'em', 'i', 's', 'u', 'h2', 'h3', 'ul', 'ol', 'li', 'a', 'blockquote'],
    allowedAttributes: { a: ['href', 'target', 'rel'] },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          href: attribs.href || '',
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      }),
    },
  }).trim();
}

function norm(value) {
  return decode(value || '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function youtubeId(url) {
  if (!url || !url.includes('youtu')) return null;
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') return parsed.pathname.replace(/^\//, '').split('/')[0]?.split('?')[0] || null;
    const v = parsed.searchParams.get('v');
    if (v) return v;
    const m = parsed.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/);
    return m?.[1] || null;
  } catch {
    return null;
  }
}

function goodEmail(raw) {
  const email = String(raw || '').trim().toLowerCase();
  if (email.length < 6 || email.length > 120) return null;
  if (/[\s"'`<>\\]|sleep\(|select |union |waitfor|xor\(|benchmark|information_schema|<script/i.test(email)) return null;
  const match = email.match(/^([a-z0-9._%+-]{1,64})@([a-z0-9.-]+\.[a-z]{2,24})$/);
  if (!match) return null;
  const domain = match[2];
  if (BAD_DOMAINS.has(domain) || domain.endsWith('.test') || domain.endsWith('.invalid') || domain.endsWith('.localhost')) {
    return null;
  }
  if (/^(test|testing|prueba|foo|asdf|qwerty)$/.test(match[1])) return null;
  return email;
}

function goodName(nombre, apellido, email) {
  const raw = [nombre, apellido]
    .map((part) => decode(part || '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(' ');
  const bad =
    raw.length < 2 ||
    raw.length > 80 ||
    /[<>{}=\\]|sleep|select |union |xor\(|prozone|\d{4,}/i.test(raw);
  if (bad) {
    const local = email.split('@')[0].replace(/[._+-]+/g, ' ').trim();
    return (local || 'Suscriptor').slice(0, 80);
  }
  return raw;
}

function ageFrom(dateStr) {
  if (!dateStr || dateStr.startsWith('0000') || dateStr.startsWith('0001')) return null;
  const year = Number(dateStr.slice(0, 4));
  const month = Number(dateStr.slice(5, 7));
  const day = Number(dateStr.slice(8, 10));
  if (!year || year < 1920 || year > 2015 || !month || !day) return null;
  let age = AS_OF.getUTCFullYear() - year;
  if (month > 10 || (month === 10 && day > 15)) age -= 1;
  if (age < 1 || age > 120) return null;
  return age;
}

function quotesBalanced(value) {
  let inStr = false;
  let esc = false;
  for (const c of value) {
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === "'") inStr = false;
    } else if (c === "'") inStr = true;
  }
  return !inStr;
}

function parseFields(tuple) {
  const inner = tuple.trim().replace(/^[ (]+/, '').replace(/\)[,;]*\s*$/, '');
  const fields = [];
  let i = 0;
  while (i < inner.length) {
    while (inner[i] === ' ' || inner[i] === '\t' || inner[i] === '\n' || inner[i] === '\r') i += 1;
    if (i >= inner.length) break;
    if (inner[i] === "'") {
      i += 1;
      let out = '';
      let esc = false;
      while (i < inner.length) {
        const c = inner[i];
        if (esc) {
          out += c === 'n' ? '\n' : c === 'r' ? '\r' : c === 't' ? '\t' : c;
          esc = false;
        } else if (c === '\\') esc = true;
        else if (c === "'") {
          i += 1;
          break;
        } else out += c;
        i += 1;
      }
      fields.push(out);
    } else {
      let j = i;
      while (j < inner.length && inner[j] !== ',') j += 1;
      fields.push(inner.slice(i, j).trim());
      i = j;
    }
    while (inner[i] === ' ' || inner[i] === '\t') i += 1;
    if (inner[i] === ',') i += 1;
  }
  return fields;
}

function langPut(store, tipo, tipoId, idioma, texto) {
  if (!['1', '2', '3', '5', '6', '8'].includes(tipo)) return;
  const key = `${tipo}:${tipoId}`;
  if (!store.has(key)) store.set(key, new Map());
  store.get(key).set(idioma, texto);
}

function langGet(store, tipo, tipoId, idioma) {
  return store.get(`${tipo}:${tipoId}`)?.get(String(idioma)) || '';
}

function posterUrl(file) {
  const name = (file || '').trim();
  if (!name || name === 'NULL') return '';
  return `${IMG}/img/poster/${name}`;
}

function galleryUrl(file) {
  const name = (file || '').trim();
  if (!name || name === 'NULL') return '';
  return `${IMG}/img/galeria/crop/${name}`;
}

function newsUrl(file) {
  const name = (file || '').trim();
  if (!name || name === 'NULL') return '';
  return `${IMG}/img/noticias/${name}`;
}

function ownedImage(url) {
  if (!url) return false;
  if (url.startsWith('/')) return true;
  try {
    return new URL(url).hostname.includes('blob.vercel-storage.com');
  } catch {
    return false;
  }
}

export async function parseDump() {
  const lang = new Map();
  const actors = new Map();
  const directors = new Map();
  const films = [];
  const cast = new Map();
  const directed = new Map();
  const extras = new Map();
  const gallery = new Map();
  const releases = new Map();
  const news = [];
  const newsCountries = new Map();
  const offices = [];
  const leads = new Map();
  let leadsSeen = 0;
  let leadsDropped = 0;

  let table = '';
  let buf = '';

  const consume = (raw) => {
    const start = raw.indexOf('(');
    if (start < 0) return;
    const fields = parseFields(raw.slice(start));
    if (table === 'actor' && fields[0]) actors.set(fields[0], decode(fields[1] || '').trim());
    else if (table === 'director' && fields[0]) directors.set(fields[0], decode(fields[1] || '').trim());
    else if (table === 'objeto_lang' && fields.length >= 5) {
      langPut(lang, fields[2], fields[3], fields[1], fields[4] === 'NULL' ? '' : fields[4]);
    } else if (table === 'pelicula' && fields.length >= 8) {
      films.push({
        legacyId: Number(fields[0]),
        generoId: fields[1],
        inactive: fields[2] === '1',
        featured: fields[3] === '1',
        international: decode(fields[6] || '').trim(),
      });
    } else if (table === 'pelicula_actor') {
      const list = cast.get(fields[1]) || [];
      list.push(fields[2]);
      cast.set(fields[1], list);
    } else if (table === 'pelicula_director') {
      const list = directed.get(fields[1]) || [];
      list.push(fields[2]);
      directed.set(fields[1], list);
    } else if (table === 'pelicula_extra' && fields.length >= 5) {
      const list = extras.get(fields[1]) || [];
      list.push({ image: fields[2], video: fields[3], idioma: fields[4] });
      extras.set(fields[1], list);
    } else if (table === 'pelicula_imagen') {
      const list = gallery.get(fields[1]) || [];
      list.push({ image: fields[2], orden: Number(fields[3]) || 0 });
      gallery.set(fields[1], list);
    } else if (table === 'pelicula_pais' && fields.length >= 6) {
      const list = releases.get(fields[1]) || [];
      list.push({
        pais: Number(fields[2]),
        date: fields[3],
        active: fields[5] === '1',
      });
      releases.set(fields[1], list);
    } else if (table === 'noticia' && fields.length >= 4) {
      news.push({
        legacyId: Number(fields[0]),
        image: fields[1],
        imageEn: fields[5] || '',
        date: fields[2],
      });
    } else if (table === 'noticia_pais') {
      const set = newsCountries.get(fields[1]) || new Set();
      set.add(Number(fields[2]));
      newsCountries.set(fields[1], set);
    } else if (table === 'pais' && fields.length >= 12) {
      offices.push({
        id: Number(fields[0]),
        email: fields[9] || fields[1] || '',
        phone: fields[3] || '',
        address: fields[4] || '',
      });
    } else if (table === 'newsletter_email' && fields.length >= 3) {
      leadsSeen += 1;
      const email = goodEmail(fields[1]);
      const country = PAIS[Number(fields[2])];
      if (!email || !country) {
        leadsDropped += 1;
        return;
      }
      const key = `${email}|${country}`;
      const name = goodName(fields[3] === 'NULL' ? '' : fields[3], fields[4] === 'NULL' ? '' : fields[4], email);
      const age = ageFrom(fields[5] === 'NULL' ? '' : fields[5]);
      const prev = leads.get(key);
      if (!prev || (age != null && prev.age == null) || (name.length > prev.name.length && prev.name === email.split('@')[0])) {
        leads.set(key, { email, country, name, age });
      }
    }
  };

  const rl = createInterface({
    input: createReadStream(DUMP, { encoding: 'utf8' }),
    crlfDelay: Infinity,
  });

  for await (const line of rl) {
    if (line.startsWith('INSERT INTO `')) {
      table = line.slice('INSERT INTO `'.length).split('`')[0];
      buf = '';
      continue;
    }
    if (!table) continue;
    if (line.startsWith('UNLOCK TABLES') || line.includes('ENABLE KEYS')) {
      if (buf.trim()) consume(buf);
      buf = '';
      table = '';
      continue;
    }
    buf = buf ? `${buf}\n${line}` : line;
    const trimmed = buf.trim();
    if ((trimmed.endsWith('),') || trimmed.endsWith(');')) && quotesBalanced(trimmed)) {
      consume(trimmed);
      buf = '';
    }
  }

  return { lang, actors, directors, films, cast, directed, extras, gallery, releases, news, newsCountries, offices, leads, leadsSeen, leadsDropped };
}

function yearFromReleases(rows) {
  const years = [];
  for (const row of rows || []) {
    if (!row.date || row.date.startsWith('0000') || row.date.startsWith('0001')) continue;
    const year = Number(row.date.slice(0, 4));
    if (year >= 1990 && year <= 2030) years.push(year);
  }
  if (!years.length) return null;
  return Math.min(...years);
}

function names(ids, dict) {
  return (ids || [])
    .map((id) => (dict.get(id) || '').trim())
    .filter(Boolean)
    .filter((name, index, all) => all.indexOf(name) === index);
}

function pickExtra(list) {
  const rows = list || [];
  const byLang = (idioma) => rows.find((row) => row.idioma === idioma && (row.image || row.video));
  return byLang('1') || byLang('2') || byLang('3') || rows[0] || null;
}

async function main() {
  console.log(DRY ? 'Leyendo dump (simulación)…' : 'Leyendo dump…');
  const dump = await parseDump();
  const leadRows = [...dump.leads.values()];
  console.log(
    `Películas ${dump.films.length} · noticias ${dump.news.length} · correos útiles ${leadRows.length} (de ${dump.leadsSeen}, descartados ${dump.leadsDropped})`,
  );
  if (DRY) return;

  const prisma = new PrismaClient();
  const existingFilms = await prisma.film.findMany({
    select: { id: true, title: true, titleEn: true, thumbnailUrl: true, backdropUrl: true },
  });
  const byTitle = new Map();
  for (const film of existingFilms) {
    for (const key of [norm(film.title), norm(film.titleEn)]) {
      if (key && !byTitle.has(key)) byTitle.set(key, film);
    }
  }
  const usedIds = new Set();
  const existingIdSet = new Set(existingFilms.map((film) => film.id));

  let created = 0;
  let updated = 0;
  let published = 0;
  for (const film of dump.films) {
    const idKey = String(film.legacyId);
    const titleEs = htmlToText(langGet(dump.lang, '2', idKey, '1')) || film.international;
    const titleEn = htmlToText(langGet(dump.lang, '2', idKey, '2')) || film.international || titleEs;
    if (!titleEs && !titleEn) continue;

    const description = htmlToText(langGet(dump.lang, '3', idKey, '1'));
    const descriptionEn = htmlToText(langGet(dump.lang, '3', idKey, '2'));
    const genreEs = htmlToText(langGet(dump.lang, '1', film.generoId, '1')) || 'Sin clasificar';
    const genreEn = htmlToText(langGet(dump.lang, '1', film.generoId, '2')) || genreEs;
    const castText = names(dump.cast.get(idKey), dump.actors).join(', ');
    const director = names(dump.directed.get(idKey), dump.directors).join(', ') || '—';
    const extra = pickExtra(dump.extras.get(idKey));
    const trailer = youtubeId(extra?.video || '') || null;
    const shots = (dump.gallery.get(idKey) || [])
      .map((shot) => ({ url: galleryUrl(shot.image), sortOrder: shot.orden }))
      .filter((shot) => shot.url);
    const releaseRows = dump.releases.get(idKey) || [];
    const activeCountries = new Set(
      releaseRows.filter((row) => row.active && PAIS[row.pais]).map((row) => PAIS[row.pais]),
    );
    const knownActive = KNOWN.filter((code) => activeCountries.has(code));
    const onlySpain = knownActive.length === 1 && knownActive[0] === 'ES';
    const hasKnown = knownActive.length > 0;
    const hasAnyActive = activeCountries.size > 0;
    const isPublished = !film.inactive && (hasKnown || !hasAnyActive);
    if (isPublished) published += 1;

    const poster = posterUrl(extra?.image || '') || shots[0]?.url || FALLBACK_IMG;
    const backdrop = shots[0]?.url || poster;
    const matchKey = [norm(titleEs), norm(titleEn), norm(film.international)].find((key) => key && byTitle.has(key) && !usedIds.has(byTitle.get(key).id));
    const match = matchKey ? byTitle.get(matchKey) : null;
    if (match || existingIdSet.has(`df-${film.legacyId}`)) {
      if (match) usedIds.add(match.id);
      continue;
    }

    const data = {
      title: titleEs || titleEn,
      titleEn: titleEn || null,
      subtitle: film.international && norm(film.international) !== norm(titleEs) ? `Título original: ${film.international}` : null,
      subtitleEn: film.international && norm(film.international) !== norm(titleEn) ? `Original title: ${film.international}` : null,
      year: yearFromReleases(releaseRows.filter((row) => row.active)) ?? yearFromReleases(releaseRows) ?? 0,
      director,
      directorEn: director,
      thumbnailUrl: match && ownedImage(match.thumbnailUrl) ? match.thumbnailUrl : poster,
      backdropUrl: match && ownedImage(match.backdropUrl) ? match.backdropUrl : backdrop,
      rating: '',
      duration: '',
      genresJson: JSON.stringify([genreEs]),
      genresJsonEn: JSON.stringify([genreEn]),
      description: description || descriptionEn || titleEs,
      descriptionEn: descriptionEn || '',
      castText,
      castTextEn: castText,
      youtubeTrailerId: trailer,
      homeSectionsJson: film.featured && isPublished && poster ? '["featured"]' : '[]',
      published: isPublished && Boolean(poster),
      region: onlySpain ? 'EU' : 'LATAM',
    };

    const row = match
      ? await prisma.film.update({ where: { id: match.id }, data })
      : await prisma.film.upsert({
          where: { id: `df-${film.legacyId}` },
          update: data,
          create: { id: `df-${film.legacyId}`, ...data },
        });
    if (match) {
      usedIds.add(match.id);
      updated += 1;
    } else created += 1;
    if ((created + updated) % 25 === 0) console.log(`Películas ${created + updated}…`);

    await prisma.filmCountryOverride.deleteMany({ where: { filmId: row.id } });
    if (hasKnown) {
      const hidden = KNOWN.filter((code) => !activeCountries.has(code) && !(onlySpain && code !== 'ES'));
      if (hidden.length) {
        await prisma.filmCountryOverride.createMany({
          data: hidden.map((country) => ({ filmId: row.id, country, hidden: true })),
        });
      }
    }
    if (shots.length) {
      await prisma.filmImage.deleteMany({ where: { filmId: row.id } });
      await prisma.filmImage.createMany({
        data: shots.slice(0, 12).map((shot, index) => ({
          filmId: row.id,
          url: shot.url,
          sortOrder: Number.isFinite(shot.sortOrder) ? shot.sortOrder : index,
        })),
      });
    }
  }

  const existingPress = await prisma.pressArticle.findMany({
    select: { id: true, title: true, titleEn: true },
  });
  const pressIds = new Set(existingPress.map((row) => row.id));
  const pressTitles = new Set(existingPress.flatMap((row) => [norm(row.title), norm(row.titleEn)]).filter(Boolean));
  let pressCount = 0;
  let pressSkipped = 0;
  for (const article of dump.news) {
    const idKey = String(article.legacyId);
    const title = htmlToText(langGet(dump.lang, '5', idKey, '1'));
    const titleEn = htmlToText(langGet(dump.lang, '5', idKey, '2'));
    const body = sanitizeBody(langGet(dump.lang, '6', idKey, '1'));
    const bodyEn = sanitizeBody(langGet(dump.lang, '6', idKey, '2'));
    if (!title && !titleEn) {
      pressSkipped += 1;
      continue;
    }
    if (pressIds.has(`df-press-${article.legacyId}`) || pressTitles.has(norm(title)) || pressTitles.has(norm(titleEn))) {
      pressSkipped += 1;
      continue;
    }
    const subtitle = htmlToText(langGet(dump.lang, '8', idKey, '1')).slice(0, 240);
    const subtitleEn = htmlToText(langGet(dump.lang, '8', idKey, '2')).slice(0, 240);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(article.date || '') ? new Date(`${article.date}T12:00:00Z`) : new Date();
    const countries = dump.newsCountries.get(idKey) || new Set();
    const active = [...countries].map((id) => PAIS[id]).filter((code) => KNOWN.includes(code));
    const onlySpain = active.length === 1 && active[0] === 'ES';
    await prisma.pressArticle.upsert({
      where: { id: `df-press-${article.legacyId}` },
      update: {},
      create: {
        id: `df-press-${article.legacyId}`,
        title: title || titleEn,
        subtitle: subtitle || title || titleEn,
        body: body || `<p>${title || titleEn}</p>`,
        titleEn: titleEn || '',
        subtitleEn: subtitleEn || '',
        bodyEn: bodyEn || '',
        category: 'Noticias',
        categoryEn: 'News',
        author: 'Diamond Films',
        authorEn: 'Diamond Films',
        imageUrl: newsUrl(article.image) || newsUrl(article.imageEn) || FALLBACK_IMG,
        publishedAt: Number.isNaN(date.getTime()) ? new Date() : date,
        published: Boolean(newsUrl(article.image) || newsUrl(article.imageEn)),
        featuredOnHome: false,
        region: onlySpain ? 'EU' : 'LATAM',
      },
    });
    if (active.length) {
      const hidden = KNOWN.filter((code) => !active.includes(code));
      if (hidden.length) {
        await prisma.pressCountryOverride.createMany({
          data: hidden.map((country) => ({
            articleId: `df-press-${article.legacyId}`,
            country,
            hidden: true,
          })),
          skipDuplicates: true,
        });
      }
    }
    pressCount += 1;
    if (pressCount % 50 === 0) console.log(`Noticias ${pressCount}…`);
  }

  let officesWritten = 0;
  const maxOffice = await prisma.siteSettings.aggregate({ _max: { id: true } });
  let nextOfficeId = (maxOffice._max.id || 0) + 1;
  for (const office of dump.offices) {
    const country = PAIS[office.id];
    if (!country || country === 'BR' || !KNOWN.includes(country)) continue;
    const rawEmail = goodEmail(office.email);
    if (!rawEmail || rawEmail === 'admin@admin.com') continue;
    const email = rawEmail === 'andrea@diamondfilms.com.ar' ? 'info@diamondfilms.com' : rawEmail;
    const contactPhone = decode(office.phone).trim();
    const contactAddress = decode(office.address).trim();
    const current = await prisma.siteSettings.findUnique({ where: { country } });
    if (current) {
      await prisma.siteSettings.update({
        where: { country },
        data: { contactEmail: email, contactPhone, contactAddress },
      });
    } else {
      await prisma.siteSettings.create({
        data: {
          id: nextOfficeId,
          country,
          contactEmail: email,
          contactPhone,
          contactAddress,
        },
      });
      nextOfficeId += 1;
    }
    officesWritten += 1;
  }
  const regional = await prisma.siteSettings.findUnique({ where: { country: '_LATAM' } });
  if (regional && /telefilms/i.test(regional.contactEmail)) {
    await prisma.siteSettings.update({
      where: { country: '_LATAM' },
      data: { contactEmail: 'info@diamondfilms.com' },
    });
  }

  await prisma.newsletterLead.deleteMany();
  for (let i = 0; i < leadRows.length; i += 200) {
    await prisma.newsletterLead.createMany({
      data: leadRows.slice(i, i + 200).map((lead) => ({
        name: lead.name,
        email: lead.email,
        country: lead.country,
        age: lead.age,
      })),
    });
  }

  const [filmCount, pressTotal, leadCount] = await Promise.all([
    prisma.film.count(),
    prisma.pressArticle.count(),
    prisma.newsletterLead.count(),
  ]);
  console.log(
    JSON.stringify(
      {
        filmsTouched: created + updated,
        filmsCreated: created,
        filmsUpdated: updated,
        filmsPublishedFromDump: published,
        filmsInDb: filmCount,
        pressImported: pressCount,
        pressSkipped,
        pressInDb: pressTotal,
        offices: officesWritten,
        newsletter: leadCount,
      },
      null,
      2,
    ),
  );
  await prisma.$disconnect();
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
