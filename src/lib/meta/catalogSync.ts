import type { PrismaClient } from '@prisma/client';
import { graphDelete, graphGet, graphPost, MetaGraphError } from '@/lib/meta/graph';
import { isHidden, publicRegionWhere } from '@/lib/visibility';

const BATCH = 50;
const PRICE = '0.01 USD';

export type SyncReport = {
  summary: string;
  exportedFilms: number;
  exportedPress: number;
  skipped: number;
  updatedFilms: number;
  updatedPress: number;
  unmatched: string[];
  unmatchedCount: number;
};

function plain(value: string, max: number): string {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function absolute(origin: string, value: string): string {
  const raw = value.trim();
  if (!raw) return '';
  if (raw.startsWith('https://') || raw.startsWith('http://')) return raw;
  if (raw.startsWith('//')) return `https:${raw}`;
  if (raw.startsWith('/')) return `${origin}${raw}`;
  return '';
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type BatchRequest = { method: 'UPDATE'; data: Record<string, string> };

async function sendBatches(token: string, catalogId: string, requests: BatchRequest[]): Promise<string> {
  const notes: string[] = [];
  for (let i = 0; i < requests.length; i += BATCH) {
    const slice = requests.slice(i, i + BATCH);
    const sent = await graphPost<{ handles?: string[] }>(token, `${catalogId}/items_batch`, {
      item_type: 'PRODUCT_ITEM',
      requests: slice,
    });
    const handle = sent.handles?.[0];
    if (!handle) continue;
    let status = '';
    for (let attempt = 0; attempt < 3; attempt++) {
      await sleep(1000);
      const checked = await graphGet<{
        data?: { status?: string; errors_total_count?: number }[];
      }>(token, `${catalogId}/check_batch_request_status`, { handle });
      const row = checked.data?.[0];
      status = row?.status || '';
      if (status === 'finished') {
        const errors = row?.errors_total_count ?? 0;
        if (errors > 0) notes.push(`${errors} ítems rechazados por Meta`);
        break;
      }
    }
    if (status && status !== 'finished') notes.push('Meta sigue procesando un lote');
  }
  return notes.join('. ');
}

export async function exportCatalog(
  prisma: PrismaClient,
  token: string,
  catalogId: string,
  country: string,
  origin: string,
): Promise<SyncReport> {
  const [films, press] = await Promise.all([
    prisma.film.findMany({
      where: { ...publicRegionWhere(country), thumbnailUrl: { not: '' } },
      include: { countryOverrides: { where: { country } } },
    }),
    prisma.pressArticle.findMany({
      where: { ...publicRegionWhere(country), imageUrl: { not: '' } },
      include: { countryOverrides: { where: { country } } },
    }),
  ]);

  const requests: BatchRequest[] = [];
  let skipped = 0;
  let exportedFilms = 0;
  let exportedPress = 0;

  for (const row of films) {
    const over = row.countryOverrides[0];
    if (isHidden(over)) continue;
    const title = plain(over?.title?.trim() || row.title, 200);
    const description = plain(over?.description?.trim() || row.description, 5000) || title;
    const image = absolute(origin, over?.thumbnailUrl?.trim() || row.thumbnailUrl);
    if (!title || !image) {
      skipped += 1;
      continue;
    }
    requests.push({
      method: 'UPDATE',
      data: {
        id: `film_${row.id}`,
        title,
        description,
        availability: 'in stock',
        condition: 'new',
        price: PRICE,
        link: `${origin}/${country}/film/${row.id}`,
        image_link: image,
        brand: 'Diamond Films',
        product_type: 'Película',
        custom_label_0: 'pelicula',
      },
    });
    exportedFilms += 1;
  }

  for (const row of press) {
    const over = row.countryOverrides[0];
    if (isHidden(over)) continue;
    const title = plain(over?.title?.trim() || row.title, 200);
    const description = plain(over?.body?.trim() || row.body || row.subtitle, 5000) || title;
    const image = absolute(origin, over?.imageUrl?.trim() || row.imageUrl);
    if (!title || !image) {
      skipped += 1;
      continue;
    }
    requests.push({
      method: 'UPDATE',
      data: {
        id: `press_${row.id}`,
        title,
        description,
        availability: 'in stock',
        condition: 'new',
        price: PRICE,
        link: `${origin}/${country}/editorial/${row.id}`,
        image_link: image,
        brand: 'Diamond Films',
        product_type: 'Noticia',
        custom_label_0: 'noticia',
      },
    });
    exportedPress += 1;
  }

  const extra = requests.length ? await sendBatches(token, catalogId, requests) : '';
  const summary = [
    `Exportadas ${exportedFilms} películas y ${exportedPress} noticias.`,
    skipped ? `${skipped} quedaron afuera por no tener imagen pública.` : '',
    'El precio 0,01 USD es solo el campo obligatorio del catálogo de comercio.',
    extra,
  ]
    .filter(Boolean)
    .join(' ');

  return {
    summary,
    exportedFilms,
    exportedPress,
    skipped,
    updatedFilms: 0,
    updatedPress: 0,
    unmatched: [],
    unmatchedCount: 0,
  };
}

type RemoteItem = {
  id?: string;
  retailer_id?: string;
  name?: string;
  title?: string;
  description?: string;
  image_url?: string;
  image_link?: string;
};

function retailerOf(item: RemoteItem): string {
  if (item.retailer_id?.trim()) return item.retailer_id.trim();
  const id = item.id?.trim() || '';
  const match = id.match(/(?:film|press)_[A-Za-z0-9]+/);
  return match?.[0] || id;
}

function paragraphs(text: string): string {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped
    .split(/\n{2,}/)
    .map((part) => `<p>${part.replace(/\n/g, '<br>')}</p>`)
    .join('');
}

export async function importCatalog(
  prisma: PrismaClient,
  token: string,
  catalogId: string,
  country: string,
): Promise<SyncReport> {
  const items: RemoteItem[] = [];
  let after = '';
  for (let i = 0; i < 30; i++) {
    const page = await graphGet<{ data?: RemoteItem[]; paging?: { next?: string; cursors?: { after?: string } } }>(
      token,
      `${catalogId}/products`,
      {
        fields: 'id,retailer_id,name,description,image_url',
        limit: '100',
        ...(after ? { after } : {}),
      },
    );
    items.push(...(page.data ?? []));
    const next = page.paging?.cursors?.after;
    if (!page.paging?.next || !next || next === after) break;
    after = next;
  }

  const [films, press] = await Promise.all([
    prisma.film.findMany({
      where: publicRegionWhere(country),
      select: { id: true, country: true },
    }),
    prisma.pressArticle.findMany({
      where: publicRegionWhere(country),
      select: { id: true, country: true },
    }),
  ]);
  const filmById = new Map(films.map((row) => [row.id, row]));
  const pressById = new Map(press.map((row) => [row.id, row]));

  let updatedFilms = 0;
  let updatedPress = 0;
  const unmatched: string[] = [];

  for (const item of items) {
    const retailer = retailerOf(item);
    const title = plain(item.name || item.title || '', 300);
    const description = plain(item.description || '', 20000);
    const image = absolute('https://diamondfilms.com', item.image_url || item.image_link || '');
    const filmMatch = /^film_(.+)$/.exec(retailer);
    const pressMatch = /^press_(.+)$/.exec(retailer);

    if (filmMatch) {
      const film = filmById.get(filmMatch[1]);
      if (!film) {
        unmatched.push(retailer);
        continue;
      }
      const data: { title?: string; description?: string; thumbnailUrl?: string } = {};
      if (title) data.title = title;
      if (description) data.description = description;
      if (image) data.thumbnailUrl = image;
      if (!Object.keys(data).length) continue;
      if (film.country === country) {
        await prisma.film.update({ where: { id: film.id }, data });
      } else {
        await prisma.filmCountryOverride.upsert({
          where: { filmId_country: { filmId: film.id, country } },
          create: { filmId: film.id, country, ...data },
          update: data,
        });
      }
      updatedFilms += 1;
      continue;
    }

    if (pressMatch) {
      const article = pressById.get(pressMatch[1]);
      if (!article) {
        unmatched.push(retailer);
        continue;
      }
      const data: { title?: string; body?: string; imageUrl?: string } = {};
      if (title) data.title = title;
      if (description) data.body = paragraphs(description);
      if (image) data.imageUrl = image;
      if (!Object.keys(data).length) continue;
      if (article.country === country) {
        await prisma.pressArticle.update({ where: { id: article.id }, data });
      } else {
        await prisma.pressCountryOverride.upsert({
          where: { articleId_country: { articleId: article.id, country } },
          create: { articleId: article.id, country, ...data },
          update: data,
        });
      }
      updatedPress += 1;
      continue;
    }

    unmatched.push(retailer || item.id || 'sin id');
  }

  const shown = unmatched.slice(0, 30);
  const summary = `Importadas ${updatedFilms} películas y ${updatedPress} noticias. ${unmatched.length} ítems de Meta no coinciden con el catálogo del país y no se crearon.`;
  return {
    summary,
    exportedFilms: 0,
    exportedPress: 0,
    skipped: 0,
    updatedFilms,
    updatedPress,
    unmatched: shown,
    unmatchedCount: unmatched.length,
  };
}

export async function createProductCatalog(token: string, businessId: string, name: string): Promise<{ id: string }> {
  const created = await graphPost<{ id?: string }>(token, `${businessId}/owned_product_catalogs`, {
    name,
    vertical: 'commerce',
  });
  if (!created.id) throw new MetaGraphError('Meta no devolvió el id del catálogo.');
  return { id: created.id };
}

export async function renameProductCatalog(token: string, catalogId: string, name: string): Promise<void> {
  await graphPost(token, catalogId, { name });
}

export async function deleteProductCatalog(token: string, catalogId: string): Promise<void> {
  await graphDelete(token, catalogId);
}
