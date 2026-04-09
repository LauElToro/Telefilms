import { PAGE_SHELL } from '@/constants/layout';
import { FAQ_ITEMS } from '@/lib/faq-seo';

/** Contenido visible alineado con GEO/AEO: respuesta directa + FAQ que coincide con JSON-LD. */
export default function HomeSeoSections() {
  const items = FAQ_ITEMS;
  const updated = new Date().toLocaleDateString('es', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <>
      <section
        className={`${PAGE_SHELL} border-t border-white/10 pt-12 pb-4`}
        aria-labelledby="intro-telefilms"
      >
        <h2 id="intro-telefilms" className="sr-only">
          Qué es Telefilms
        </h2>
        <p className="text-base md:text-lg text-white/90 max-w-3xl leading-relaxed">
          <strong className="text-white font-semibold">Telefilms</strong> es una
          plataforma de{' '}
          <strong className="text-white font-semibold">
            streaming de cine
          </strong>{' '}
          con películas en tendencia, estrenos, colecciones curadas y texto
          editorial: aquí ves el catálogo, descubres contexto y organizas lo que
          quieres ver.
        </p>
        <p className="mt-3 text-xs text-white/50">
          Contenido actualizado: {updated}
        </p>
      </section>

      <section
        id="preguntas-frecuentes"
        className={`${PAGE_SHELL} py-16 md:py-20 border-t border-white/10`}
        aria-labelledby="faq-heading"
      >
        <h2
          id="faq-heading"
          className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2"
        >
          Preguntas frecuentes
        </h2>
        <p className="text-white/70 text-sm mb-10 max-w-2xl">
          Respuestas directas sobre el catálogo, las listas y las novedades de
          Telefilms.
        </p>
        <dl className="space-y-8 max-w-3xl">
          {items.map((item) => (
            <div key={item.question}>
              <dt className="text-lg font-semibold text-white mb-2">
                {item.question}
              </dt>
              <dd className="text-white/85 leading-relaxed text-base">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
