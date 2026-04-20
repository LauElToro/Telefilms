/**
 * Fusiona traducciones EN en prisma/seed-data/doc-films.json (por slug).
 * Ejecutar: node scripts/merge-doc-films-en.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const path = join(root, 'prisma', 'seed-data', 'doc-films.json');

/** @type {Record<string, { titleEn: string; subtitleEn: string; genresEn: string[]; descriptionEn: string }>} */
const en = {
  conclave: {
    titleEn: 'Conclave',
    subtitleEn: 'Original title: Conclave',
    genresEn: ['Thriller'],
    descriptionEn:
      'After the sudden death of the Supreme Pontiff, Cardinal Lawrence (Ralph Fiennes) is tasked with leading one of the world’s most secret and ancient rituals: the election of a new Pope. As the Catholic Church’s most powerful leaders gather in the Vatican, Lawrence is drawn into a complex conspiracy while uncovering a secret that could shake the Church to its foundations.',
  },
  'todo-en-todas-partes': {
    titleEn: 'Everything Everywhere All at Once',
    subtitleEn: 'Spanish title: Todo en todas partes al mismo tiempo',
    genresEn: ['Action'],
    descriptionEn:
      'A Chinese immigrant is swept into a wild adventure in which only she can save the world by exploring other universes. Unfortunately, that leads her into an even bigger journey when she becomes lost in the infinite worlds of the multiverse.',
  },
  hablame: {
    titleEn: 'Talk to Me',
    subtitleEn: 'Spanish title: Háblame',
    genresEn: ['Horror'],
    descriptionEn:
      'Mia (Sophie Wilde) has spent years avoiding the trauma of her mother’s death. That changes when her friends learn how to conjure spirits using an embalmed hand, confronting her with a spirit claiming to be her dead mother. The door to the spirit world has opened; to survive, Mia and her friends must choose whom to trust—the dead or the living.',
  },
  'green-book': {
    titleEn: 'Green Book',
    subtitleEn: 'Spanish title: Green book: una amistad sin fronteras',
    genresEn: ['Drama'],
    descriptionEn:
      'In the 1960s, Tony Lip (Viggo Mortensen) works security at the Copacabana, one of New York’s hottest nightclubs. When he loses his job, he becomes driver for pianist Don Shirley (Mahershala Ali), who hires him for a tour through the American South—where Tony confronts the era’s racial prejudice.',
  },
  'lobo-wall-street': {
    titleEn: 'The Wolf of Wall Street',
    subtitleEn: 'Spanish title: El lobo de Wall Street',
    genresEn: ['Comedy'],
    descriptionEn:
      'The story of Jordan Belfort, a wealthy Wall Street executive who served 20 years after refusing to cooperate in a massive 1990s fraud case tied to Wall Street corruption, corporate banking, and mob infiltration.',
  },
  'juegos-del-hambre': {
    titleEn: 'The Hunger Games',
    subtitleEn: 'Spanish title: Los juegos del hambre',
    genresEn: ['Adventure'],
    descriptionEn:
      'In what was once North America, the Capitol of Panem forces its 12 districts to send a boy and a girl—Tributes—to compete in the nationally televised Hunger Games. Citizens must watch teenagers fight to the death. District 12’s Katniss Everdeen relies on her hunting skills and instincts to survive a dehumanizing arena.',
  },
  after: {
    titleEn: 'After',
    subtitleEn: 'Spanish title: After: aquí empieza todo',
    genresEn: ['Romance'],
    descriptionEn:
      'Based on Anna Todd’s global phenomenon inspired by fan fiction, After follows Tessa Young (Josephine Langford) in her first year of college. Her orderly life changes when she meets Hardin Scott (Hero Fiennes Tiffin), a mysterious young man with a dark past. Polar opposites at first, they are drawn together through innocence, awakening, and a love as strong as fate.',
  },
  'huerfana-origen': {
    titleEn: 'Orphan: First Kill',
    subtitleEn: 'Spanish title: La Huérfana: El origen',
    genresEn: ['Horror'],
    descriptionEn:
      'ORPHAN: FIRST KILL follows Leena Klammer (Isabelle Fuhrman), who orchestrates a daring escape from a Russian psychiatric hospital and travels to the United States. There she assumes the identity of “Esther,” the missing daughter of a wealthy family—only to clash with a mother (Julia Stiles) who will do anything to protect her own.',
  },
  'one-piece-red': {
    titleEn: 'One Piece Film: Red',
    subtitleEn: 'Original title: One Piece Film: Red',
    genresEn: ['Animation'],
    descriptionEn:
      'Uta, the world’s most beloved singer—whose voice is called “otherworldly”—usually hides her identity on stage. Now she will reveal herself in a live concert. With the Navy watching, the venue fills with fans, pirates, and the Straw Hats led by Luffy. The story begins with the stunning revelation that she is the daughter of the enigmatic Shanks. Directed by Goro Taniguchi (Code Geass), RED is the 15th One Piece film.',
  },
  'codigo-enigma': {
    titleEn: 'The Imitation Game',
    subtitleEn: 'Spanish title: El código enigma',
    genresEn: ['Biography'],
    descriptionEn:
      'In the winter of 1952, British authorities entered the home of mathematician, cryptanalyst, and war hero Alan Turing (Benedict Cumberbatch) to investigate a reported burglary—and instead arrested Turing for “gross indecency,” leading to a devastating conviction. They had no idea they were indicting a pioneer of modern computing. Leading a team of scholars, linguists, chess champions, and intelligence officers, he helped crack Germany’s “unbreakable” Enigma codes in World War II—a tense portrait of a complicated genius who helped shorten the war and save countless lives.',
  },
  hereditary: {
    titleEn: 'Hereditary',
    subtitleEn: 'Spanish title: El legado del diablo',
    genresEn: ['Horror'],
    descriptionEn:
      'When Ellen, the Graham family matriarch, dies, her daughter’s family (Toni Collette) begins to unravel cryptic, increasingly terrifying secrets about their ancestry—the more they learn, the harder it is to escape the sinister fate they seem to have inherited.',
  },
  greenland: {
    titleEn: 'Greenland',
    subtitleEn: 'Spanish title: El día del fin del mundo',
    genresEn: ['Action'],
    descriptionEn:
      'When humanity learns history’s largest asteroid is on course to wipe out life on Earth, governments hold a lottery to select survivors for secret shelters—unleashing social chaos and fracturing families. Many must embark on a dangerous journey through nature’s deadliest forces while trying to stay together and survive.',
  },
  'marty-supreme': {
    titleEn: 'Marty Supreme',
    subtitleEn: 'Spanish title: Marty Supremo',
    genresEn: ['Drama'],
    descriptionEn:
      'Set in the vibrant world of 1950s table tennis, Marty Supreme follows dreamer Marty Mauser (Timothée Chalamet), determined to earn respect in a sport nobody takes seriously. Inspired by a legendary ping-pong player, the film charts Marty’s descent into obsession, gambling, and redemption as he risks everything to turn an improbable passion into greatness.',
  },
  'the-drama': {
    titleEn: 'The Drama',
    subtitleEn: 'Spanish title: El Drama',
    genresEn: ['Drama'],
    descriptionEn:
      'Deeply in love and counting down to their wedding day, a couple sees their happiness tested when long-buried secrets they never imagined come to light.',
  },
  paddington: {
    titleEn: 'Paddington',
    subtitleEn: 'Original title: Paddington',
    genresEn: ['Comedy'],
    descriptionEn:
      'A young Peruvian bear who loves all things British travels to London in search of a home. Lost and alone at Paddington Station, he discovers city life is not what he expected—until he meets the kind Brown family. But trouble returns when a stranger who taxidermies animals takes an interest in the unusual little bear.',
  },
  'terrifier-3': {
    titleEn: 'Terrifier 3',
    subtitleEn: 'Spanish title: Terrifier 3: Payaso Siniestro',
    genresEn: ['Horror'],
    descriptionEn:
      'Horror fans are in for a terrifying ride as Art the Clown unleashes fresh mayhem, pushing tension and gore to new heights against unsuspecting residents of Miles County on a quiet Christmas Eve.',
  },
  'anatomia-caida': {
    titleEn: 'Anatomy of a Fall',
    subtitleEn: 'Spanish title: Anatomía De Una Caída',
    genresEn: ['Thriller'],
    descriptionEn:
      'Sandra is a German writer living with her French husband Samuel and their 11-year-old son Daniel in a remote Alpine village. Their quiet life collapses when Samuel is found dead in the snow outside their chalet. The investigation makes Sandra the prime suspect, and the trial becomes not only a probe into Samuel’s death but a disturbing psychological journey into the couple’s troubled relationship.',
  },
  'odiosos-ocho': {
    titleEn: 'The Hateful Eight',
    subtitleEn: 'Spanish title: Los 8 más odiados',
    genresEn: ['Western'],
    descriptionEn:
      'Several years after the Civil War, a stagecoach crosses the Wyoming winter. Bounty hunter John Ruth and his fugitive Daisy Domergue head for Red Rock, where Ruth—“The Hangman”—will bring Domergue to justice. Along the way they meet Major Marquis Warren and Chris Mannix. Lost in a blizzard, they seek shelter at Minnie’s haberdashery, only to find four strangers instead of the owner. When the storm traps everyone inside, the eight travelers may never make it to Red Rock.',
  },
  moonlight: {
    titleEn: 'Moonlight',
    subtitleEn: 'Spanish title: Luz de luna',
    genresEn: ['Drama'],
    descriptionEn:
      'A timeless story of human connection and self-discovery. Moonlight follows a young Black man from childhood to adulthood as he struggles to find his place in the world while growing up in a tough Miami neighborhood.',
  },
  coda: {
    titleEn: 'CODA',
    subtitleEn: 'Spanish title: CODA: Señales del Corazón',
    genresEn: ['Drama'],
    descriptionEn:
      'Ruby (Emilia Jones) is the only hearing child in a Deaf family; she splits her time between helping them communicate with the outside world and pursuing her dream of singing with the help of passionate teacher Bernardo Villalobos (Eugenio Derbez), whose unconventional methods bring out the best in his students.',
  },
  'triangulo-tristeza': {
    titleEn: 'Triangle of Sadness',
    subtitleEn: 'Spanish title: El triángulo de la tristeza',
    genresEn: ['Comedy'],
    descriptionEn:
      'After fashion week, models and influencers Carl and Yaya are invited on a luxury cruise. While the crew caters to every whim, the captain refuses to leave his cabin even as the gala dinner approaches. Events take a sharp turn when a storm upends the passengers’ comfort—and the balance of power on board.',
  },
};

const rows = JSON.parse(readFileSync(path, 'utf8'));
for (const row of rows) {
  const patch = en[row.slug];
  if (!patch) {
    console.warn('Missing EN for slug', row.slug);
    continue;
  }
  Object.assign(row, patch);
}
writeFileSync(path, `${JSON.stringify(rows, null, 2)}\n`, 'utf8');
console.log('Updated', rows.length, 'films with EN fields');
