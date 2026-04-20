/**
 * Uso: node scripts/emit-doc-films-json.mjs > prisma/seed-data/doc-films.json
 * (Opcional; el JSON ya está versionado en el repo.)
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const rows = [
  {
    slug: 'conclave',
    title: 'Conclave',
    subtitle: 'Título original: Conclave',
    year: 2024,
    director: 'Edward Berger',
    genres: ['Thriller'],
    cast: 'Stanley Tucci, Ralph Fiennes, John Lithgow, Isabella Rossellini',
    description:
      'Tras la inesperada muerte del Sumo Pontífice, el cardenal Lawrence (Ralph Fiennes) es designado como responsable para liderar uno de los rituales más secretos y antiguos del mundo: la elección de un nuevo Papa. Cuando los líderes más poderosos de la Iglesia Católica se reúnen en los salones del Vaticano, Lawrence se ve atrapado dentro de una compleja conspiración a la vez que descubre un secreto que podría sacudir los cimientos de la Iglesia.',
    trailerUrl: 'https://www.youtube.com/watch?v=sG29yJH-5wc',
    bannerOrder: 1,
  },
  {
    slug: 'todo-en-todas-partes',
    title: 'Todo en todas partes al mismo tiempo',
    subtitle: 'Título original: Everything Everywhere All At Once',
    year: 2022,
    director: 'Dan Kwan, Daniel Scheinert',
    genres: ['Acción'],
    cast: 'Michelle Yeoh, Stephanie Hsu, Ke Huy Quan, Jamie Lee Curtis',
    description:
      'Una inmigrante china se ve envuelta en una aventura salvaje en la que solo ella puede salvar el mundo explorando otros universos. Desafortunadamente, esto la lleva a una aventura aún mayor cuando se encuentra perdida en los mundos infinitos del multiverso.',
    trailerUrl: 'https://www.youtube.com/watch?v=csDdb1tywv4',
    bannerOrder: 2,
  },
  {
    slug: 'hablame',
    title: 'Háblame',
    subtitle: 'Título original: Talk To Me',
    year: 2023,
    director: 'Danny Philippou, Michael Philippou',
    genres: ['Terror'],
    cast: 'Sophie Wilde, Alexandra Jensen, Joe Bird, Otis Dhanji, Miranda Otto, Zoe Terakes',
    description:
      'Mia (Sophie Wilde) ha pasado años evitando el trauma de la muerte de su madre. Esto cambiará cuando sus amigos descubran cómo conjurar espíritus usando una mano embalsamada, lo que la llevará a enfrentar a un alma que dice ser su madre muerta. La puerta al mundo de los espíritus ha sido abierta y ahora, para sobrevivir, Mia y sus amigos deberán elegir en quién confiar, ¿en los muertos o en los vivos?',
    trailerUrl: 'https://www.youtube.com/watch?v=6KsJ-zfPDes',
    bannerOrder: 3,
  },
  {
    slug: 'green-book',
    title: 'Green book: una amistad sin fronteras',
    subtitle: 'Título original: Green book',
    year: 2018,
    director: 'Peter Farrelly',
    genres: ['Emoción'],
    cast: 'Mahershala Ali, Linda Cardellini, Viggo Mortensen, Sebastian Maniscalco, Dimiter D. Marinov, P.J. Byrne',
    description:
      'Durante los años 60 Tony Lip (Viggo Mortensen) trabaja como agente de seguridad en el Coppacabana, uno de los más exitosos clubes nocturnos de Nueva York. Desafortunadamente Tony será despedido y tendrá que buscar un nuevo empleo, lo que lo llevará a convertirse en el chofer de Don Shirley (Mahershala Ali), un prestigiado pianista quien contratará sus servicios para una gira por la zona sur de Estados Unidos, gira en la que Tony se enfrentará a los prejuicios raciales propios de la época.',
    trailerUrl: 'https://www.youtube.com/watch?v=rog4sJ9-ADc',
    bannerOrder: 4,
  },
  {
    slug: 'lobo-wall-street',
    title: 'El lobo de Wall Street',
    subtitle: 'Título original: The wolf of Wall Street',
    year: 2013,
    director: 'Martin Scorsese',
    genres: ['Comedia'],
    cast: 'Leonardo DiCaprio, Jonah Hill, Margot Robbie, Kyle Chandler, Jon Bernthal',
    description:
      "Cuenta la vida de Jordan Belfort, un acaudalado ejecutivo de Wall Street que cumplió 20 años de condena tras negarse a colaborar en un caso masivo de fraude en los 90' relacionado con la corrupción en Wall Street, el mundo bancario corporativo y la infiltración de la mafia.",
    trailerUrl: 'https://www.youtube.com/watch?v=PaAvUOXUohk',
    bannerOrder: 5,
  },
  {
    slug: 'juegos-del-hambre',
    title: 'Los juegos del hambre',
    subtitle: 'Título original: The Hunger Games',
    year: 2012,
    director: 'Gary Ross',
    genres: ['Aventura'],
    cast: 'Jennifer Lawrence, Wes Bentley, Liam Hemsworth, Josh Hutcherson, Stanley Tucci, Woody Harrelson, Lenny Kravitz',
    description:
      'En lo que alguna vez fue Norteamérica, la Capital de Panem mantiene sus 12 distritos obligándolos a seleccionar a un niño y a una niña, llamados Tributos, a competir en un evento televisado nacionalmente llamado los Juegos del Hambre. Cada ciudadano debe ver pelear a muerte a los jóvenes. El Tributo del Distrito 12, Katniss Everdeen, solo confía en sus habilidades de caza y buenos instintos en una arena en donde debe sobrevivir contra la humanidad.',
    trailerUrl: 'https://www.youtube.com/watch?v=PbA63a7H0bo',
  },
  {
    slug: 'after',
    title: 'After: aquí empieza todo',
    subtitle: 'Título original: After',
    year: 2019,
    director: 'Jenny Gage',
    genres: ['Romance'],
    cast: 'Hero Fiennes Tiffin, Josephine Langford, Jennifer Beals, Peter Gallagher, Selma Blair, Samuel Larsen, Dylan Arnold, Inanna Sarkis, Shane Paul McGhie, Swen Temmel, Pia Mia, Khadijha Red Thunder',
    description:
      'Basado en la novela fan fiction de One Direction y fenómeno mundial escrito por Anna Todd, «After» cuenta la historia de Tessa Young (Josephine Langford), quien cursa su primer año en la universidad. Acostumbrada a una vida estable y ordenada, su mundo cambia cuando conoce a Hardin Scott (Hero Fiennes Tiffin), un misterioso joven de oscuro pasado. Desde el primer momento se odian, porque pertenecen a dos mundos distintos y son completamente opuestos. Sin embargo, estos dos polos opuestos pronto se unirán y nada volverá a ser igual. Tessa y Hardin deberán enfrentarse a difíciles pruebas para estar juntos. La inocencia, el despertar a la vida, el descubrimiento sexual y las huellas de un amor tan poderoso como la fuerza del destino.',
    trailerUrl: 'https://www.youtube.com/watch?v=4RHxpVtEeNg',
  },
  {
    slug: 'huerfana-origen',
    title: 'La Huérfana: El origen',
    subtitle: 'Título original: Orphan: First Kill',
    year: 2022,
    director: 'William Brent Bell',
    genres: ['Terror'],
    cast: 'Julia Stiles, Isabelle Fuhrman, Rossif Sutherland, Matthew Finlan, Hiro Kanagawa',
    description:
      'LA HUÉRFANA: EL ORIGEN narra la historia de Leena Klammer (Isabelle Fuhrman), quien orquesta un escape brillante de un manicomio ruso y viaja a Estados Unidos. Al llegar, se adueña de la identidad «Esther», la hija desaparecida de una familia adinerada. Sin embargo, su nueva vida conlleva algo inesperado y se enfrentará con una madre interpretada por Julia Stiles, que hará lo que sea necesario para proteger a su familia.',
    trailerUrl: 'https://www.youtube.com/watch?v=SLpSuefUC2A',
  },
  {
    slug: 'one-piece-red',
    title: 'One Piece Film: Red',
    subtitle: 'Título original: One Piece Film: Red',
    year: 2022,
    director: 'Gorô Taniguchi',
    genres: ['Animación'],
    cast: 'Mayumi Tanaka, Shûichi Ikeda, Hiroaki Hirata, Kaori Nazuka',
    description:
      'Uta, la cantante más querida del mundo cuya voz ha sido descrita como «de otro mundo», es famosa por ocultar su propia identidad cuando actúa. Ahora, por primera vez, se revelará al mundo en un concierto en vivo. Con la Marina observando de cerca, el lugar se llena de fanáticos de Uta, incluidos piratas emocionados y los Sombreros de Paja liderados por Luffy, que simplemente vinieron a disfrutar de su actuación sonora, todos esperando ansiosamente la voz que todo el mundo ha estado esperando para resonar. La historia comienza con la impactante revelación de que ella es la hija del enigmático Shanks. Dirigida por Goro Taniguchi (Code Geass), RED es la 15.ª película de One Piece, la franquicia japonesa más antigua.',
    trailerUrl: 'https://www.youtube.com/watch?v=QCEydAPPZUQ',
  },
  {
    slug: 'codigo-enigma',
    title: 'El código enigma',
    subtitle: 'Título original: The Imitation Game',
    year: 2014,
    director: 'Morten Tyldum',
    genres: ['Biografia'],
    cast: 'Benedict Cumberbatch, Keira Knightley, Rory Kinnear, Matthew Goode, Mark Strong, Charles Dance, Allen Leech, Matthew Beard',
    description:
      'Durante el invierno de 1952, las autoridades británicas entraron en la casa del matemático, analista criptográfico y héroe de guerra Alan Turing (Benedict Cumberbatch) para investigar un robo que había sido reportado. En su lugar, terminaron arrestando al mismísimo Turing por los cargos de «indecencia grave», una acusación que lo conduciría a la devastadora condena por el delito de homosexualidad; poco sabían los funcionarios que, en realidad, estaban incriminando al pionero de la informática moderna. Conocido líder de un variado grupo de académicos, lingüistas, campeones de ajedrez y oficiales de inteligencia, fue reconocido por haber descifrado los códigos teóricamente irrompibles de la máquina alemana Enigma durante la Segunda Guerra Mundial. Un retrato intenso e inquietante de un hombre complicado y brillante, THE IMITATION GAME cuenta la historia de un genio que, bajo extrema presión, ayudó a acortar la guerra y, a su vez, a salvar miles de vidas.',
    trailerUrl: 'https://youtu.be/694Gt_c4X7w?si=nwFfnkIvtKjRb0VE',
  },
  {
    slug: 'hereditary',
    title: 'El legado del diablo',
    subtitle: 'Título original: Hereditary',
    year: 2018,
    director: 'Ari Aster',
    genres: ['Terror'],
    cast: 'Toni Collette, Gabriel Byrne, Alex Wolff, Milly Shapiro, Ann Dowd',
    description:
      'Cuando Ellen, la matriarca de la familia Graham, muere, la familia de su hija (Toni Collette) comienza a desentrañar secretos crípticos y cada vez más terroríficos sobre su ascendencia. Cuanto más descubren, más intentan escapar del siniestro destino que parecen haber heredado.',
    trailerUrl:
      'https://www.youtube.com/watch?v=nQGcpJRXirE&list=PLCd335jIQyK2xtuJ8LXTU213pbJCUVpf9&index=2',
  },
  {
    slug: 'greenland',
    title: 'El día del fin del mundo',
    subtitle: 'Título original: Greenland',
    year: 2020,
    director: 'Ric Roman Waugh',
    genres: ['Acción'],
    cast: 'Gerard Butler, Morena Baccarin, Roger Dale Floyd',
    description:
      'Cuando el mundo se entera de que el más grande asteroide de la historia está por colisionar y aniquilar la vida en la Tierra, los gobiernos de todo el mundo realizarán un sorteo en el cual algunos ganadores serán enlistados para sobrevivir en refugios secretos, lo que desata el caos social y fractura los lazos familiares. Muchos tendrán que emprender un viaje peligroso donde se enfrentarán a los más imponentes peligros de la naturaleza, lo que los obligará a encontrar la manera de mantenerse unidos mientras encuentran la forma de sobrevivir.',
    trailerUrl: 'https://youtu.be/bQHO0A00Ukg?si=G27iSZBfnRaSzSBO',
  },
  {
    slug: 'marty-supreme',
    title: 'Marty Supremo',
    subtitle: 'Título original: Marty Supreme',
    year: 2025,
    director: 'Josh Safdie',
    genres: ['Emoción'],
    cast: 'Timothée Chalamet, Gwyneth Paltrow, Odessa A\'zion',
    description:
      'Ambientada en el vibrante mundo del tenis de mesa de los años 50, Marty Supreme sigue a Marty Mauser (Timothée Chalamet), un joven soñador decidido a ganarse el respeto en un deporte que nadie toma en serio. Inspirada en el espíritu del legendario jugador de ping-pong, la película narra el descenso de Marty hacia la obsesión, las apuestas y la redención, mientras arriesga todo para transformar su improbable pasión en grandeza.',
    trailerUrl: 'https://www.youtube.com/watch?v=A1_-_3l7XZU',
  },
  {
    slug: 'the-drama',
    title: 'El Drama',
    subtitle: 'Título original: The Drama',
    year: 2025,
    director: 'Kristoffer Borgli',
    genres: ['Emoción'],
    cast: 'Zendaya, Robert Pattinson',
    description:
      'Profundamente enamorados y en plena cuenta regresiva para el día de su boda, la pareja ve su felicidad puesta a prueba cuando salen a la luz secretos que jamás habrían imaginado.',
    trailerUrl: 'https://www.youtube.com/watch?v=GsvzQgkoIsY',
  },
  {
    slug: 'paddington',
    title: 'Paddington',
    subtitle: 'Título original: Paddington',
    year: 2014,
    director: 'Paul King',
    genres: ['Comedia'],
    cast: 'Nicole Kidman, Hugh Bonneville, Sally Hawkins, Julie Walters',
    description:
      'Un joven oso peruano que siente pasión por todas las cosas británicas decide irse a Londres en busca de un hogar. Sin embargo, cuando se encuentra perdido y solo en Paddington Station, comienza a darse cuenta de que la vida de ciudad no es lo que había imaginado. Su situación cambia cuando conoce a la agradable familia Brown. Pero todo vuelve a cambiar para mal cuando este osito tan raro llama la atención de un hombre que se dedica a disecar animales.',
    trailerUrl: 'https://youtu.be/e1asbUI39fU?si=vTCA6LfLBQuBBltg',
  },
  {
    slug: 'terrifier-3',
    title: 'Terrifier 3: Payaso Siniestro',
    subtitle: 'Título original: Terrifier 3',
    year: 2024,
    director: 'Damien Leone',
    genres: ['Terror'],
    cast: 'Jason Patric, Daniel Roebuck, David Howard Thornton',
    description:
      'Los amantes del cine de terror se sumergirán en una experiencia aterradora mientras Art The Clown despliega su maldad, llevando la tensión y el horror a nuevos niveles de caos sobre los desprevenidos residentes del condado de Miles durante una tranquila Nochebuena.',
    trailerUrl: 'https://www.youtube.com/watch?v=GMl4ys0ieBY',
  },
  {
    slug: 'anatomia-caida',
    title: 'Anatomía De Una Caída',
    subtitle: 'Título original: Anatomy of a fall',
    year: 2023,
    director: 'Justine Triet',
    genres: ['Thriller'],
    cast: 'Sandra Hüller, Swann Arlaud, Milo Machado Graner, Antoine Reinartz, Samuel Theis',
    description:
      'Sandra es una escritora alemana que vive con su esposo francés, Samuel, y su hijo Daniel de 11 años, quienes durante el último tiempo han tenido una vida aislada en un pueblo remoto en los Alpes franceses. Su vida calma y tranquila se desmorona cuando encuentren a Samuel muerto sobre la nieve en las afueras de su chalet. La policía comenzará a investigar la muerte de Samuel de la que Sandra podría ser la principal sospechosa. Poco a poco el juicio se transformará no solo en una investigación de las circunstancias de la muerte de Samuel, sino en un inquietante viaje psicológico a las profundidades de la conflictiva relación entre Sandra y Samuel.',
    trailerUrl: 'https://www.youtube.com/watch?v=Qg_2qB_Q7Pc',
  },
  {
    slug: 'odiosos-ocho',
    title: 'Los 8 más odiados',
    subtitle: 'Título original: The hateful eight',
    year: 2015,
    director: 'Quentin Tarantino',
    genres: ['Western'],
    cast: 'Channing Tatum, Tim Roth, Samuel L. Jackson, Kurt Russell, Jennifer Jason Leigh, Walton Goggins, Demián Bichir, Michael Madsen, Bruce Dern, James Parks, Dana Gourrier, Zoë Bell, Lee Horsley, Craig Stark',
    description:
      'Ambientada seis o siete años después de la Guerra Civil, una diligencia avanza a través del invierno de Wyoming. Los pasajeros, el cazarrecompensas John Ruth y su fugitiva Daisy Domergue, se aventuran al pueblo Red Rock donde Ruth, conocido como «El Verdugo», llevará a Domergue ante la justicia. En el camino, se encuentran con dos extraños: el alcalde Marquis Warren, un ex soldado de la unión devenido en cazarrecompensas, y Chris Mannix, un renegado sureño que dice ser el nuevo comisario del pueblo. Perdidos en la neblina, buscan refugio en la mercería de Minnie, una parada para diligencias en la montaña, pero cuando llegan son recibidos no por el dueño sino por cuatro caras desconocidas. Bob, quien cuida a Minnie cuando está visitando a su madre, es refugiado con Oswaldo Mobray, el verdugo de Red Rock, el vaquero Joe Gage, y el General Sanford Smithers. Cuando la tormenta rebase la mercería, los ocho viajeros ya no estarán tan seguros de poder llegar a Red Rock.',
    trailerUrl: 'https://youtu.be/hg6aPgJCEQo?si=kOtFzdVXm4XC8OnW',
  },
  {
    slug: 'moonlight',
    title: 'Luz de luna',
    subtitle: 'Título original: Moonlight',
    year: 2016,
    director: 'Barry Jenkins',
    genres: ['Emoción'],
    cast: 'Mahershala Ali, Naomie Harris, Trevante Rhodes, André Holland, Janelle Monáe, Jharrel Jerome',
    description:
      'Una historia atemporal de la conexión humana y el auto-descubrimiento. Moonlight narra la vida de un joven de color, desde la infancia hasta la edad adulta, mientras lucha por encontrar su lugar en el mundo creciendo en un barrio duro de Miami.',
    trailerUrl: 'https://www.youtube.com/watch?v=pQ5l1X_g5sA',
  },
  {
    slug: 'coda',
    title: 'CODA: Señales del Corazón',
    subtitle: 'Título original: CODA',
    year: 2021,
    director: 'Sian Heder',
    genres: ['Emoción'],
    cast: 'Eugenio Derbez, Emilia Jones, Marlee Matlin, Troy Kotsur, Daniel Durant, Amy Forsyth, Ferdia Walsh-Peelo',
    description:
      'Ruby (Emilia Jones) es la única hija oyente en una peculiar familia de sordomudos; divide su día entre ayudar a su familia que depende de ella para comunicarse con el resto del mundo y perseguir sus sueños como cantante amateur con ayuda de Bernardo Villalobos (Eugenio Derbez), un apasionado profesor escolar que, con sus inusuales métodos de enseñanza, logra sacar lo mejor de sus alumnos.',
    trailerUrl: 'https://www.youtube.com/watch?v=QQAWdVTvLGY',
  },
  {
    slug: 'triangulo-tristeza',
    title: 'El triángulo de la tristeza',
    subtitle: 'Título original: Triangle of Sadness',
    year: 2022,
    director: 'Ruben Östlund',
    genres: ['Comedia'],
    cast: 'Zlatko Buric, Woody Harrelson, Harris Dickinson, Charlbi Dean, Dolly de Leon',
    description:
      'Tras la Semana de la moda, Carl y Yaya, pareja de modelos e influencers, son invitados a un yate en un crucero de lujo. Mientras que la tripulación brinda todas las atenciones necesarias a los invitados, el capitán se niega a salir de su cabina, a pesar de la llegada inminente de la célebre cena de gala. Los eventos toman un giro inesperado y el equilibrio de poder se invierte cuando se levanta una tormenta que pone en peligro el confort de los pasajeros…',
    trailerUrl: 'https://www.youtube.com/watch?v=G-CjTu1py38',
  },
];

writeFileSync(
  join(root, 'prisma', 'seed-data', 'doc-films.json'),
  `${JSON.stringify(rows, null, 2)}\n`,
  'utf8',
);
console.log('Wrote', rows.length, 'rows');
