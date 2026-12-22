/**
 * Carga el catálogo extraído de PELICULAS_-_SITIO_WEB_TLFS.docx (ver prisma/seed-data/doc-films.json).
 * Imágenes: placeholders picsum (misma convención que los mocks antiguos).
 *
 * PRISMA_SEED_MODE=reset    → borra todas las películas y vuelve a insertar.
 * PRISMA_SEED_MODE=sync-doc → actualiza textos y metadatos desde doc-films.json (no toca portada ni backdrop).
 * (por defecto)             → si ya hay películas publicadas, no hace nada.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

const __dirname = dirname(fileURLToPath(import.meta.url));
const prisma = new PrismaClient();

const SEED_TAG = 'doc:PELICULAS_-_SITIO_WEB_TLFS';

function picsum(slug, w, h) {
  return `https://picsum.photos/seed/tlfs-${slug}/${w}/${h}`;
}

/** Id de vídeo YouTube para cruzar filas doc ↔ BD. */
function youtubeId(url) {
  if (!url || typeof url !== 'string') return null;
  const u = url.trim();
  try {
    const parsed = new URL(u);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      return id ? id.split('?')[0] : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v) return v;
      const m = parsed.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/);
      if (m?.[1]) return m[1];
    }
  } catch {
    return null;
  }
  return null;
}

