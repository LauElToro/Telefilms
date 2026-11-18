import { Link } from '@/i18n/navigation';

export default function MetaPrivacyNote() {
  return (
    <article className="legal-document">
      <h2>Conexión con Meta</h2>
      <p>
        El administrador de cada país puede conectar el negocio de Meta de ese país desde el panel de Diamond Films. Con esa
        autorización leemos el nombre del negocio, la cuenta publicitaria, el píxel, la página y el catálogo que esa persona
        administra, y publicamos o leemos las películas y noticias de ese país en su catálogo de Meta.
      </p>
      <p>
        Guardamos el identificador de esos activos y el token de acceso, cifrado. No pedimos permiso para crear campañas ni
        para leer métricas: las campañas se siguen armando en el Administrador de anuncios de Meta.
      </p>
      <p>
        Si el país dejó un píxel, el sitio lo carga para medir las visitas de ese país. En España el píxel solo se carga
        después de aceptar las cookies. En el resto de los países se carga junto con la medición del sitio.
      </p>
      <p>
        Para quitar la conexión, el administrador entra a Meta en el panel y elige Desconectar. Eso borra el token y los
        identificadores guardados en Diamond Films. El catálogo que ya exista dentro de Meta no se borra con desconectar: se
        elimina con el botón del panel o desde Meta. También se puede pedir la baja escribiendo a info@diamondfilms.com e
        indicando el país.{' '}
        <Link href="/eliminacion-datos-meta">Instrucciones para eliminar estos datos</Link>.
      </p>
    </article>
  );
}
