import { createHash } from 'node:crypto';

export const digest = bytes => createHash('sha256').update(bytes).digest('hex');

export function reviseMetadata(bytes, replacements) {
  let text = bytes.toString('utf8');
  if (!Buffer.from(text).equals(bytes)) throw Error('UTF-8 doğrulanamadı.');
  for (const [before, after] of replacements) {
    if (!text.includes(before)) throw Error('Beklenen eklenti metni bulunamadı.');
    text = text.replaceAll(before, after);
  }
  return Buffer.from(text);
}

export function reviseUI(bytes, entries) {
  const source = bytes.toString('utf8');
  if (!Buffer.from(source).equals(bytes)) throw Error('UTF-8 doğrulanamadı.');
  const found = new Set();
  const output = source.replace(/^(\[(SI_\w+)\][ \t]*=[ \t]*")(.*)("\r?)$/gm,
    (whole, prefix, id, old, suffix) => {
      if (!Object.hasOwn(entries, id)) return whole;
      if (found.has(id)) throw Error('Yinelenen metin kimliği: ' + id);
      found.add(id);
      return prefix + entries[id] + suffix;
    });
  if (found.size !== Object.keys(entries).length) throw Error('Eksik arayüz metni.');
  return Buffer.from(output);
}

export function reviseStory(bytes, entries) {
  if (bytes.readUInt32BE(0) !== 2) throw Error('Bilinmeyen .lang biçimi.');
  const count = bytes.readUInt32BE(4);
  const start = 8 + 16 * count;
  if (start > bytes.length) throw Error('Eksik kayıt dizini.');
  const result = Buffer.from(bytes);
  const added = [];
  const seen = new Set();
  let next = bytes.length - start;
  for (const { text, records } of entries) {
    const encoded = Buffer.from(text + '\0');
    for (const [index, section, field, id] of records) {
      const at = 8 + index * 16;
      if (!Number.isInteger(index) || index < 0 || index >= count || seen.has(index) ||
          bytes.readUInt32BE(at) !== section || bytes.readUInt32BE(at + 4) !== field ||
          bytes.readUInt32BE(at + 8) !== id) throw Error('Kayıt kimliği uyuşmuyor: ' + index);
      seen.add(index);
      result.writeUInt32BE(next, at + 12);
    }
    added.push(encoded);
    next += encoded.length;
  }
  return Buffer.concat([result, ...added]);
}