const TERMS_ES = `Objeto y Aceptación de los Términos y Condiciones de Uso
Estos Términos y Condiciones de Uso (en adelante, los “Términos”) tienen por objeto regular el uso que realicen las personas que ingresen al sitio web operado por Diamond Films (en adelante, el “Sitio Web”) y/o a los sitios vinculados a éste.
El solo acceso, navegación o utilización del Sitio Web por parte de cualquier persona (en adelante, el “Usuario”) implica la aceptación plena y sin reservas de los presentes Términos. En caso de no estar de acuerdo, el Usuario deberá abstenerse de utilizar el Sitio Web y abandonarlo de inmediato.

Objeto del Sitio Web
El Sitio Web está orientado a difundir información relacionada con las películas distribuidas o a ser distribuidas por Diamond Films en distintos territorios, ya sea por sí o por terceros; incluyendo, pero no limitándose a:
- trailers, clips y materiales audiovisuales promocionales,
- campañas publicitarias digitales,
- estrenos, premieres y eventos,
- contenidos vinculados a redes sociales y plataformas de terceros,
- noticias de la industria cinematográfica.
El acceso al Sitio Web es gratuito. Diamond Films podrá habilitar áreas de acceso restringido para clientes, socios comerciales o terceros autorizados.

Uso del Sitio Web
El uso del Sitio Web es exclusiva responsabilidad del Usuario, quien se obliga a utilizarlo conforme a:
- la normativa vigente en la República Oriental del Uruguay,
- la legislación aplicable en la jurisdicción desde la cual accede,
- las buenas costumbres, el orden público y los derechos de terceros.
El Usuario se compromete a utilizar los contenidos únicamente con fines lícitos, personales y no comerciales, quedando prohibido:
- publicar o difundir contenido ilícito, difamatorio, obsceno o que vulnere derechos de terceros;
- utilizar contenidos protegidos sin autorización;
- realizar explotación comercial del Sitio Web o sus contenidos;
- interferir en el funcionamiento del Sitio Web o afectar su seguridad.
Asimismo, no se podrán establecer hipervínculos hacia o desde el Sitio Web ni utilizar sus contenidos en otros sitios sin autorización previa y por escrito de Diamond Films.

Límite de Responsabilidad
Diamond Films no garantiza, en forma expresa ni implícita, la veracidad, integridad, disponibilidad continua o adecuación a un fin particular de los contenidos del Sitio Web.
En ningún caso Diamond Films ni sus directores, empleados o colaboradores serán responsables por daños directos o indirectos derivados de:
- el uso o imposibilidad de uso del Sitio Web;
- interrupciones, errores o fallas técnicas;
- virus u otros elementos que puedan afectar sistemas informáticos;
- contenidos generados por terceros o usuarios;
- eventos vinculados a campañas digitales, promociones o acciones publicitarias.

Contenidos audiovisuales y plataformas de terceros
El Sitio Web podrá incluir reproductores embebidos, enlaces o integraciones con plataformas de terceros (tales como redes sociales o servicios de video). Dichos contenidos pueden estar sujetos a términos y condiciones propios de esas plataformas, ajenos al control de Diamond Films, por lo que ésta no será responsable por su disponibilidad, funcionamiento o contenido.

Links a sitios de terceros
Los sitios de terceros accesibles desde el Sitio Web no son controlados por Diamond Films, por lo que ésta no será responsable de su contenido, productos, servicios ni prácticas.
Diamond Films no será responsable por acuerdos o relaciones que los Usuarios establezcan con dichos terceros.

Información enviada por los usuarios. Protección de datos personales
El tratamiento de datos personales se realizará conforme a la Ley N° 18.331 de Protección de Datos Personales de la República Oriental del Uruguay y normas complementarias.
Diamond Films adoptará medidas de seguridad técnicas y organizativas razonables para proteger los datos personales contra acceso no autorizado, pérdida o alteración.
Los datos podrán ser utilizados para:
- gestión de la relación con el Usuario,
- envío de información sobre películas, estrenos y contenidos,
- acciones promocionales y de marketing, cuando corresponda.
El Usuario presta su consentimiento informado para el tratamiento de sus datos conforme a lo anterior.
Diamond Films podrá monitorear contenidos generados por usuarios, sin obligación de hacerlo, y eliminar aquellos que resulten contrarios a estos Términos.

Derechos de los titulares de datos
El Usuario podrá ejercer sus derechos de acceso, rectificación, actualización, inclusión o supresión de datos personales conforme a la normativa uruguaya, mediante los canales de contacto del Sitio Web.
La Unidad Reguladora y de Control de Datos Personales (URCDP) es el órgano de control competente en la materia.

Cookies
El Sitio Web podrá utilizar cookies y tecnologías similares con fines técnicos, analíticos y de mejora de la experiencia del Usuario.
El Usuario podrá configurar su navegador para rechazarlas, lo que podría afectar el funcionamiento del Sitio Web.

Propiedad intelectual e industrial
Todos los contenidos del Sitio Web, incluyendo materiales audiovisuales, trailers, imágenes, diseños, marcas y software, son propiedad de Diamond Films o de terceros licenciantes, y se encuentran protegidos por la normativa aplicable.
Queda prohibida su reproducción, distribución, comunicación pública, transformación o cualquier otra forma de explotación sin autorización previa y por escrito.

Servicios de terceros. Errores y disponibilidad
Diamond Films no garantiza la disponibilidad continua del Sitio Web ni la ausencia de errores.
No será responsable por servicios prestados por terceros ni por interrupciones derivadas de causas ajenas a su control.

Garantía de indemnidad
El Usuario se obliga a indemnizar y mantener indemne a Diamond Films, sus afiliadas, directivos y empleados frente a cualquier reclamo derivado de:
- el uso indebido del Sitio Web,
- el incumplimiento de estos Términos,
- la violación de derechos de terceros o normativa aplicable.

Modificación
Diamond Films podrá modificar en cualquier momento los presentes Términos, así como el contenido y funcionalidades del Sitio Web, sin previo aviso. Las modificaciones entrarán en vigencia desde su publicación.

Ley aplicable y jurisdicción
El Sitio Web es operado desde la República Oriental del Uruguay.
Estos Términos se rigen por las leyes uruguayas. Toda controversia será sometida a la jurisdicción de los tribunales competentes de la ciudad de Montevideo, Uruguay, salvo disposición legal en contrario.
`;

