/**
 * Crea la tabla de actores a partir del reparto ya cargado (`Film.castText`) y, si está el dump
 * del sitio viejo, suma también todos sus actores para que aparezcan en el buscador del panel.
 * Es idempotente: no toca películas que ya tienen actores vinculados.
 *
 *   npm run db:backfill-actors
 */
import { existsSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';

const DUMP = new URL('../diamondfilms.com_db_2026-10-15.sql', import.meta.url);

function cleanName(raw) {
  return String(raw ?? '').replace(/\s+/g, ' ').trim();
}

function nameKey(raw) {
  return cleanName(raw)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function splitCast(text) {
  const seen = new Set();
  const out = [];
  for (const part of String(text ?? '').split(/[,;\n]/)) {
    const name = cleanName(part);
    const key = nameKey(name);
    if (!name || name === '—' || seen.has(key)) continue;
    seen.add(key);
    out.push(name);
  }
  return out;
}

async function main() {
  const prisma = new PrismaClient();
  const names = new Map();

  if (existsSync(DUMP)) {
    const { parseDump } = await import('./import-diamante.mjs');
    const dump = await parseDump();
    for (const raw of dump.actors.values()) {
      const name = cleanName(raw);
      if (name && !names.has(nameKey(name))) names.set(nameKey(name), name);
    }
    console.log(`Actores en el dump: ${dump.actors.size}`);
  }

  const films = await prisma.film.findMany({
    select: { id: true, castText: true, _count: { select: { actors: true } } },
  });
  const pending = films.filter((f) => f._count.actors === 0 && f.castText?.trim());
  for (const film of pending) {
    for (const name of splitCast(film.castText)) {
      if (!names.has(nameKey(name))) names.set(nameKey(name), name);
    }
  }

  const rows = [...names.entries()].map(([key, name]) => ({ name, nameKey: key }));
  let createdActors = 0;
  for (let i = 0; i < rows.length; i += 500) {
    const res = await prisma.actor.createMany({ data: rows.slice(i, i + 500), skipDuplicates: true });
    createdActors += res.count;
  }

  const idByKey = new Map(
    (await prisma.actor.findMany({ select: { id: true, nameKey: true } })).map((a) => [a.nameKey, a.id]),
  );

  const links = [];
  for (const film of pending) {
    splitCast(film.castText).forEach((name, sortOrder) => {
      const actorId = idByKey.get(nameKey(name));
      if (actorId) links.push({ filmId: film.id, actorId, sortOrder });
    });
  }
  let createdLinks = 0;
  for (let i = 0; i < links.length; i += 1000) {
    const res = await prisma.filmActor.createMany({ data: links.slice(i, i + 1000), skipDuplicates: true });
    createdLinks += res.count;
  }

  const [actorCount, linkCount] = await Promise.all([prisma.actor.count(), prisma.filmActor.count()]);
  console.log(
    JSON.stringify(
      {
        filmsLinked: pending.length,
        actorsCreated: createdActors,
        linksCreated: createdLinks,
        actorsInDb: actorCount,
        linksInDb: linkCount,
      },
      null,
      2,
    ),
  );
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
