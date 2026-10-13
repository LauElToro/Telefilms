/**
 * Carga el contenido de "CONTENIDO SITIO WEB – Junio 2026": 4 películas como únicos banners
 * del Hero (bannerOrder 1–4; el resto queda sin bannerOrder) y sus 4 notas destacadas en el home.
 * Idempotente: busca por título y actualiza si ya existe.
 *
 * Ejecutar: node --env-file=.env scripts/apply-junio-2026.mjs
 * Las imágenes viven en /public/films (deben estar desplegadas).
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const REGION = 'LATAM';
const AUTHOR = 'Diamond Films';

const html = (paragraphs) => paragraphs.map((p) => `<p>${p}</p>`).join('');

const items = [
  {
    slug: 'power-ballad',
    film: {
      title: 'Letras Robadas',
      titleEn: 'Power Ballad',
      subtitle: 'Título original: Power Ballad',
      subtitleEn: 'Original title: Power Ballad',
      director: 'John Carney',
      cast: 'Paul Rudd, Nick Jonas, Marcella Plunkett, Rory Keenan, Keith McErlean',
      genres: ['Musical', 'Emoción'],
      genresEn: ['Musical', 'Drama'],
    },
    article: {
      title: 'Letras Robadas: una canción puede cambiarlo todo',
      subtitle: 'Paul Rudd y Nick Jonas protagonizan una historia sobre sueños y música',
      body: [
        'Rick Power lleva años cantando en bodas junto a su banda mientras intenta sostener una vida estable junto a su esposa Rachel y su hija adolescente. Sin embargo, detrás de esa rutina aparentemente resuelta sigue escondido un sueño que nunca terminó de abandonar: convertirse en compositor. Cuando un encuentro inesperado con una estrella de la música reaviva esa pasión, Rick deberá enfrentarse a una pregunta que muchos evitan hacerse: ¿qué sucede cuando los sueños que dejamos atrás vuelven a aparecer?',
        'Con <em>Letras Robadas</em>, el director John Carney regresa al terreno que lo convirtió en una de las voces más reconocidas del cine musical contemporáneo. Responsable de películas como <em>Once</em>, <em>Sing Street</em> y <em>Empezar otra vez</em>, el cineasta vuelve a construir una historia donde las canciones nacen de los personajes y acompañan sus conflictos emocionales. Lejos de los grandes espectáculos, la película apuesta por una mirada íntima sobre la creatividad y las decisiones que tomamos en la vida.',
        'Uno de los aspectos más llamativos del proyecto es el fuerte vínculo con la música en vivo. Siguiendo la tradición de las obras anteriores de Carney, muchas de las interpretaciones fueron concebidas para sentirse auténticas y espontáneas, reforzando la sensación de que cada canción forma parte natural de la historia. El propio director, ganador del Oscar por <em>Once</em>, vuelve a involucrarse activamente en la construcción musical de la cinta, reafirmando una forma de narrar donde la melodía y las emociones avanzan de la mano.',
        'El elenco está encabezado por Paul Rudd y Nick Jonas, dos intérpretes provenientes de mundos muy distintos que encuentran aquí un punto de encuentro a través de la música. Junto a ellos participan Marcella Plunkett, Rory Keenan y Keith McErlean, completando una historia que combina humor, emoción y una mirada honesta sobre las segundas oportunidades.',
        '<em>Letras Robadas</em> llegará este año a todas las salas de cine de Latinoamérica.',
        '¡Sigue conectado para más información!',
      ],
      titleEn: 'Power Ballad: A song can change everything',
      subtitleEn: 'Paul Rudd and Nick Jonas star in a story about dreams and music',
      bodyEn: [
        'For years, Rick Power has been singing at weddings with his band while trying to maintain a stable life with his wife Rachel and their teenage daughter. However, behind that seemingly settled routine, a dream he never fully abandoned remains hidden: becoming a songwriter. When an unexpected encounter with a music star reignites that passion, Rick is forced to confront a question many avoid asking themselves: what happens when the dreams we left behind resurface?',
        'With <em>Power Ballad</em>, director John Carney returns to the territory that made him one of the most recognized voices in contemporary musical cinema. The filmmaker behind movies like <em>Once</em>, <em>Sing Street</em>, and <em>Begin Again</em> once again crafts a story where songs stem from the characters and accompany their emotional struggles. Moving away from grand spectacles, the film opts for an intimate look at creativity and the choices we make in life.',
        'One of the project’s most striking aspects is its strong link to live music. Following the tradition of Carney’s previous works, many of the performances were conceived to feel authentic and spontaneous, reinforcing the sense that each song is a natural part of the story. The Oscar-winning director himself is actively involved in the film’s musical composition once again, reaffirming a storytelling style where melody and emotion move hand in hand.',
        'The cast is led by Paul Rudd and Nick Jonas, two performers from very different backgrounds who find common ground here through music. Joining them are Marcella Plunkett, Rory Keenan, and Keith McErlean, completing a story that combines humor, emotion, and an honest look at second chances.',
        '<em>Power Ballad</em> will arrive in all Latin American movie theaters this year.',
        'Stay tuned for more updates!',
      ],
    },
  },
  {
    slug: 'deep-water',
    film: {
      title: 'Deep Water',
      titleEn: 'Deep Water',
      subtitle: 'Título original: Deep Water',
      subtitleEn: 'Original title: Deep Water',
      director: 'Renny Harlin',
      cast: 'Aaron Eckhart, Ben Kingsley, Kelly Gale, Angus Sampson, Molly Belle Wright',
      genres: ['Thriller', 'Acción'],
      genresEn: ['Thriller', 'Action'],
    },
    article: {
      title: 'Deep Water: sobrevivir al accidente es solo el comienzo',
      subtitle: 'Un thriller que combina desastre aéreo, supervivencia y tiburones',
      body: [
        '<em>Deep Water</em> sigue a un grupo de pasajeros que viajan desde Los Ángeles hacia Shanghái cuando una emergencia a bordo obliga al avión a realizar un aterrizaje forzoso en medio del océano. Lo que parecía ser una tragedia imposible de superar pronto se convierte en una pesadilla aún mayor: los sobrevivientes quedan atrapados entre los restos de la aeronave mientras un grupo de tiburones comienza a rodear el lugar. Aislados, heridos y sin posibilidad de escapar, deberán trabajar juntos para mantenerse con vida.',
        'Dirigida por Renny Harlin, responsable de clásicos de acción como <em>Duro de matar 2</em> y <em>Riesgo total</em>, la película apuesta por una propuesta diferente dentro del subgénero de tiburones. En lugar de recurrir al humor o a situaciones exageradas, la cinta construye la tensión a partir de un accidente aéreo brutalmente realista y una lucha por la supervivencia donde cada movimiento puede ser el último. El director recupera así parte de la intensidad que convirtió a <em>Alerta en lo profundo</em> en una de las películas más recordadas del género.',
        'Uno de los aspectos más destacados de la cinta es la espectacular secuencia del accidente, una escena que combina fuego, turbulencias, daños estructurales y un aterrizaje de emergencia en aguas abiertas. Lo peor, sin embargo, llega después. La película mantiene una tensión constante, alternando rescates desesperados, enfrentamientos con tiburones y conflictos entre los propios sobrevivientes.',
        'El elenco está encabezado por Aaron Eckhart (<em>Midway</em>, <em>Londres bajo fuego</em>), quien interpreta al oficial de vuelo encargado de liderar a los sobrevivientes tras el desastre, acompañado por Ben Kingsley, Kelly Gale, Angus Sampson y Molly Belle Wright. Con una combinación de acción y suspenso, <em>Deep Water</em> promete una experiencia intensa para quienes disfrutan de las películas de supervivencia.',
        '¿Estás listo para subirte a bordo? La película llegará próximamente a todas las salas de cine de Latinoamérica.',
        '¡Sigue conectado para más novedades!',
      ],
      titleEn: 'Deep Water: Surviving the crash is only the beginning',
      subtitleEn: 'A thriller combining an air disaster, survival, and sharks',
      bodyEn: [
        '<em>Deep Water</em> follows a group of passengers traveling from Los Angeles to Shanghai when an onboard emergency forces the plane to make a crash landing in the middle of the ocean. What seemed like an insurmountable tragedy soon turns into an even worse nightmare: the survivors are left trapped among the aircraft’s wreckage while a group of sharks begins circling the area. Isolated, injured, and with no way to escape, they must work together to stay alive.',
        'Directed by Renny Harlin, the man behind action classics like <em>Die Hard 2</em> and <em>Cliffhanger</em>, the movie offers a fresh take on the shark subgenre. Instead of relying on humor or over-the-top situations, the film builds tension through a brutally realistic plane crash and a struggle for survival where every move could be their last. The director thus reclaims part of the intensity that made <em>Deep Blue Sea</em> one of the most memorable films in the genre.',
        'One of the film’s standout features is the spectacular crash sequence—a scene that blends fire, turbulence, structural damage, and an emergency landing in open waters. The worst, however, comes afterward. The movie maintains constant tension, alternating between desperate rescues, shark encounters, and conflicts among the survivors themselves.',
        'The cast is led by Aaron Eckhart (<em>Midway</em>, <em>London Has Fallen</em>), who plays the flight officer tasked with leading the survivors after the disaster, accompanied by Ben Kingsley, Kelly Gale, Angus Sampson, and Molly Belle Wright. With a combination of action and suspense, <em>Deep Water</em> promises an intense experience for survival movie fans.',
        'Are you ready to jump on board? The film will be coming soon to all Latin American movie theaters.',
        'Stay tuned for more news!',
      ],
    },
  },
  {
    slug: 'ice-cream-man',
    film: {
      title: 'Ice Cream Man',
      titleEn: 'Ice Cream Man',
      subtitle: 'Título original: Ice Cream Man',
      subtitleEn: 'Original title: Ice Cream Man',
      director: 'Eli Roth',
      cast: "Ari Millen, Benjamin Byron Davis, Karen Cliche, Dylan Hawco, Sarah Abbott, Shiloh O'Reilly, Charlie Zeltzer",
      genres: ['Terror', 'Comedia'],
      genresEn: ['Horror', 'Comedy'],
    },
    article: {
      title: 'Ice Cream Man: el regreso de Eli Roth al terror',
      subtitle: 'Un misterioso heladero, un pueblo costero y dulces que desatan el caos',
      body: [
        'En <em>Ice Cream Man</em>, la tranquilidad del pequeño pueblo costero de Bayleen Bay se ve interrumpida por la llegada de un misterioso vendedor de helados. Lo que comienza como una típica postal de verano pronto se transforma en una espiral de caos cuando los niños del lugar empiezan a consumir unos dulces aparentemente inocentes que desencadenan consecuencias aterradoras.',
        'La cinta marca el regreso de Eli Roth a un tipo de terror que lo convirtió en uno de los nombres más reconocidos del género. Responsable de títulos como <em>Hostal</em> y <em>La cabaña sangrienta</em>, Roth dirige, produce y coescribe esta historia junto a Noah Belson, apostando nuevamente por una combinación de horror, humor negro y violencia estilizada. Además, el proyecto cuenta con un equipo creativo llamativo: la música original incluye aportes de Snoop Dogg, mientras que los efectos de maquillaje están a cargo del ganador del Oscar Adrien Morot, reconocido por su trabajo en <em>La ballena</em>.',
        'El protagonista de esta inquietante historia es Ari Millen, quien interpreta al siniestro vendedor de helados. Lo acompañan Benjamin Byron Davis, Karen Cliche, Dylan Hawco, Sarah Abbott, Shiloh O’Reilly y Charlie Zeltzer, entre otros. Con una estética que mezcla nostalgia veraniega y terror descontrolado, <em>Ice Cream Man</em> es una de las propuestas más originales y perturbadoras de este año.',
        'La película llegará próximamente a todas las salas de cine de Latinoamérica.',
        '¡Sigue conectado para más novedades!',
      ],
      titleEn: 'Ice Cream Man: Eli Roth’s return to horror',
      subtitleEn: 'A mysterious ice cream man, a coastal town, and treats that unleash chaos',
      bodyEn: [
        'In <em>Ice Cream Man</em>, the peace of the small coastal town of Bayleen Bay is disrupted by the arrival of a mysterious ice cream vendor. What starts as a typical summer postcard soon turns into a spiral of chaos when local children begin consuming seemingly innocent treats that trigger terrifying consequences.',
        'The film marks Eli Roth’s return to the kind of horror that established him as one of the genre’s most recognizable names. Responsible for titles like <em>Hostel</em> and <em>Cabin Fever</em>, Roth directs, produces, and co-writes this story alongside Noah Belson, once again delivering a mix of horror, dark humor, and stylized violence. Furthermore, the project boasts an eye-catching creative team: the original soundtrack features contributions from Snoop Dogg, while makeup effects are handled by Oscar winner Adrien Morot, renowned for his work on <em>The Whale</em>.',
        'The protagonist of this disturbing story is Ari Millen, who plays the sinister ice cream man. He is joined by Benjamin Byron Davis, Karen Cliche, Dylan Hawco, Sarah Abbott, Shiloh O’Reilly, and Charlie Zeltzer, among others. With an aesthetic that blends summer nostalgia and unhinged terror, <em>Ice Cream Man</em> is one of the most original and unsettling entries of the year.',
        'The movie will be coming soon to all Latin American movie theaters.',
        'Stay tuned for more news!',
      ],
    },
  },
  {
    slug: 'insaciable',
    film: {
      title: 'Insaciable',
      titleEn: 'Saccharine',
      subtitle: 'Título original: Saccharine',
      subtitleEn: 'Original title: Saccharine',
      director: 'Natalie Erika James',
      cast: 'Midori Francis',
      genres: ['Terror', 'Thriller'],
      genresEn: ['Horror', 'Thriller'],
    },
    article: {
      title: 'Insaciable: la obsesión tiene un precio',
      subtitle: 'La nueva película de terror que podría llegar a generar debate',
      body: [
        '<em>Insaciable</em> sigue a Hana, una estudiante de medicina obsesionada con bajar de peso. Cuando descubre una misteriosa píldora capaz de hacerla adelgazar sin importar cuánto coma, cree haber encontrado la solución definitiva a todos sus problemas. Sin embargo, lo que comienza como un milagro rápidamente se transforma en una experiencia aterradora.',
        'Dirigida por Natalie Erika James, la película utiliza el terror psicológico y el body horror para abordar temas profundamente contemporáneos. Lejos de limitarse a los sustos tradicionales, <em>Insaciable</em> explora la obsesión por la imagen, la presión estética y la manera en que ciertos deseos pueden convertirse en una fuerza capaz de consumir por completo a una persona. La propia directora ha señalado que la historia nació de su interés por representar los trastornos alimenticios como una presencia externa, casi como si se tratara de una entidad que toma el control de quien la padece.',
        'Uno de los aspectos más destacados de la cinta es la interpretación de Midori Francis, quien trabajó junto a James durante meses para construir la transformación física y emocional de Hana. Además, la película se apoya en un inquietante diseño sonoro y en una puesta en escena cargada de texturas, sensaciones corporales y momentos incómodos que buscan que el espectador experimente la historia de una forma casi visceral.',
        'Tras sus primeras proyecciones en festivales, <em>Insaciable</em> comenzó a llamar la atención por la forma en que combina terror, crítica social y drama psicológico. Más allá de sus elementos sobrenaturales, la película plantea preguntas incómodas sobre los estándares de belleza e invita al público a reflexionar sobre la obsesión por la perfección física.',
        '<em>Insaciable</em> llegará este año a todas las salas de cine de Latinoamérica.',
        '¡Sigue conectado!',
      ],
      titleEn: 'Saccharine: Obsession comes with a price',
      subtitleEn: 'The new horror film that could spark widespread debate',
      bodyEn: [
        '<em>Saccharine</em> follows Hana, a medical student obsessed with losing weight. When she discovers a mysterious pill capable of making her slim down no matter how much she eats, she believes she has found the ultimate solution to all her problems. However, what begins as a miracle quickly turns into a terrifying ordeal.',
        'Directed by Natalie Erika James, the movie utilizes psychological terror and body horror to tackle deeply contemporary themes. Far from limiting itself to traditional jump scares, <em>Saccharine</em> explores body image obsession, aesthetic pressure, and the way certain desires can become a force capable of consuming a person entirely. The director herself noted that the story originated from her interest in representing eating disorders as an external presence, almost as if an entity were taking control of the sufferer.',
        'One of the film’s standout elements is the performance by Midori Francis, who worked alongside James for months to build Hana’s physical and emotional transformation. Additionally, the movie relies on an unsettling sound design and staging rich in textures, physical sensations, and uncomfortable moments designed to make the viewer experience the story in an almost visceral way.',
        'Following its initial festival screenings, <em>Saccharine</em> began generating buzz for how it combines horror, social commentary, and psychological drama. Beyond its supernatural elements, the film raises uncomfortable questions about beauty standards and invites the audience to reflect on the obsession with physical perfection.',
        '<em>Saccharine</em> will arrive in all Latin American movie theaters this year.',
        'Stay tuned!',
      ],
    },
  },
];

const stripTags = (s) => s.replace(/<[^>]+>/g, '');

async function main() {
  const titles = items.map((i) => i.film.title);

  const otherFilmsWhere = { region: REGION, bannerOrder: { not: null }, title: { notIn: titles } };
  const otherBannersWhere = { region: REGION, bannerOrder: { not: null } };
  const previous = {
    films: await prisma.film.findMany({ where: otherFilmsWhere, select: { id: true, title: true, bannerOrder: true } }),
    banners: await prisma.homeBanner.findMany({ where: otherBannersWhere, select: { id: true, title: true, bannerOrder: true } }),
  };
  console.log('[junio-2026] Banners previos quitados del Hero:', JSON.stringify(previous));
  await prisma.film.updateMany({ where: otherFilmsWhere, data: { bannerOrder: null } });
  await prisma.homeBanner.updateMany({ where: otherBannersWhere, data: { bannerOrder: null } });

  const now = Date.now();

  for (const [index, item] of items.entries()) {
    const { film: f, article: a, slug } = item;
    const backdropUrl = `/films/${slug}.webp`;
    const thumbnailUrl = `/films/${slug}-poster.webp`;

    const filmData = {
      title: f.title,
      titleEn: f.titleEn,
      subtitle: f.subtitle,
      subtitleEn: f.subtitleEn,
      year: 2026,
      director: f.director,
      directorEn: f.director,
      thumbnailUrl,
      backdropUrl,
      rating: '—',
      duration: '—',
      durationEn: '—',
      genresJson: JSON.stringify(f.genres),
      genresJsonEn: JSON.stringify(f.genresEn),
      description: stripTags(a.body[0]),
      descriptionEn: stripTags(a.bodyEn[0]),
      castText: f.cast,
      castTextEn: f.cast,
      published: true,
      bannerOrder: index + 1,
      region: REGION,
    };

    const existingFilm = await prisma.film.findFirst({ where: { title: f.title, region: REGION } });
    const film = existingFilm
      ? await prisma.film.update({ where: { id: existingFilm.id }, data: filmData })
      : await prisma.film.create({ data: filmData });
    console.log(`[junio-2026] Película ${existingFilm ? 'actualizada' : 'creada'}: ${film.title} (${film.id})`);

    const articleData = {
      title: a.title,
      subtitle: a.subtitle,
      body: html(a.body),
      category: 'Estrenos',
      author: AUTHOR,
      titleEn: a.titleEn,
      subtitleEn: a.subtitleEn,
      bodyEn: html(a.bodyEn),
      categoryEn: 'Releases',
      authorEn: AUTHOR,
      imageUrl: backdropUrl,
      published: true,
      featuredOnHome: true,
      region: REGION,
    };

    const existingArticle = await prisma.pressArticle.findFirst({ where: { title: a.title, region: REGION } });
    const article = existingArticle
      ? await prisma.pressArticle.update({ where: { id: existingArticle.id }, data: articleData })
      : await prisma.pressArticle.create({
          data: { ...articleData, publishedAt: new Date(now - index * 60_000) },
        });
    console.log(`[junio-2026] Nota ${existingArticle ? 'actualizada' : 'creada'}: ${article.title} (${article.id})`);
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
