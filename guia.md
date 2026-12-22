# Guía de carga y cuidado del sitio

Esta guía reúne lo que el equipo necesita para cargar materiales, fechas y textos, y para revisar España. Los cambios de código (banners en imagen, galería solo con stills, título **¿Quiénes somos?** y reel editable) quedan activos cuando se publique esta versión.

Sitio público:

- Argentina: [https://diamond-films.netlify.app/AR](https://diamond-films.netlify.app/AR)
- España: [https://diamond-films.netlify.app/ES](https://diamond-films.netlify.app/ES)

## 1. Qué cambió en la web

**Home.** El carrusel muestra solo la imagen del banner o el fondo de la película, unos 8 segundos. El botón **Ver más** abre la ficha. El tráiler se ve en la ficha, con el botón de play.

**Galería.** En cada película se ven únicamente los stills cargados en **Imágenes y tráiler → Galería**. El póster queda en la ficha técnica. Si no hay stills, la sección Galería no aparece.

**Sobre nosotros.** El título público es **¿Quiénes somos?**. El texto y el reel se editan en el panel: **Sitio web → ¿Quiénes somos?**.

## 2. Tamaños y pesos ideales

El panel convierte las imágenes a WebP y, si superan 2560 px de ancho, las reduce. Conviene subirlas ya en el tamaño correcto. Hay pósters viejos de 45–55 MB (por ejemplo *Tigre de Papel* y *Quiero tu Sexo*) que frenan el catálogo.

| Material | Proporción | Tamaño ideal | Mínimo | Peso ideal | Dónde se usa |
|---|---|---|---|---|---|
| Póster | 2:3 vertical | **1000×1500 px** | 600×900 | 150–400 KB | Catálogo y ficha |
| Fondo / banner home | 16:9 horizontal | **1920×1080 px** | 1280×720 | 250–600 KB | Home y encabezado de ficha |
| Fondo ultra wide (opcional) | 21:9 | 2560×1080 px | 1920×823 | 300–700 KB | Pantallas muy anchas |
| Still de galería | 16:9 horizontal | **1920×1080 px** | 1280×720 | 200–500 KB | Galería de la ficha |
| Foto de actor | 1:1 | **600×600 px** | 300×300 | 40–120 KB | Reparto, recorte circular |
| Imagen de noticia | 16:9 | **1600×900 px** | 1200×675 | 200–500 KB | Home y listado de noticias |
| Foto de autor | vertical u horizontal | 800 px de lado | 400 px | 80–200 KB | Nota |
| Tráiler | YouTube o MP4/WebM | 1920×1080 | 1280×720 | YouTube, o MP4 hasta ~15 MB | Ficha |
| Reel institucional | 16:9 | 1920×1080 | 1280×720 | WebM/MP4, **8–15 MB** | Sobre nosotros |

## 3. Manual breve de cuidado

1. Subir siempre desde el panel, en **Subir**. El sistema optimiza JPG, PNG, WebP y TIFF de hasta 25 MB. Un archivo más pesado se guarda tal cual y puede quedar lento.
2. Respetar la proporción. La web recorta para llenar el recuadro: un póster vertical en un banner 16:9 pierde cabeza y pies; un still cuadrado en la galería pierde los lados.
3. Dejar aire en el centro. En el banner, el título y la sinopsis van abajo a la izquierda. El texto importante no va en los bordes ni en la franja inferior oscura.
4. Póster: arte completo, sin bandas negras, en 2:3.
5. Stills: fotogramas horizontales 16:9. El póster no va en la galería.
6. El fondo es una imagen ancha de la película. El póster no se usa como fondo.
7. Tráiler: enlace de YouTube. Si se sube archivo, MP4 o WebM liviano.
8. Banner propio de home: cargar la imagen. El vídeo de fondo es opcional; la portada muestra la imagen.
9. Después de guardar, abrir la ficha pública y revisar póster, fondo, galería y fecha.
10. Un archivo de más de 5 MB ya es pesado para la web. Si el original de imprenta pesa 40 MB, exportar una versión web.
11. Textos: revisar tildes, géneros y sinopsis antes de publicar.

## 4. Fecha de estreno por país

Se carga en el panel, ficha de la película, pestaña **Estreno y cines**, campo **Estreno en cines**.

- **Equipo regional LATAM:** la fecha de esa pestaña es la fecha general. Cada país puede reemplazarla.
- **Usuario de un país** (Argentina, México, Chile, Perú, Colombia, Bolivia, Uruguay, Paraguay, Ecuador): abre la misma película, misma pestaña, y carga **su** fecha. Si la deja vacía, se usa la regional.
- **España:** el equipo de Europa o un superadmin carga la fecha en esa misma pestaña, con la película en región España.

Los cines del país se cargan en **Cines**. En la ficha se pueden agregar links propios de esa película.

La fecha se ve debajo de Dirección, solo si está cargada.

## 5. Sobre nosotros: texto y reel

En el panel: **Sitio web → ¿Quiénes somos?**

1. Elegir **LATAM · predeterminado**, **Europa · predeterminado**, o un país.
2. En **Reel institucional**, subir un MP4 o WebM, o pegar un enlace de YouTube.
3. En **¿Quiénes somos?**, editar el texto de presentación.
4. Guardar cambios.

Si el reel queda vacío, el país usa el de su región. Si la región también está vacía, se muestra el reel actual del sitio.

España puede tener su propio texto y su propio reel eligiendo **Europa · predeterminado** o **España**.

## 6. Preview de España y cookies

Preview: [https://diamond-films.netlify.app/ES](https://diamond-films.netlify.app/ES)

**Cookies: sí, está implementado.** En España aparece el aviso con **Solo técnicas** y **Aceptar**, más enlaces a política de cookies y privacidad. En el pie está **CONFIGURAR COOKIES**. En LATAM ese aviso no se muestra.

Qué se ve bien:

- Home, catálogo, fichas, noticias y legales de España.
- Catálogo propio, distinto del de Argentina.
- En *Hokum* hay fecha de estreno y cines Cinesa, Yelmo y Kinépolis.

Qué conviene corregir en el contenido:

- Pósters que no cargan y quedan con el logo: *Sed de Sangre*, *Animal Friends*, *Spa Weekend*, *Entrega al Límite*. El de *Sed de Sangre* apunta a `diamondfilms.es` y esa URL da 404.
- Pósters enormes que tardan en aparecer: *Tigre de Papel* (~55 MB) y *Quiero tu Sexo* (~45 MB).
- Géneros duplicados o con error: `Thriler` / `Thriller`, `Aventura` / `Aventuras`, `Ciencia ficción` / `Ciencia-Ficción`, `Thriller. Drama`.
- **Sobre nosotros** en España muestra el mismo texto de LATAM. Se puede cargar un texto propio en **Sitio web**, eligiendo Europa o España.
- En el aviso legal figura `info@diamondfils.es` (falta la “m”).
- La política de cookies es la misma para todos los países y está redactada para Diamond Films España. En `/AR` también aparece ese texto.