const TERMS_EN = `Purpose and Acceptance of the Terms and Conditions of Use
These Terms and Conditions of Use (the “Terms”) govern the use by any person who accesses the website operated by Diamond Films (the “Website”) and/or any websites linked to it.
By accessing, browsing, or using the Website, any person (the “User”) fully and unreservedly accepts these Terms. If the User does not agree, the User must refrain from using the Website and leave it immediately.

Purpose of the Website
The Website is intended to provide information related to films distributed or to be distributed by Diamond Films in different territories, either directly or through third parties, including but not limited to:
- trailers, clips, and promotional audiovisual materials,
- digital advertising campaigns,
- releases, premieres, and events,
- content linked to social networks and third‑party platforms,
- film industry news.
Access to the Website is free of charge. Diamond Films may enable restricted‑access areas for clients, business partners, or authorized third parties.

Use of the Website
The User is solely responsible for the use of the Website and undertakes to use it in accordance with:
- the laws in force in the Oriental Republic of Uruguay,
- the laws applicable in the jurisdiction from which the User accesses the Website,
- good customs, public order, and third‑party rights.
The User agrees to use the content only for lawful, personal, and non‑commercial purposes. The following is prohibited:
- publishing or disseminating unlawful, defamatory, obscene content, or content that infringes third‑party rights;
- using protected content without authorization;
- any commercial exploitation of the Website or its content;
- interfering with the operation of the Website or compromising its security.
Likewise, no hyperlinks may be created to or from the Website, nor may its content be used on other websites, without Diamond Films’s prior written authorization.

Limitation of Liability
Diamond Films does not warrant, expressly or implicitly, the truthfulness, integrity, continuous availability, or fitness for a particular purpose of the content on the Website.
In no event shall Diamond Films, its directors, employees, or collaborators be liable for direct or indirect damages arising from:
- the use of, or inability to use, the Website;
- interruptions, errors, or technical failures;
- viruses or other elements that may affect computer systems;
- content generated by third parties or users;
- events related to digital campaigns, promotions, or advertising actions.

Audiovisual Content and Third‑Party Platforms
The Website may include embedded players, links, or integrations with third‑party platforms (such as social networks or video services). Such content may be subject to the terms and conditions of those platforms, beyond Diamond Films’s control; therefore, Diamond Films is not responsible for their availability, operation, or content.

Links to Third‑Party Websites
Third‑party websites accessible from the Website are not controlled by Diamond Films. Diamond Films is not responsible for their content, products, services, or practices.
Diamond Films shall not be responsible for agreements or relationships Users establish with such third parties.

Information Submitted by Users. Personal Data Protection
Personal data will be processed in accordance with Uruguayan Personal Data Protection Law No. 18,331 and related regulations.
Diamond Films will adopt reasonable technical and organizational security measures to protect personal data against unauthorized access, loss, or alteration.
Data may be used for:
- managing the relationship with the User,
- sending information about films, releases, and content,
- promotional and marketing actions, where applicable.
The User provides informed consent for the processing of data as described above.
Diamond Films may monitor user‑generated content, without being obliged to do so, and may remove content that is contrary to these Terms.

Data Subject Rights
The User may exercise rights of access, rectification, updating, inclusion, or deletion of personal data in accordance with Uruguayan regulations through the Website’s contact channels.
The Personal Data Regulatory and Control Unit (URCDP) is the competent authority in this matter.

Cookies
The Website may use cookies and similar technologies for technical, analytics, and user‑experience improvement purposes.
The User may configure the browser to reject them, which may affect the Website’s operation.

Intellectual and Industrial Property
All content on the Website, including audiovisual materials, trailers, images, designs, trademarks, and software, is the property of Diamond Films or third‑party licensors and is protected by applicable regulations.
Reproduction, distribution, public communication, transformation, or any other form of exploitation is prohibited without prior written authorization.

Third‑Party Services. Errors and Availability
Diamond Films does not guarantee continuous availability of the Website nor the absence of errors.
It is not responsible for services provided by third parties nor interruptions caused by factors beyond its control.

Hold Harmless / Indemnity
The User agrees to indemnify and hold harmless Diamond Films, its affiliates, directors, and employees from any claim arising from:
- improper use of the Website,
- breach of these Terms,
- violation of third‑party rights or applicable law.

Amendments
Diamond Films may modify these Terms, as well as the Website’s content and features, at any time without prior notice. Modifications will become effective upon publication.

Governing Law and Jurisdiction
The Website is operated from the Oriental Republic of Uruguay.
These Terms are governed by Uruguayan law. Any dispute shall be submitted to the competent courts of Montevideo, Uruguay, unless otherwise provided by law.
`;

