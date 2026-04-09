# Telefilm

Front-end de la plataforma **Telefilm** (colecciones, estrenos y editorial), construido con [Next.js](https://nextjs.org/) y preparado para desplegar en [Netlify](https://www.netlify.com/).

## Requisitos

- Node.js 20 o superior

## Desarrollo local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm start
```

## Despliegue en Netlify

1. Conecta el repositorio en Netlify.
2. Netlify detectará `netlify.toml` y usará el plugin oficial de Next.js.
3. Comando de build: `npm run build` (ya definido en `netlify.toml`).
4. Variables de entorno: copia `.env.example` si necesitas `NEXT_PUBLIC_*`.

No hace falta configurar `publish` manualmente: `@netlify/plugin-nextjs` gestiona el output de Next.js.
