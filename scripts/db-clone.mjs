/**
 * Clona todos los datos desde `db` → `db_clone` (ambos en docker-compose).
 * Útil para exportar lo que ya está cargado hoy a otra base local.
 */
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';

function run(cmd, args) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

function runShell(command) {
  const r = spawnSync(command, {
    stdio: 'inherit',
    shell: true,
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
      '[db:clone] No pude ejecutar Docker. Asegurate de tener Docker Desktop instalado y corriendo.',
    );
    process.exit(1);
  }
}

function banner(s) {
  // eslint-disable-next-line no-console
  console.log(`\n=== ${s} ===\n`);
}

ensureDocker();

banner('Levantando DBs');
run('docker', ['compose', 'up', '-d', 'db', 'db_clone']);

banner('Esperando Postgres (db)');
run('docker', ['compose', 'exec', '-T', 'db', 'bash', '-lc', 'until pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"; do sleep 1; done']);

banner('Esperando Postgres (db_clone)');
run('docker', ['compose', 'exec', '-T', 'db_clone', 'bash', '-lc', 'until pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"; do sleep 1; done']);

banner('Dump desde db → restore en db_clone');
// En Windows es más robusto con archivo temporal en el host (evita pipes entre procesos).
const dumpFile = 'telefilms.dump';
try {
  rmSync(dumpFile, { force: true });
} catch {}

runShell(
  `docker compose exec -T db bash -lc "pg_dump -U \\\"$POSTGRES_USER\\\" -d \\\"$POSTGRES_DB\\\" -Fc" > ${dumpFile}`,
);
runShell(
  `docker compose exec -T db_clone bash -lc "pg_restore -U \\\"$POSTGRES_USER\\\" -d \\\"$POSTGRES_DB\\\" --clean --if-exists --no-owner --no-privileges" < ${dumpFile}`,
);

banner('Listo');
// eslint-disable-next-line no-console
console.log('DB clonada en `db_clone` (puerto 5433).');

