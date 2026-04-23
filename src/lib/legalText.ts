export type LegalBlock =
  | { type: 'h2'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] };

function isHeading(line: string) {
  if (!line) return false;
  if (line.startsWith('- ') || line.startsWith('●')) return false;
  if (line.length > 80) return false;
  if (/[.:;]$/.test(line)) return false;
  if (line.split(' ').length < 2) return false;
  return true;
}

export function normalizeLegalText(raw: string): string {
  const text = raw
    .replace(/\r\n/g, '\n')
    .replace(/\u2022/g, '●')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!text) return '';

  const lines = text.split('\n').map((l) => l.trim());
  const out: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const prev = out[out.length - 1] ?? '';
    const prevIsBlank = prev === '';
    const isBlank = line === '';
    const isBullet = line.startsWith('- ') || line.startsWith('●');
    const heading = isHeading(line);

    if (isBlank) {
      if (!prevIsBlank) out.push('');
      continue;
    }

    if (heading) {
      if (!prevIsBlank) out.push('');
      out.push(line);
      out.push('');
      continue;
    }

    if (isBullet) {
      if (!prevIsBlank && prev !== '' && !prev.startsWith('- ') && !prev.startsWith('●')) out.push('');
      out.push(line);
      continue;
    }

    const prevIsParagraph = prev !== '' && !prev.startsWith('- ') && !prev.startsWith('●');
    if (prevIsParagraph) {
      out[out.length - 1] = `${prev} ${line}`.replace(/\s+/g, ' ').trim();
    } else {
      out.push(line);
    }
  }

  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function parseLegalText(raw: string): LegalBlock[] {
  const text = normalizeLegalText(raw);
  if (!text) return [];

  const lines = text.split('\n').map((l) => l.trim());
  const blocks: LegalBlock[] = [];

  let para: string[] = [];
  let ul: string[] = [];

  function flushPara() {
    const joined = para.join(' ').trim();
    if (joined) blocks.push({ type: 'p', text: joined });
    para = [];
  }

  function flushUl() {
    if (ul.length) blocks.push({ type: 'ul', items: ul });
    ul = [];
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const next = lines[i + 1] ?? '';

    if (!line) {
      flushUl();
      flushPara();
      continue;
    }

    const bullet = line.startsWith('- ') || line.startsWith('●');
    if (bullet) {
      flushPara();
      const item = line.replace(/^(-\s+|●\s*)/, '').trim();
      if (item) ul.push(item);
      continue;
    }

    const headingCandidate = isHeading(line) && !!next;
    if (headingCandidate) {
      flushUl();
      flushPara();
      blocks.push({ type: 'h2', text: line });
      continue;
    }

    flushUl();
    para.push(line);
  }

  flushUl();
  flushPara();

  return blocks;
}

export function serializeLegalBlocks(blocks: LegalBlock[]): string {
  const lines: string[] = [];

  for (const b of blocks) {
    if (b.type === 'h2') {
      if (lines.length && lines[lines.length - 1] !== '') lines.push('');
      lines.push(b.text.trim());
      lines.push('');
      continue;
    }
    if (b.type === 'ul') {
      if (lines.length && lines[lines.length - 1] !== '') lines.push('');
      for (const it of b.items) {
        const clean = it.trim();
        if (clean) lines.push(`- ${clean}`);
      }
      lines.push('');
      continue;
    }

    const clean = b.text.trim();
    if (!clean) continue;
    if (lines.length && lines[lines.length - 1] !== '') lines.push('');
    lines.push(clean);
    lines.push('');
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

