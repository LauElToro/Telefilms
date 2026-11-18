/** Textos para la revisión de la app Diamond Films LATAM. El video lo graba un admin de la app. */
export const META_REVIEW = {
  useCase: `Cada distribuidora local de Diamond Films autoriza su propio negocio de Meta desde el panel del país. Con un click de Facebook Login for Business elige su negocio, su cuenta publicitaria, su píxel y su página, y crea o actualiza el catálogo de películas y noticias de ese país. Las campañas se siguen armando en el Administrador de anuncios de Meta. La app no crea anuncios ni lee métricas.`,
  permissions: {
    catalog_management:
      'Hace falta para crear, renombrar y borrar el catálogo de comercio del país y para publicar o leer las películas y noticias como ítems. El precio 0,01 USD es el campo obligatorio de Meta; no es un precio de venta.',
    business_management:
      'Hace falta para listar el negocio, la cuenta publicitaria y el píxel que administra la persona que conecta ese país, y para crear el catálogo dentro de ese negocio.',
    pages_show_list:
      'Es dependencia de business_management. En el asistente se listan las páginas que administra y se guarda la página del país.',
    pages_read_engagement:
      'Es dependencia de business_management. Al elegir la página mostramos su nombre y su categoría.',
  },
  shots: [
    'Entrar al panel, sección Meta, y pulsar Conectar con Meta con un usuario administrador de la app.',
    'Aceptar el login de Meta y volver al panel.',
    'Elegir negocio, cuenta publicitaria, píxel y página (se ve el nombre y la categoría) y guardar.',
    'Crear el catálogo Diamond Films de ese país.',
    'Exportar películas y noticias.',
    'Renombrar el catálogo.',
    'Borrar el catálogo escribiendo el nombre para confirmar.',
  ],
} as const;
