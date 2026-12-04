import { syncProfile } from './profil-koprusu.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline/promises';

const limits = {
  PLANAR_WATER_REFLECTION_QUALITY: 2,
  SCREENSPACE_WATER_REFLECTION_QUALITY: 2,
  DEPTH_OF_FIELD_MODE: 0,
  DEPTH_OF_FIELD: 0
};

function readValues(text) {
  const values = {};
  for (const key of Object.keys(limits)) {
    const rows = [...text.matchAll(new RegExp('^SET ' + key + ' "(\\d+)"\\r?$', 'gm'))];
    if (rows.length !== 1) throw Error('Ayar bulunamadı veya yinelenmiş: ' + key);
    values[key] = Number(rows[0][1]);
  }
  return values;
}

const frameRow = /^SET MinFrameTime\.2 "(\d+(?:\.\d+)?)"\r?$/gm;

function readFrameTime(text) {
  const rows = [...text.matchAll(frameRow)];
  if (rows.length !== 1) throw Error('MinFrameTime.2 ayarı bulunamadı veya yinelenmiş.');
  return rows[0][1];
}

function fpsLabel(frameTime) {
  return Number(frameTime) === 0 ? 'sınırsız' : Math.round(1 / Number(frameTime)) + ' FPS';
}

function requireClosedGame() {
  if (process.platform === 'win32') {
    const running = execFileSync('powershell.exe', ['-NoProfile','-NonInteractive','-Command',
      "[bool](Get-Process -Name eso64,eso -ErrorAction SilentlyContinue)"], { encoding:'utf8' }).trim();
    if (running !== 'False') throw Error('Önce ESO’yu kapatın.');
  }
}

async function editFPS(file, initial, current, requested) {
  const backup = path.join(path.dirname(file), 'EsoTrMax-FPS-yedek.txt');
  if (requested === undefined) {
    const prompt = createInterface({ input: process.stdin, output: process.stdout });
    try {
      requested = await prompt.question('Yeni üst sınırı yaz (ör. 120, 144, 165, 240). G: önceki FPS, Enter: çıkış > ');
    } finally { prompt.close(); }
  }
  const answer = requested.trim();
  if (!answer) return;
  const restore = /^g$/i.test(answer);
  let target;
  if (restore) {
    if (!fs.existsSync(backup)) { console.log('Geri alınacak FPS değişikliği yok.'); return; }
    target = fs.readFileSync(backup, 'utf8').trim();
    if (!/^\d+(?:\.\d+)?$/.test(target)) throw Error('FPS yedeği geçersiz.');
  } else {
    const fps = Number(answer);
    if (!/^\d+$/.test(answer) || !Number.isSafeInteger(fps) || fps < 1)
      throw Error('FPS için pozitif bir tam sayı girin.');
    target = (1 / fps).toFixed(8);
    if (Math.round(1 / Number(target)) !== fps) throw Error('Bu FPS değeri ayar dosyasında temsil edilemiyor.');
  }
  requireClosedGame();
  if (!fs.readFileSync(file).equals(initial)) throw Error('Ayar dosyası değişti. Menüyü yeniden açın.');
  if (target !== current) {
    const updated = initial.toString('latin1').replace(frameRow, line => line.replace('"' + current + '"', '"' + target + '"'));
    const temp = file + '.' + randomUUID() + '.tmp';
    try {
      const bytes = Buffer.from(updated, 'latin1');
      fs.writeFileSync(temp, bytes, {flag:'wx'});
      if (!fs.readFileSync(temp).equals(bytes) || !fs.readFileSync(file).equals(initial)) throw Error('Dosya değişti veya doğrulanamadı.');
      if (!restore && !fs.existsSync(backup)) fs.writeFileSync(backup, current, {flag:'wx'});
      fs.renameSync(temp, file);
    } finally { if (fs.existsSync(temp)) fs.unlinkSync(temp); }
  }
  if (restore) fs.unlinkSync(backup);
  console.log('Kaydedilen ön plan sınırı: ' + fpsLabel(readFrameTime(fs.readFileSync(file).toString('latin1'))));
}

async function run(action, dir, requested) {
  if (!['kontrol', 'uygula', 'geri-al', 'fps'].includes(action) || !dir) {
    throw Error('Kullanım: node grafik.mjs <kontrol|uygula|geri-al|fps> "<live klasörü>" [FPS|G]');
  }
  const file = path.join(dir, 'UserSettings.txt');
  const backup = path.join(dir, 'EsoTrMax-grafik-yedek.json');
  const initial = fs.readFileSync(file);
  // A byte-preserving view lets unrelated settings keep their original encoding.
  let text = initial.toString('latin1');
  if (action === 'fps' || action === 'kontrol') {
    const current = readFrameTime(text);
    console.log('Mevcut ön plan sınırı: ' + fpsLabel(current));
    if (action === 'fps') return editFPS(file, initial, current, requested);
  }
  const values = readValues(text);
  if (action === 'kontrol') { console.table(values); return; }

  requireClosedGame();
  const existing = fs.existsSync(backup);
  if (!existing && action === 'geri-al') { console.log('Etkin bir grafik profili bulunamadı.'); return; }
  const original = existing ? JSON.parse(fs.readFileSync(backup, 'utf8')) : values;
  for (const key of Object.keys(limits)) {
    if (!Number.isSafeInteger(original[key]) || original[key] < 0) throw Error('Geçersiz ayar yedeği.');
    const applied = Math.min(original[key], limits[key]);
    // Preserve subsequent manual adjustments on restore.
    const target = action === 'uygula' ? applied : (values[key] === applied ? original[key] : values[key]);
    text = text.replace(new RegExp('^SET ' + key + ' "\\d+"', 'm'), 'SET ' + key + ' "' + target + '"');
  }
  const output = Buffer.from(text, 'latin1');
  if (!output.equals(initial)) {
    const temp = file + '.' + randomUUID() + '.tmp';
    try {
      fs.writeFileSync(temp, output, { flag: 'wx' });
      if (!fs.readFileSync(temp).equals(output) || !fs.readFileSync(file).equals(initial)) throw Error('Dosya doğrulanamadı veya değişti.');
      if (!existing && action === 'uygula') fs.writeFileSync(backup, JSON.stringify(original,null,2), {flag:'wx'});
      fs.renameSync(temp,file);
    } finally {
      if (fs.existsSync(temp)) fs.unlinkSync(temp);
    }
  }
  const root = path.join(dir, 'AddOns');
  const manifest = path.join(root, 'EsoTrMax', 'EsoTrMax.addon');
  if (fs.existsSync(manifest) && fs.readFileSync(manifest, 'utf8').includes('modules/GrafikKoprusu.lua')) {
    if (action === 'geri-al' || fs.existsSync(backup)) syncProfile(root, action === 'uygula' ? original : null);
  }
  if (existing && action === 'geri-al') fs.unlinkSync(backup);
  console.table(readValues(fs.readFileSync(file).toString('latin1')));
}
try { await run(...process.argv.slice(2)); }
catch (err) { console.error(err.message); process.exitCode=1; }