const PRIVACY_ES = `Política de Confidencialidad

Información recopilada por Diamond Films
La presente es la política de confidencialidad (la “Política”) de Diamond Films y/o sus afiliadas y/o vinculadas (en forma individual o colectiva, “Diamond Films”). La presente Política fue elaborada a los fines de garantizar la confidencialidad, privacidad y protección de los datos personales de los visitantes y usuarios de este sitio web (en adelante, el “Sitio Web”), protegiendo dicha información de pérdidas, uso indebido, acceso no autorizado o alteración, conforme a la Ley N° 18.331 de Protección de Datos Personales de la República Oriental del Uruguay y normativa complementaria.
La Política se aplica únicamente a la información personal recopilada a través del Sitio Web y no a aquella obtenida por otros medios.

Diamond Films recopila cierta información anónima relativa al uso del Sitio Web, que no identifica personalmente a los usuarios, ni por sí misma ni en combinación con otros datos. Esta información se utiliza para mejorar el desempeño del Sitio Web y comprender qué contenidos o funcionalidades resultan de mayor interés. Dicha información puede incluir, entre otros datos, el tipo de navegador utilizado, dirección IP, páginas visitadas y duración de la visita.
Asimismo, el Sitio Web podrá solicitar el registro o suscripción del usuario, requiriendo ciertos datos personales identificables, tales como nombre, dirección, teléfono y correo electrónico. También se podrá recopilar información cuando el usuario envíe mensajes o consultas a través de la sección “Contacto”, o se suscriba a comunicaciones, newsletters o materiales promocionales.
Al proporcionar sus datos, el usuario declara conocer y aceptar los términos de la presente Política.
Si el usuario realiza consultas a través de la sección “Contacto”, los datos personales serán accesibles únicamente por aquellos empleados o colaboradores de Diamond Films que deban utilizarlos para responder dichas consultas.

Cookies
Las cookies son pequeños archivos de información que se almacenan en el dispositivo del usuario.
Diamond Films utiliza cookies y tecnologías similares con fines técnicos, analíticos y de mejora del rendimiento del Sitio Web, incluyendo la optimización de contenidos audiovisuales (como trailers o reproductores embebidos).
El usuario podrá configurar su navegador para deshabilitar cookies; sin embargo, ello podría afectar el correcto funcionamiento de ciertas funcionalidades del Sitio Web.

Uso y divulgación de la información
El usuario conoce y acepta que la información obtenida a través del Sitio Web podrá ser utilizada por Diamond Films para los siguientes fines:
a) informar sobre contenidos, películas, lanzamientos, noticias y promociones;
b) actualizar la información de contacto;
c) optimizar la experiencia de navegación y el uso del Sitio Web;
d) elaborar estadísticas generales sin identificación personal;
e) responder consultas y solicitudes;
f) cumplir con obligaciones legales o requerimientos judiciales o administrativos.
Diamond Films podrá compartir información con sus afiliadas y/o vinculadas, incluso ubicadas fuera del Uruguay, en cuyo caso se adoptarán las garantías adecuadas conforme a la normativa aplicable.
Asimismo, Diamond Films podrá utilizar información individual en el marco de investigaciones de ilícitos civiles o penales, especialmente en casos de sospecha de fraude, accesos no autorizados o ataques informáticos.
Diamond Films no vende información personal identificable a terceros. No obstante, podrá utilizar datos agregados y no identificables para fines estadísticos o de mejora del Sitio Web.
En caso de que el usuario envíe contenidos, comentarios u opiniones para publicación, Diamond Films podrá publicar información como nombre de usuario u otros datos asociados, siempre conforme a la finalidad del envío.
Diamond Films podrá divulgar información personal cuando sea requerido por ley, orden judicial o autoridad competente, o en el marco de procesos de reorganización empresarial (tales como fusiones, adquisiciones o transferencia de activos), conforme a la normativa aplicable.
Fuera de los supuestos aquí previstos, la información personal no será vendida, cedida ni transferida a terceros.

Otros sitios de Internet
El Sitio Web puede contener enlaces a sitios de terceros. Diamond Films no es responsable por las políticas de privacidad ni por las prácticas de dichos sitios.
Estos terceros pueden utilizar cookies u otras tecnologías y recopilar información del usuario. Se recomienda leer las políticas de privacidad de dichos sitios antes de proporcionar información personal.

Seguridad
La información proporcionada por los usuarios será almacenada conforme a estándares razonables de seguridad y confidencialidad.
Diamond Films adoptará medidas técnicas y organizativas adecuadas para proteger los datos personales contra pérdida, acceso no autorizado o uso indebido. No obstante, el usuario reconoce que ningún sistema es completamente seguro.
El acceso a los datos personales estará restringido al personal autorizado que necesite dicha información para el cumplimiento de sus funciones.
En caso de compartir información con afiliadas o terceros de confianza, Diamond Films adoptará medidas razonables para asegurar que dichos terceros cumplan con estándares adecuados de protección de datos.

Menores de edad
Diamond Films no garantiza que los contenidos del Sitio Web sean aptos para menores de edad.
Se recomienda que los menores utilicen el Sitio Web bajo la supervisión de sus padres o responsables legales, quienes podrán solicitar en cualquier momento la eliminación de datos personales del menor.
Los padres o responsables serán responsables por el uso del Sitio Web por parte de menores a su cargo.

Derechos de los titulares de datos
El usuario podrá ejercer sus derechos de acceso, rectificación, actualización, inclusión o supresión de sus datos personales, conforme a la Ley N° 18.331, mediante los canales de contacto disponibles en el Sitio Web.
La Unidad Reguladora y de Control de Datos Personales (URCDP) es el órgano de control competente en la materia.

Correcciones y actualizaciones
El usuario podrá solicitar la modificación, actualización o eliminación de sus datos personales, así como cancelar su suscripción a comunicaciones, mediante la sección de Contacto del Sitio Web.

Modificaciones de la Política de Confidencialidad
Diamond Films se reserva el derecho de modificar la presente Política en cualquier momento, sin previo aviso. Las modificaciones serán publicadas en el Sitio Web y entrarán en vigencia desde su publicación.
Se recomienda al usuario revisar periódicamente esta Política para mantenerse informado sobre posibles cambios.
`;

