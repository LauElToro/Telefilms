import type { MetaConnection } from '@prisma/client';
import type { AdminSessionUser } from '@/lib/adminAuth';
import { countryLabel, type CountryCode } from '@/lib/countries';
import { getPrisma } from '@/lib/prisma';
import { canManageMetaCountry, metaCountryOptions } from '@/lib/meta/access';
import {
  createProductCatalog,
  deleteProductCatalog,
  exportCatalog,
  importCatalog,
  renameProductCatalog,
  type SyncReport,
} from '@/lib/meta/catalogSync';
import { catalogLinkOrigin, metaConfigured, metaRedirectUri } from '@/lib/meta/config';
import { decryptToken, encryptToken } from '@/lib/meta/crypto';
import {
  facebookUserName,
  listAdAccounts,
  listBusinesses,
  listCatalogs,
  listPages,
  listPixels,
  MetaGraphError,
  type NamedAsset,
} from '@/lib/meta/graph';

export type MetaPublicConnection = {
  connected: boolean;
  businessId: string;
  businessName: string;
  adAccountId: string;
  adAccountName: string;
  pixelId: string;
  pixelName: string;
  pageId: string;
  pageName: string;
  pageCategory: string;
  catalogId: string;
  catalogName: string;
  tokenExpiresAt: string | null;
  tokenType: string;
  connectedFbUser: string;
  scopes: string;
  lastSyncAt: string | null;
  lastSyncSummary: string;
};

export type MetaAssets = {
  businesses: NamedAsset[];
  adAccounts: NamedAsset[];
  pixels: NamedAsset[];
  pages: NamedAsset[];
  catalogs: NamedAsset[];
};

function toPublic(row: MetaConnection | null): MetaPublicConnection | null {
  if (!row?.accessTokenEnc) return null;
  return {
    connected: true,
    businessId: row.businessId,
    businessName: row.businessName,
    adAccountId: row.adAccountId,
    adAccountName: row.adAccountName,
    pixelId: row.pixelId,
    pixelName: row.pixelName,
    pageId: row.pageId,
    pageName: row.pageName,
    pageCategory: row.pageCategory,
    catalogId: row.catalogId,
    catalogName: row.catalogName,
    tokenExpiresAt: row.tokenExpiresAt?.toISOString() ?? null,
    tokenType: row.tokenType,
    connectedFbUser: row.connectedFbUser,
    scopes: row.scopes,
    lastSyncAt: row.lastSyncAt?.toISOString() ?? null,
    lastSyncSummary: row.lastSyncSummary,
  };
}

function tokenOf(row: MetaConnection): string {
  if (!row.accessTokenEnc) throw new MetaGraphError('Este país no está conectado.');
  try {
    return decryptToken(row.accessTokenEnc);
  } catch {
    throw new MetaGraphError('No se pudo leer el token. Volvé a conectar Meta.');
  }
}

function pick(list: NamedAsset[], id: string): NamedAsset | null {
  if (!id) return null;
  return list.find((item) => item.id === id) ?? null;
}

async function requireRow(country: CountryCode): Promise<MetaConnection> {
  const prisma = getPrisma();
  if (!prisma) throw new MetaGraphError('Base de datos no configurada.');
  const row = await prisma.metaConnection.findUnique({ where: { country } });
  if (!row?.accessTokenEnc) throw new MetaGraphError('Este país no está conectado.');
  return row;
}

