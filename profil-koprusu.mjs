import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const marker = '-- EsoTrMax desktop graphics profile\n';
const modulePath = 'EsoTrMax/modules/GrafikKoprusu.lua';
const keys = ['PLANAR_WATER_REFLECTION_QUALITY', 'SCREENSPACE_WATER_REFLECTION_QUALITY', 'DEPTH_OF_FIELD_MODE', 'DEPTH_OF_FIELD'];

function existsAndOwned(file) {
  if (!fs.existsSync(file)) return false;
  if (!fs.readFileSync(file, 'utf8').startsWith(marker)) throw Error('Beklenmeyen grafik modülü: ' + file);
  return true;
}

export function syncProfile(root, original) {
  const file = path.join(root, modulePath);
  existsAndOwned(file);
  let data = 'nil';
  if (original) {
    const fields = keys.map(key => {
      if (!Number.isSafeInteger(original[key]) || original[key] < 0) throw Error('Geçersiz grafik yedeği: ' + key);
      return key + ' = ' + original[key];
    });
    data = '{ ' + fields.join(', ') + ' }';
  }
  const text = marker + 'EsoTrMaxMasaustuProfili = { token = "' + randomUUID() + '", original = ' + data + ' }\n';
  const temp = file + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(temp, text, { flag: 'wx' });
    fs.renameSync(temp, file);
  } finally {
    if (fs.existsSync(temp)) fs.unlinkSync(temp);
  }
}

export function initializeProfile(root) {
  if (existsAndOwned(path.join(root, modulePath))) return;
  const backup = path.join(root, '..', 'EsoTrMax-grafik-yedek.json');
  syncProfile(root, fs.existsSync(backup) ? JSON.parse(fs.readFileSync(backup, 'utf8')) : null);
}

export function removeProfileModule(root) {
  const file = path.join(root, modulePath);
  if (existsAndOwned(file)) fs.unlinkSync(file);
}
