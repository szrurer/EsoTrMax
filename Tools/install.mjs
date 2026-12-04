import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash, randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {json,game,rebuildGame,rebuildUI} from './language-overlay.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const [action, location, baseDir] = process.argv.slice(2);
const live = path.resolve(location || '.');
const backups = path.join(live,'EsoTrMax-Backups');
const digest = bytes => bytes === null ? null : createHash('sha256').update(bytes).digest('hex');
const read = file => fs.existsSync(file) ? fs.readFileSync(file) : null;
const catalog = JSON.parse(fs.readFileSync(path.join(root,'checksums.json'),'utf8'));
const paths = Object.keys(catalog);
for (const name of paths) {
  if (!/^AddOns\/(?:EsoTrMax\/[A-Za-z]+\.(?:addon|lua)|EsoUI\/lang\/tr_(?:client|pregame)\.str|gamedata\/lang\/tr\.lang)$/.test(name)) throw Error('Geçersiz paket yolu: '+name);
}
function write(file, bytes) {
  if (bytes === null) { fs.unlinkSync(file); return; }
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const temp = file+'.'+randomUUID()+'.tmp';
  try {
    fs.writeFileSync(temp, bytes, {flag:'wx'});
    if (digest(read(temp)) !== digest(bytes)) throw Error('Yazma doğrulaması başarısız.');
    fs.renameSync(temp,file);
  } finally { if (fs.existsSync(temp)) fs.unlinkSync(temp); }
}
function apply(rows, complete) {
  const done=[];
  try {
    for (const row of rows) {
      const dest=path.join(live,row.name);
      if (digest(read(dest)) !== digest(row.before)) throw Error('Dosya işlem sırasında değişti: '+row.name);
      write(dest,row.after);
      done.push(row);
    }
    complete();
  } catch (error) {
    for (const row of done.reverse()) {
      const dest=path.join(live,row.name);
      if (digest(read(dest)) === digest(row.after)) write(dest,row.before);
    }
    throw error;
  }
}
function buildLanguage(name, before, expected, recipe) {
  const rel=name.slice('AddOns/'.length);
  const candidates=[];
  if(baseDir) candidates.push(path.join(baseDir,rel));
  candidates.push(path.join(live,name+'.esotr-1.0.7.bak'));
  for(const archive of [backups,path.join(live,'EsoTrMax-yedekler')]){
    if(!fs.existsSync(archive)) continue;
    for(const dir of fs.readdirSync(archive,{withFileTypes:true}).filter(d=>d.isDirectory()).reverse()){
      candidates.push(path.join(archive,dir.name,name));
    }
  }
  let base=before;
  if(digest(base)!==expected){
    base=null;
    for(const candidate of candidates){
      const bytes=read(candidate);
      if(digest(bytes)===expected){base=bytes;break;}
    }
  }
  if(!base) throw Error('Özgün EsoTR 1.0.7 dosyası gerekli: '+rel+'. README içindeki kurulum adımlarına bakın.');
  if(rel===game) return rebuildGame(base,recipe);
  const scope=rel.endsWith('tr_client.str')?'client':'pregame';
  return rebuildUI(base,scope,recipe.ui[scope]);
}
function install() {
  const legacy=json('legacy-hashes.json');
  const rows=[];
  for (const name of paths) {
    const before=read(path.join(live,name));
    if (digest(before)===catalog[name]) continue;
    if (name.endsWith('/DesktopProfile.lua') && before?.toString('utf8').startsWith('-- EsoTrMax desktop graphics profile\n')) continue;
    const expected=legacy[name.slice('AddOns/'.length)];
    const bundled=read(path.join(root,name));
    const after=bundled ?? (expected ? buildLanguage(name,before,expected,json('overlay.json')) : null);
    if (!after || digest(after)!==catalog[name]) throw Error('Paket dosyası doğrulanamadı: '+name);
    rows.push({name,before,after});
  }
  if (!rows.length) { console.log('Sürüm zaten kurulu.'); return; }
  fs.mkdirSync(backups,{recursive:true});
  const folder=fs.mkdtempSync(path.join(backups,new Date().toISOString().replace(/[:.]/g,'-')+'-'));
  for (const row of rows) if (row.before !== null) write(path.join(folder,row.name),row.before);
  const receipt=rows.map(r=>({name:r.name,original:digest(r.before),installed:digest(r.after)}));
  apply(rows,()=>write(path.join(folder,'installed.json'),Buffer.from(JSON.stringify(receipt,null,2))));
  console.log('EsoTrMax kuruldu. Yedek: '+folder);
}
function restore() {
  const folder=(fs.existsSync(backups)?fs.readdirSync(backups).sort().reverse():[])
    .map(x=>path.join(backups,x)).find(x=>fs.existsSync(path.join(x,'installed.json')));
  if (!folder) { console.log('Geri alınacak kurulum bulunamadı.'); return; }
  const log=path.join(folder,'installed.json');
  const rows=JSON.parse(fs.readFileSync(log,'utf8')).reverse().map(r=>{
    if (!paths.includes(r.name)) throw Error('Yedekte geçersiz yol.');
    const before=read(path.join(live,r.name));
    const desktopBridge=r.name.endsWith('/DesktopProfile.lua') && before?.toString('utf8').startsWith('-- EsoTrMax desktop graphics profile\n');
    if (!desktopBridge && digest(before)!==r.installed) throw Error('Kurulumdan sonra dosya değişti: '+r.name);
    const after=r.original===null?null:read(path.join(folder,r.name));
    if (digest(after)!==r.original) throw Error('Yedek doğrulanamadı: '+r.name);
    return {name:r.name,before,after};
  });
  apply(rows,()=>fs.renameSync(log,path.join(folder,'restored.json')));
  console.log('Kurulum öncesindeki dosyalar geri yüklendi.');
}
try {
  const gameFolder=fs.existsSync(path.join(live,'AddOns')) || fs.existsSync(path.join(live,'UserSettings.txt'));
  if (!['install','restore'].includes(action) || !location || !gameFolder) throw Error('ESO belgelerindeki live klasörünü seçin.');
  if (process.platform==='win32' && execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command','[bool](Get-Process -Name eso,eso64 -ErrorAction SilentlyContinue)'],{encoding:'utf8'}).trim()!=='False') throw Error('Önce oyunu kapatın.');
  if (action==='install') install(); else restore();
} catch(e) { console.error(e.message); process.exitCode=1; }