export async function metaPixelIdForCountry(country: string): Promise<string | null> {
  const prisma = getPrisma();
  if (!prisma) return null;
  try {
    const row = await prisma.metaConnection.findUnique({
      where: { country },
      select: { pixelId: true },
    });
    const id = row?.pixelId?.trim() ?? '';
    return /^\d+$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export async function readMetaView(user: AdminSessionUser, country: CountryCode, previewBusinessId: string) {
  const prisma = getPrisma();
  if (!prisma) throw new MetaGraphError('Base de datos no configurada.');
  const row = await prisma.metaConnection.findUnique({ where: { country } });
  let assets: MetaAssets | null = null;
  let assetError = '';
  if (row?.accessTokenEnc) {
    try {
      const token = tokenOf(row);
      const businesses = await listBusinesses(token);
      const businessId = previewBusinessId || row.businessId;
      const businessOk = !businessId || businesses.some((item) => item.id === businessId);
      const [adAccounts, pixels, pages, catalogs] =
        businessId && businessOk
          ? await Promise.all([
              listAdAccounts(token, businessId),
              listPixels(token, businessId),
              listPages(token, businessId),
              listCatalogs(token, businessId),
            ])
          : [[], [], [], []];
      assets = { businesses, adAccounts, pixels, pages, catalogs };
    } catch (error) {
      assetError = error instanceof Error ? error.message : 'No se pudieron leer los activos.';
    }
  }
  return {
    country,
    countries: metaCountryOptions(user),
    configured: metaConfigured(),
    redirectUri: metaRedirectUri(),
    connection: toPublic(row),
    assets,
    assetError,
  };
}

export async function saveMetaAssets(
  country: CountryCode,
  input: {
    businessId: string;
    adAccountId: string;
    pixelId: string;
    pageId: string;
    catalogId: string;
  },
) {
  const prisma = getPrisma();
  if (!prisma) throw new MetaGraphError('Base de datos no configurada.');
  const row = await requireRow(country);
  const token = tokenOf(row);
  const businesses = await listBusinesses(token);
  const business = pick(businesses, input.businessId);
  if (input.businessId && !business) throw new MetaGraphError('Ese negocio no está en la cuenta conectada.');

  const [adAccounts, pixels, pages, catalogs] = business
    ? await Promise.all([
        listAdAccounts(token, business.id),
        listPixels(token, business.id),
        listPages(token, business.id),
        listCatalogs(token, business.id),
      ])
    : [[], [], [], []];

  const ad = pick(adAccounts, input.adAccountId);
  const pixel = pick(pixels, input.pixelId);
  const page = pick(pages, input.pageId);
  const catalog = pick(catalogs, input.catalogId);
  if (input.adAccountId && !ad) throw new MetaGraphError('Esa cuenta publicitaria no pertenece al negocio.');
  if (input.pixelId && !pixel) throw new MetaGraphError('Ese píxel no pertenece al negocio.');
  if (input.pageId && !page) throw new MetaGraphError('Esa página no está en la cuenta conectada.');
  if (input.catalogId && !catalog) throw new MetaGraphError('Ese catálogo no pertenece al negocio.');

  await prisma.metaConnection.update({
    where: { country },
    data: {
      businessId: business?.id ?? '',
      businessName: business?.name ?? '',
      adAccountId: ad?.id ?? '',
      adAccountName: ad?.name ?? '',
      pixelId: pixel?.id ?? '',
      pixelName: pixel?.name ?? '',
      pageId: page?.id ?? '',
      pageName: page?.name ?? '',
      pageCategory: page?.category ?? '',
      catalogId: catalog?.id ?? '',
      catalogName: catalog?.name ?? '',
    },
  });
}

export async function createCountryCatalog(country: CountryCode, name: string) {
  const prisma = getPrisma();
  if (!prisma) throw new MetaGraphError('Base de datos no configurada.');
  const row = await requireRow(country);
  if (!row.businessId) throw new MetaGraphError('Primero elegí el negocio y guardá.');
  const catalogName = name.trim() || `Diamond Films ${countryLabel(country)}`;
  const created = await createProductCatalog(tokenOf(row), row.businessId, catalogName);
  await prisma.metaConnection.update({
    where: { country },
    data: { catalogId: created.id, catalogName },
  });
  return { id: created.id, name: catalogName };
}

export async function renameCountryCatalog(country: CountryCode, name: string) {
  const prisma = getPrisma();
  if (!prisma) throw new MetaGraphError('Base de datos no configurada.');
  const row = await requireRow(country);
  if (!row.catalogId) throw new MetaGraphError('Este país no tiene catálogo.');
  const next = name.trim();
  if (!next) throw new MetaGraphError('Escribí el nombre nuevo.');
  await renameProductCatalog(tokenOf(row), row.catalogId, next);
  await prisma.metaConnection.update({ where: { country }, data: { catalogName: next } });
}

export async function deleteCountryCatalog(country: CountryCode, confirmName: string) {
  const prisma = getPrisma();
  if (!prisma) throw new MetaGraphError('Base de datos no configurada.');
  const row = await requireRow(country);
  if (!row.catalogId) throw new MetaGraphError('Este país no tiene catálogo.');
  if (confirmName.trim() !== row.catalogName.trim()) {
    throw new MetaGraphError('El nombre no coincide. El catálogo sigue en Meta.');
  }
  await deleteProductCatalog(tokenOf(row), row.catalogId);
  await prisma.metaConnection.update({
    where: { country },
    data: { catalogId: '', catalogName: '' },
  });
}

async function rememberSync(country: CountryCode, report: SyncReport) {
  const prisma = getPrisma();
  if (!prisma) return report;
  await prisma.metaConnection.update({
    where: { country },
    data: { lastSyncAt: new Date(), lastSyncSummary: report.summary },
  });
  return report;
}

export async function exportCountryCatalog(country: CountryCode, request: Request) {
  const prisma = getPrisma();
  if (!prisma) throw new MetaGraphError('Base de datos no configurada.');
  const row = await requireRow(country);
  if (!row.catalogId) throw new MetaGraphError('Creá o elegí un catálogo antes de exportar.');
  const report = await exportCatalog(prisma, tokenOf(row), row.catalogId, country, catalogLinkOrigin(request));
  return rememberSync(country, report);
}

export async function importCountryCatalog(country: CountryCode) {
  const prisma = getPrisma();
  if (!prisma) throw new MetaGraphError('Base de datos no configurada.');
  const row = await requireRow(country);
  if (!row.catalogId) throw new MetaGraphError('Creá o elegí un catálogo antes de importar.');
  const report = await importCatalog(prisma, tokenOf(row), row.catalogId, country);
  return rememberSync(country, report);
}

export async function disconnectMeta(country: CountryCode) {
  const prisma = getPrisma();
  if (!prisma) throw new MetaGraphError('Base de datos no configurada.');
  await prisma.metaConnection.deleteMany({ where: { country } });
}

export async function storeMetaToken(input: {
  country: CountryCode;
  userId: string;
  token: string;
  expiresAt: Date | null;
  tokenType: string;
  scopes: string;
}) {
  const prisma = getPrisma();
  if (!prisma) throw new MetaGraphError('Base de datos no configurada.');
  const name = await facebookUserName(input.token);
  const data = {
    accessTokenEnc: encryptToken(input.token),
    tokenType: input.tokenType,
    tokenExpiresAt: input.expiresAt,
    scopes: input.scopes,
    connectedFbUser: name,
    connectedById: input.userId,
  };
  await prisma.metaConnection.upsert({
    where: { country: input.country },
    create: { country: input.country, ...data },
    update: data,
  });
}

export function assertMetaCountry(user: AdminSessionUser, country: string): CountryCode {
  if (!canManageMetaCountry(user, country)) {
    throw new MetaGraphError('No podés conectar Meta para ese país.');
  }
  return country;
}
