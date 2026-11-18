import type { Metadata } from 'next';
import InnerLayout from '@/components/InnerLayout';
import Footer from '@/components/Footer';
import PublicPageHeader from '@/components/PublicPageHeader';
import { PAGE_SHELL } from '@/constants/layout';

export const metadata: Metadata = {
  title: 'Eliminación de datos de Meta',
  robots: { index: false, follow: false },
};

export default function MetaDataDeletionPage() {
  return (
    <InnerLayout footer={<Footer />}>
      <main>
        <PublicPageHeader title="Eliminación de datos de Meta" />
        <div className={`${PAGE_SHELL} pb-16 md:pb-24`}>
          <article className="legal-document mx-auto max-w-3xl pt-10">
            <p>
              Diamond Films guarda, por cada país que conecta Meta, el identificador del negocio, de la cuenta publicitaria,
              del píxel, de la página y del catálogo, el nombre de la persona de Facebook que autorizó, y el token de acceso
              cifrado. No guardamos la contraseña de Facebook.
            </p>
            <h2>Desde el panel</h2>
            <p>
              Un administrador de ese país entra a la sección Meta y elige Desconectar. Eso borra el token y los
              identificadores de ese país en Diamond Films. El sitio deja de cargar el píxel. El catálogo que ya esté en Meta
              sigue ahí hasta que se elimine con el botón Eliminar catálogo o desde el administrador de Meta.
            </p>
            <h2>Por correo</h2>
            <p>
              Si no podés entrar al panel, escribinos a info@diamondfilms.com con el país y, si lo tenés, el nombre de la
              cuenta de Facebook que conectó. Borramos esa conexión. La respuesta sale en un plazo de 15 días.
            </p>
            <h2>Qué no borra este pedido</h2>
            <p>
              Desconectar en Diamond Films no cierra la cuenta publicitaria ni borra campañas. Eso se administra en Meta. Si
              además querés revocar el acceso de la app, entrá a la configuración de Facebook, en Integraciones empresariales,
              y quitá Diamond Films LATAM.
            </p>
          </article>
        </div>
      </main>
    </InnerLayout>
  );
}
