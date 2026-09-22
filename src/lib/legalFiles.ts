import { readFileSync } from 'node:fs';
import path from 'node:path';

export type LegalFileName = 'aviso-legal' | 'privacidad' | 'cookies';

export function readLegalHtml(name: LegalFileName): string {
  return readFileSync(path.join(process.cwd(), 'src', 'content', 'legal', `${name}.html`), 'utf8');
}
