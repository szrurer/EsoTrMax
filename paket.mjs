import fs from 'node:fs';
import path from 'node:path';
import {digest, reviseStory, reviseUI} from './metin.mjs';

const rules = JSON.parse(fs.readFileSync(new URL('./duzeltmeler.json', import.meta.url), 'utf8'));

export function buildPayload(pkg, rel, read) {
  const rule = rules[rel];
  if (!rule) return fs.readFileSync(path.join(pkg, rel));
  for (const source of [rule.source, rule.source + '.esotr-1.0.7.bak']) {
    const bytes = read(source);
    if (!bytes || digest(bytes) !== rule.sha256) continue;
    if (rule.kind === 'story') return reviseStory(bytes, rule.entries);
    if (rule.kind === 'ui') return reviseUI(bytes, rule.entries);
    if (rule.kind === 'lines') {
      const lines = bytes.toString('utf8').match(/[^\n]*\n|[^\n]+$/g) || [];
      return Buffer.from(rule.parts.map(part =>
        typeof part === 'string' ? part : lines.slice(part[0], part[1]).join('')
      ).join(''));
    }
    return bytes;
  }
  throw Error('ESOTR 1.0.7 dosyası bulunamadı veya sürümü uyuşmuyor: ' + rule.source);
}
