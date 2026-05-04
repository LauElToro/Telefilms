/**
 * Rellena columnas *En de PressArticle para las notas ya cargadas en español.
 * Ejecutar: node --env-file=.env scripts/backfill-press-en.mjs
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const patches = [
  {
    id: 'cmolgjj6v000ayockzpzq25z6',
    titleEn:
      'Telefilms unveils a slate of films starring well-known leads',
    subtitleEn: '',
    bodyEn: `<p>“Extraordinary—a huge amount of work and tremendous growth.” That is how Tomás Darcyl described 2025 for Telefilms. He highlighted the distributor’s consolidation in South Africa, where in addition to its own titles it releases Warner Bros. Discovery films, and the success of the biographical series <em>Chespirito: sin querer queriendo</em>, produced by THR3 Media Group, which aired on HBO Max and beat all expectations.</p><p>...</p>`,
    categoryEn: 'Press',
    authorEn: 'Cynthia Plohn',
  },
  {
    id: 'cmolghla70009yockocyy8oz9',
    titleEn:
      'Tomás Darcyl of Telefilms: “Los Colorado will debut on a streaming service in January, and we are already working on a second season”',
    subtitleEn:
      'On the sidelines of Mipcom, Tomás Darcyl, President of Grupo Telefilms, spoke about Chespirito: sin querer queriendo…',
    bodyEn: '',
    categoryEn: 'Press',
    authorEn: 'Cynthia Plohn',
  },
  {
    id: 'cmolge4ff0002yockjrkbubk8',
    titleEn: 'Telefilms rolls out its own stars in front of the Hollywood Walk of Fame',
    subtitleEn:
      'The distributor hosted its traditional screening at the Hollywood Roosevelt Hotel in Los Angeles',
    bodyEn: `<p>Following the close of the 2025 LA Screenings Independents, on Saturday, May 17, the evening continued at the Hollywood Roosevelt Hotel with Telefilms, which presented its traditional screening and cocktail to share the latest additions to its catalog with buyers and industry colleagues.</p><p>Tomás Darcyl, President of Telefilms, opened the screening by welcoming guests and sharing his view on the state of the industry: “This is a very important night. It has a lot of magic, and it moves us deeply.”</p><p>...</p>`,
    categoryEn: 'Press',
    authorEn: 'ttvnews',
  },
  {
    id: 'cmoa2g0xv001381f2zzaje8dd',
    titleEn:
      'Former Amazon executive James Farrell partners with Grupo Telefilms to launch his new production company',
    subtitleEn: '',
    bodyEn: `<p>James Farrell, former head of international originals at Amazon MGM Studios, partnered with Sun Distribution Group—the Grupo Telefilms distributor based in Uruguay—to officially launch Red Sage Studios, his new production company.</p><p>James Farrell</p><p>As he announced when leaving Amazon in February 2025, the company focuses on producing films for the young adult (YA) audience.</p><p>Farrell will serve as CEO of Red Sage Studios, which has already unveiled its initial slate, all based on IP with established fan bases.</p><p>...</p>`,
    categoryEn: 'Press',
    authorEn: 'Pina Mezzera',
  },
];

async function main() {
  for (const p of patches) {
    const row = await prisma.pressArticle.findUnique({ where: { id: p.id } });
    if (!row) {
      console.warn('[backfill-press-en] Sin fila para id', p.id);
      continue;
    }
    await prisma.pressArticle.update({
      where: { id: p.id },
      data: {
        titleEn: p.titleEn,
        subtitleEn: p.subtitleEn || '—',
        bodyEn: p.bodyEn,
        categoryEn: p.categoryEn,
        authorEn: p.authorEn,
      },
    });
    console.log('[backfill-press-en] OK', p.id, row.title.slice(0, 48) + '…');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
