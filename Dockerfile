# syntax=docker/dockerfile:1
# Imagen de producción (standalone) para probar localmente o desplegar.
# SQLite en volumen /app/data; Prisma hace db push al arrancar.

FROM node:22-bookworm-slim AS base
RUN apt-get update \
  && apt-get install -y openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
# postinstall ejecuta `prisma generate`; hace falta el esquema antes de `npm ci`.
COPY prisma/schema.prisma prisma/schema.prisma
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Prisma solo necesita una URL válida para generate (no tiene que existir el archivo).
ARG DATABASE_URL=file:./prisma/docker-build.db
ENV DATABASE_URL=$DATABASE_URL
RUN npx prisma generate
# La build ejecuta generateStaticParams que consulta SQLite; crea tablas en la DB efímera de build.
RUN npx prisma db push --accept-data-loss
RUN npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# CLI de Prisma para `db push` en entrypoint (misma familia que package-lock).
RUN npm install -g prisma@6.19.3

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma

# `output: 'standalone'` recorta `node_modules`: faltan WASM de Prisma y subpaths ESM de @swc/helpers
# (rompe `prisma db push` global y `node server.js`). Sobrescribimos con el árbol completo del builder.
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma/client ./node_modules/@prisma/client
COPY --from=builder /app/node_modules/@swc/helpers ./node_modules/@swc/helpers

COPY docker/entrypoint.sh /app/entrypoint.sh
RUN chmod +x /app/entrypoint.sh \
  && sed -i 's/\r$//' /app/entrypoint.sh

EXPOSE 3000
# Invocar con sh evita fallos si el shebang quedara con CRLF en builds desde Windows.
ENTRYPOINT ["/bin/sh", "/app/entrypoint.sh"]
