#!/bin/sh
set -e
mkdir -p /app/data
export DATABASE_URL="${DATABASE_URL:-file:/app/data/dev.db}"
echo "[entrypoint] DATABASE_URL=$DATABASE_URL"
# Asegura tablas (SQLite en volumen o ruta por defecto)
if command -v prisma >/dev/null 2>&1; then
  prisma db push --schema=/app/prisma/schema.prisma
else
  npx prisma db push --schema=/app/prisma/schema.prisma
fi
if [ -f /app/prisma/seed.mjs ]; then
  node /app/prisma/seed.mjs
fi
exec node server.js