const PRIVACY_EN = `Privacy Policy

Information Collected by Diamond Films
This is the privacy policy (the “Policy”) of Diamond Films and/or its affiliates and/or related entities (individually or collectively, “Diamond Films”). This Policy has been prepared to ensure the confidentiality, privacy, and protection of the personal data of visitors and users of this website (the “Website”), protecting such information against loss, misuse, unauthorized access, or alteration, in accordance with Uruguayan Personal Data Protection Law No. 18,331 and related regulations.
This Policy applies only to personal information collected through the Website and not to information obtained by other means.

Diamond Films collects certain anonymous information related to the use of the Website, which does not personally identify users, either by itself or in combination with other data. This information is used to improve the Website’s performance and understand which content or features are of greater interest. This information may include, among other data, the type of browser used, IP address, pages visited, and visit duration.
The Website may also request user registration or subscription, requiring certain identifiable personal data such as name, address, telephone number, and email address. Information may also be collected when the user sends messages or inquiries through the “Contact” section, or subscribes to communications, newsletters, or promotional materials.
By providing their data, the user declares that they are aware of and accept the terms of this Policy.
If the user submits inquiries through the “Contact” section, personal data will be accessible only to those Diamond Films employees or collaborators who need to use it to respond.

Cookies
Cookies are small information files stored on the user’s device.
Diamond Films uses cookies and similar technologies for technical and analytics purposes and to improve the Website’s performance, including optimizing audiovisual content (such as trailers or embedded players).
The user may configure their browser to disable cookies; however, doing so may affect the proper functioning of certain Website features.

Use and Disclosure of Information
The user acknowledges and accepts that the information obtained through the Website may be used by Diamond Films for the following purposes:
a) to provide information about content, films, releases, news, and promotions;
b) to update contact information;
c) to optimize browsing experience and Website use;
d) to produce general statistics without personal identification;
e) to respond to inquiries and requests;
f) to comply with legal obligations or judicial/administrative requirements.
Diamond Films may share information with its affiliates and/or related entities, including those located outside Uruguay, in which case appropriate safeguards will be adopted in accordance with applicable regulations.
Diamond Films may also use individual information in investigations of civil or criminal offenses, especially in cases of suspected fraud, unauthorized access, or cyberattacks.
Diamond Films does not sell personally identifiable information to third parties. However, it may use aggregated, non‑identifiable data for statistical purposes or to improve the Website.
If the user submits content, comments, or opinions for publication, Diamond Films may publish information such as a username or other associated data, always consistent with the purpose of the submission.
Diamond Films may disclose personal information when required by law, court order, or competent authority, or in connection with corporate reorganization processes (such as mergers, acquisitions, or asset transfers), in accordance with applicable regulations.
Except for the cases described herein, personal information will not be sold, assigned, or transferred to third parties.

Other Internet Sites
The Website may contain links to third‑party sites. Diamond Films is not responsible for the privacy policies or practices of such sites.
These third parties may use cookies or other technologies and collect user information. Users are advised to read such sites’ privacy policies before providing personal information.

Security
User‑provided information will be stored in accordance with reasonable security and confidentiality standards.
Diamond Films will adopt appropriate technical and organizational measures to protect personal data against loss, unauthorized access, or misuse. However, the user acknowledges that no system is completely secure.
Access to personal data will be restricted to authorized personnel who need such information to perform their duties.
If information is shared with affiliates or trusted third parties, Diamond Films will take reasonable measures to ensure that such third parties comply with adequate data protection standards.

Minors
Diamond Films does not guarantee that the Website’s content is suitable for minors.
Minors are recommended to use the Website under the supervision of their parents or legal guardians, who may request deletion of the minor’s personal data at any time.
Parents or guardians are responsible for the minor’s use of the Website.

Data Subject Rights
The user may exercise their rights of access, rectification, updating, inclusion, or deletion of their personal data in accordance with Law No. 18,331 through the contact channels available on the Website.
The Personal Data Regulatory and Control Unit (URCDP) is the competent authority on this matter.

Corrections and Updates
The user may request modification, updating, or deletion of their personal data, as well as unsubscribe from communications, through the Website’s Contact section.

Changes to the Privacy Policy
Diamond Films reserves the right to modify this Policy at any time without prior notice. Modifications will be published on the Website and will become effective upon publication.
Users are advised to review this Policy periodically to stay informed about possible changes.
`;

