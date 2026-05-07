import { spawnSync } from 'node:child_process';

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    ...opts,
  });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

function ensureDocker() {
  const r = spawnSync('docker', ['version'], {
    stdio: 'ignore',
    shell: process.platform === 'win32',
  });
  if (r.status !== 0) {
    // eslint-disable-next-line no-console
    console.error(
      '[setup] No pude ejecutar Docker. Asegurate de tener Docker Desktop instalado y corriendo (Docker daemon activo).',
    );
    process.exit(1);
  }
}

function banner(s) {
  // eslint-disable-next-line no-console
  console.log(`\n=== ${s} ===\n`);
}

ensureDocker();

banner('Levantando DB (Docker)');
run('docker', ['compose', 'up', '-d', 'db']);

banner('Esperando healthcheck de Postgres');
run('docker', ['compose', 'ps']);
run('docker', ['compose', 'exec', '-T', 'db', 'bash', '-lc', 'until pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"; do sleep 1; done']);

banner('Aplicando schema (Prisma)');
run('npx', ['prisma', 'generate']);
run('npx', ['prisma', 'db', 'push']);

banner('Seed inicial');
run('node', ['prisma/seed.mjs']);

banner('Sincronizando imágenes locales (si existen)');
run('node', ['scripts/sync-posters-from-folder.mjs']);

banner('Listo');
// eslint-disable-next-line no-console
console.log('Sitio listo. Corré `npm run dev` y abrí http://localhost:3000');

