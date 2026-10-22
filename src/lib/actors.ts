import type { Prisma, PrismaClient } from '@prisma/client';

export type ActorInput = { id?: string; name: string };

export function cleanActorName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

export function actorNameKey(raw: string): string {
  return cleanActorName(raw)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/** Acepta `[{id?, name}]` o strings sueltos; descarta vacíos y repetidos conservando el orden. */
export function parseActorInputs(raw: unknown): ActorInput[] | null {
  if (!Array.isArray(raw)) return null;
  const seen = new Set<string>();
  const out: ActorInput[] = [];
  for (const item of raw) {
    const obj = typeof item === 'string' ? { name: item } : (item as Partial<ActorInput> | null);
    const name = cleanActorName(String(obj?.name ?? ''));
    if (!name) continue;
    const key = actorNameKey(name);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ id: typeof obj?.id === 'string' && obj.id ? obj.id : undefined, name });
  }
  return out;
}

type Db = PrismaClient | Prisma.TransactionClient;

/** Devuelve actores de la DB en el mismo orden; crea los que no existen por nombre. */
export async function resolveActors(db: Db, inputs: ActorInput[]) {
  const ids = inputs.map((a) => a.id).filter((x): x is string => Boolean(x));
  const byId = new Map(
    (ids.length ? await db.actor.findMany({ where: { id: { in: ids } } }) : []).map((a) => [a.id, a]),
  );
  const keys = inputs.map((a) => actorNameKey(a.name));
  const byKey = new Map(
    (await db.actor.findMany({ where: { nameKey: { in: keys } } })).map((a) => [a.nameKey, a]),
  );

  const result = [];
  for (const input of inputs) {
    const key = actorNameKey(input.name);
    let actor = (input.id && byId.get(input.id)) || byKey.get(key);
    if (!actor) {
      actor = await db.actor.upsert({
        where: { nameKey: key },
        update: {},
        create: { name: input.name, nameKey: key },
      });
      byKey.set(key, actor);
    }
    result.push(actor);
  }
  return result;
}

/** Vuelve a armar `castText` de las películas desde su reparto (p. ej. tras renombrar un actor). */
export async function recomputeFilmsCast(db: Db, filmIds: string[]): Promise<void> {
  for (const filmId of [...new Set(filmIds)]) {
    const links = await db.filmActor.findMany({
      where: { filmId },
      orderBy: { sortOrder: 'asc' },
      select: { actor: { select: { name: true } } },
    });
    const castText = links.map((l) => l.actor.name).join(', ');
    await db.film.update({ where: { id: filmId }, data: { castText, castTextEn: castText } });
  }
}

/** Reemplaza el reparto de la película y devuelve el texto para `castText`. */
export async function syncFilmActors(db: Db, filmId: string, inputs: ActorInput[]): Promise<string> {
  const actors = await resolveActors(db, inputs);
  await db.filmActor.deleteMany({ where: { filmId } });
  if (actors.length) {
    await db.filmActor.createMany({
      data: actors.map((a, i) => ({ filmId, actorId: a.id, sortOrder: i })),
      skipDuplicates: true,
    });
  }
  return actors.map((a) => a.name).join(', ');
}