async function main() {
  await prisma.siteSettings.upsert({
    where: { id: 1 },
    create: { id: 1, country: '_LATAM' },
    update: { country: '_LATAM' },
  });
  await prisma.film.updateMany({ data: { region: 'LATAM' } });
  await prisma.pressArticle.updateMany({ data: { region: 'LATAM' } });
  await prisma.homeBanner.updateMany({ data: { region: 'LATAM' } });

  const adminUser = process.env.ADMIN_USERNAME?.trim() || 'admin';
  const adminPass = process.env.ADMIN_PASSWORD?.trim() || 'cambia-esto';
  const existingAdmin = await prisma.adminUser.findUnique({ where: { username: adminUser } });
  if (!existingAdmin) {
    const { randomBytes, scrypt } = await import('node:crypto');
    const { promisify } = await import('node:util');
    const scryptAsync = promisify(scrypt);
    const salt = randomBytes(16).toString('hex');
    const derived = await scryptAsync(adminPass, salt, 64);
    const passwordHash = `${salt}:${Buffer.from(derived).toString('hex')}`;
    await prisma.adminUser.create({
      data: {
        username: adminUser,
        passwordHash,
        scope: 'SUPERADMIN',
        modulesJson: JSON.stringify(['films', 'press', 'home', 'site', 'newsletter', 'users']),
        fieldPermissionsJson: JSON.stringify([
          'title',
          'subtitle',
          'image',
          'backdrop',
          'description',
          'cast',
          'director',
          'duration',
          'genres',
          'trailer',
          'gallery',
          'visibility',
        ]),
      },
    });
    console.log('[seed] Superadmin creado:', adminUser);
  }

  const avisoLegalEs = readFileSync(join(__dirname, '../src/content/legal/aviso-legal.html'), 'utf8');
  const privacyLegalEs = readFileSync(join(__dirname, '../src/content/legal/privacidad.html'), 'utf8');
  const avisoLegalLatam = readFileSync(join(__dirname, '../src/content/legal/aviso-legal-latam.html'), 'utf8');
  const privacyLegalLatam = readFileSync(join(__dirname, '../src/content/legal/privacidad-latam.html'), 'utf8');
  const aboutEs =
    'Diamond Films España es una distribuidora independiente de cine, con sede en Madrid. Lleva a las salas españolas películas de calidad para todos los públicos.\n\nEn estos años ha estrenado títulos como La Asistenta, la saga After, John Wick 4, Lion, Háblame y Moonlight. La Asistenta se convirtió en la película más taquillera de la historia de la distribuidora en España.\n\nEl equipo trabaja con productoras y estudios para acercar estrenos, campañas y materiales al circuito de cines de España, con fechas y comunicación adaptadas al territorio.\n\nEste recorrido posiciona a Diamond Films España como un socio estratégico para la distribución de contenidos de alto valor comercial.';

  async function ensureSettingsRow(country, data) {
    const existing = await prisma.siteSettings.findUnique({ where: { country } });
    if (existing) return existing;
    const max = await prisma.siteSettings.aggregate({ _max: { id: true } });
    return prisma.siteSettings.create({
      data: { id: (max._max.id ?? 0) + 1, country, ...data },
    });
  }

  await ensureSettingsRow('_LATAM', {
    contactEmail: 'info@diamondfilms.com',
    termsOfUseText: avisoLegalLatam,
    privacyPolicyText: privacyLegalLatam,
  });
  await ensureSettingsRow('_EU', {
    contactEmail: 'info@diamondfilms.es',
    aboutBody: aboutEs,
    termsOfUseText: avisoLegalEs,
    privacyPolicyText: privacyLegalEs,
  });

  const siteRows = await prisma.siteSettings.findMany();
  for (const currentSite of siteRows) {
    const patch = {};
    const isEu = currentSite.country === '_EU' || currentSite.country === 'ES';
    const terms = currentSite.termsOfUseText ?? '';
    const privacy = currentSite.privacyPolicyText ?? '';
    if (isEu) {
      if (!terms.includes('DIAMOND FILMS ESPAÑA DISTRIBUCIÓN') || terms.includes('diamondfils')) {
        patch.termsOfUseText = avisoLegalEs;
      }
      if (!privacy.includes('DIAMOND FILMS ESPAÑA DISTRIBUCIÓN') || privacy.includes('diamondfils')) {
        patch.privacyPolicyText = privacyLegalEs;
      }
      if (!currentSite.aboutBody?.trim()) patch.aboutBody = aboutEs;
      if (!currentSite.contactEmail?.trim() || currentSite.contactEmail === 'info@diamondfilms.com') {
        patch.contactEmail = 'info@diamondfilms.es';
      }
    } else if (currentSite.country === '_LATAM') {
      if (!terms.trim() || terms.includes('DIAMOND FILMS ESPAÑA DISTRIBUCIÓN') || terms.includes('diamondfils')) {
        patch.termsOfUseText = avisoLegalLatam;
      }
      if (!privacy.trim() || privacy.includes('DIAMOND FILMS ESPAÑA DISTRIBUCIÓN') || privacy.includes('diamondfils')) {
        patch.privacyPolicyText = privacyLegalLatam;
      }
    } else if (terms.includes('diamondfils') || privacy.includes('diamondfils')) {
      patch.termsOfUseText = terms.replaceAll('diamondfils', 'diamondfilms');
      patch.privacyPolicyText = privacy.replaceAll('diamondfils', 'diamondfilms');
    }
    if (/telefilms/i.test(currentSite.contactEmail ?? '')) {
      patch.contactEmail = isEu ? 'info@diamondfilms.es' : 'info@diamondfilms.com';
    }
    if (Object.keys(patch).length) {
      await prisma.siteSettings.update({ where: { id: currentSite.id }, data: patch });
      console.log('[seed] Textos legales actualizados para', currentSite.country);
    }
  }

  const mode = process.env.PRISMA_SEED_MODE ?? '';
  const raw = readFileSync(join(__dirname, 'seed-data', 'doc-films.json'), 'utf8');
  /** @type {Array<Record<string, unknown>>} */
  const items = JSON.parse(raw);

  if (mode === 'sync-doc') {
    const all = await prisma.film.findMany();
    let updated = 0;
    for (const row of items) {
      const trailerUrl = typeof row.trailerUrl === 'string' ? row.trailerUrl : null;
      const want = youtubeId(trailerUrl ?? '');
      let f = all.find((x) => {
        const got = youtubeId(x.videoUrl ?? '') || x.youtubeTrailerId || null;
        return want && got && want === got;
      });
      if (!f) f = all.find((x) => x.title.trim() === String(row.title ?? '').trim());
      if (!f) {
        console.warn('[seed] sync-doc: sin fila en BD para', row.title);
        continue;
      }
      const g = Array.isArray(row.genres) && row.genres.length ? row.genres : ['General'];
      const genresEn =
        Array.isArray(row.genresEn) && row.genresEn.length ? row.genresEn : g;
      await prisma.film.update({
        where: { id: f.id },
        data: {
          title: String(row.title),
          subtitle: row.subtitle ? String(row.subtitle) : null,
          year: Number(row.year),
          director: String(row.director),
          directorEn: row.directorEn != null ? String(row.directorEn) : null,
          duration: row.duration != null ? String(row.duration) : '—',
          durationEn: row.durationEn != null ? String(row.durationEn) : null,
          genresJson: JSON.stringify(g),
          genresJsonEn: JSON.stringify(genresEn),
          description: String(row.description ?? ''),
          descriptionEn: row.descriptionEn != null ? String(row.descriptionEn) : '',
          castText: row.cast != null ? String(row.cast) : '',
          castTextEn: row.castTextEn != null ? String(row.castTextEn) : '',
          titleEn: row.titleEn != null ? String(row.titleEn) : null,
          subtitleEn: row.subtitleEn != null ? String(row.subtitleEn) : null,
          videoUrl: trailerUrl,
          bannerOrder: row.bannerOrder != null ? Number(row.bannerOrder) : f.bannerOrder,
        },
      });
      updated += 1;
    }
    console.log(`[seed] sync-doc: ${updated} películas actualizadas (portada/backdrop sin cambios).`);
    return;
  }

  const existing = await prisma.film.count({ where: { published: true } });

  if (existing > 0 && mode !== 'reset') {
    console.log(
      `[seed] Hay ${existing} película(s) en la BD; omito seed (PRISMA_SEED_MODE=reset o sync-doc).`,
    );
    return;
  }

  if (mode === 'reset') {
    await prisma.film.deleteMany({});
    console.log('[seed] Tabla Film vaciada (reset).');
  }

  for (const row of items) {
    const trailerUrl = typeof row.trailerUrl === 'string' ? row.trailerUrl : null;
    const g = Array.isArray(row.genres) && row.genres.length ? row.genres : ['General'];
    const genresEn =
      Array.isArray(row.genresEn) && row.genresEn.length ? row.genresEn : g;
    await prisma.film.create({
      data: {
        title: String(row.title),
        subtitle: row.subtitle ? String(row.subtitle) : null,
        year: Number(row.year),
        director: String(row.director),
        directorEn: row.directorEn != null ? String(row.directorEn) : null,
        thumbnailUrl: picsum(String(row.slug), 600, 900),
        backdropUrl: picsum(`${String(row.slug)}-bg`, 1920, 1080),
        rating: '—',
        duration: row.duration != null ? String(row.duration) : '—',
        durationEn: row.durationEn != null ? String(row.durationEn) : null,
        genresJson: JSON.stringify(g),
        genresJsonEn: JSON.stringify(genresEn),
        description: String(row.description ?? ''),
        descriptionEn: row.descriptionEn != null ? String(row.descriptionEn) : '',
        castText: row.cast != null ? String(row.cast) : '',
        castTextEn: row.castTextEn != null ? String(row.castTextEn) : '',
        titleEn: row.titleEn != null ? String(row.titleEn) : null,
        subtitleEn: row.subtitleEn != null ? String(row.subtitleEn) : null,
        youtubeTrailerId: row.youtubeTrailerId != null ? String(row.youtubeTrailerId) : null,
        videoUrl: trailerUrl,
        avgRating: 4.5,
        published: true,
        bannerOrder: row.bannerOrder != null ? Number(row.bannerOrder) : null,
      },
    });
  }

  console.log(`[seed] ${items.length} películas insertadas (${SEED_TAG}). Editable desde el panel admin.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
