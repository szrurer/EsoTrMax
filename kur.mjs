import {buildPayload} from './paket.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash, randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const pkg = path.dirname(fileURLToPath(import.meta.url));
const [action, livePath] = process.argv.slice(2);
const live = path.resolve(livePath || '.');
const archive = path.join(live,'EsoTrMax-yedekler');
const relativeBridge = 'AddOns/EsoTrMax/modules/GrafikKoprusu.lua';
const saved = 'SavedVariables/EsoTrMax.lua';
const digest = b => createHash('sha256').update(b).digest('hex');
const exists = f => fs.existsSync(f);
function resolveUnder(dir, rel) {
  const dest = path.resolve(dir,rel);
  if (!dest.startsWith(dir+path.sep)) throw Error('Geçersiz dosya yolu.');
  return dest;
}
function read(rel) {
  const file = resolveUnder(live,rel);
  return exists(file) ? fs.readFileSync(file) : null;
}
function hash(bytes) { return bytes === null ? null : digest(bytes); }
function replace(rel, bytes) {
  const file = resolveUnder(live,rel);
  if(bytes===null) {fs.unlinkSync(file); return;}
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const temp=file+'.'+randomUUID()+'.tmp';
  try {
    fs.writeFileSync(temp,bytes,{flag:'wx'});
    if(!fs.readFileSync(temp).equals(bytes)) throw Error('Yazma doğrulanamadı: '+rel);
    fs.renameSync(temp,file);
  } finally { if(exists(temp)) fs.unlinkSync(temp); }
}
function commit(rows) {
  const applied=[];
  try {
    for(const row of rows){
      if(hash(read(row.rel))!==hash(row.before)) throw Error('İşlem sırasında değişti: '+row.rel);
      replace(row.rel,row.after);
      applied.push(row);
    }
  } catch(err) {
    for(const row of applied.reverse()) {
      if(hash(read(row.rel))===hash(row.after)) replace(row.rel,row.before);
    }
    throw err;
  }
}
function install() {
  const rows=[];
  const index=JSON.parse(fs.readFileSync(path.join(pkg,'dosyalar.json'),'utf8'));
  function plan(rel,before,after){ if(hash(before)!==hash(after)) rows.push({rel,before,after}); }
  const hasLibrary=!!read('AddOns/LibAddonMenu-2.0/LibAddonMenu-2.0.addon');
  for(const [rel,expected] of Object.entries(index)) {
    if(hasLibrary && rel.startsWith('AddOns/LibAddonMenu-2.0/')) continue;
    const before=read(rel);
    if(hash(before)===expected) continue;
    const bytes=buildPayload(pkg, rel, read);
    if(digest(bytes)!==expected) throw Error('Kurulum dosyası doğrulanamadı: '+rel);
    if(rel===relativeBridge && before!==null) {
      if(!before.toString('utf8').startsWith('-- EsoTrMax desktop graphics profile\n')) throw Error('Grafik köprüsü tanınmadı.');
      continue;
    }
    let after=bytes;
    if(rel===relativeBridge && before===null){
      const source=read('AddOns/EsoTR/modules/TamrielGrafikKoprusu.lua')?.toString('utf8');
      if(source){
        const m=source.match(/^-- Tamriel Turkce desktop graphics profile\r?\nTamrielTurkceMasaustuProfili = (\{ token = "[a-f0-9-]{36}", original = (?:nil|\{ PLANAR_WATER_REFLECTION_QUALITY = \d+, SCREENSPACE_WATER_REFLECTION_QUALITY = \d+, DEPTH_OF_FIELD_MODE = \d+, DEPTH_OF_FIELD = \d+ \}) \})\s*$/i);
        if(!m) throw Error('Önceki masaüstü profil kaydı tanınmadı.');
        after=Buffer.from('-- EsoTrMax desktop graphics profile\nEsoTrMaxMasaustuProfili = '+m[1]+'\n');
      }
    }
    plan(rel,before,after);
  }
  if(!read(saved)){
    const prev=read('SavedVariables/EsoTR.lua');
    if(prev) plan(saved,null,Buffer.from(prev.toString('utf8')
      .replace(/^(\uFEFF?\s*)EsoTR_SavedVars(?=\s*=)/m,'$1EsoTrMax_SavedVars')
      .replace(/^(\s*)TamrielTurkceGrafikDurumu(?=\s*=)/m,'$1EsoTrMaxGrafikDurumu')));
  }
  for(const suffix of ['grafik-yedek.json','FPS-yedek.txt']){
    const rel='EsoTrMax-'+suffix, prev=read('Tamriel-Turkce-'+suffix);
    if(prev && !read(rel)) plan(rel,null,prev);
  }
  for(const ext of ['addon','txt']){
    const rel='AddOns/EsoTR/EsoTR.'+ext,before=read(rel);
    if(before && /^##\s*(?:Title|APIVersion):/im.test(before.toString('utf8'))) plan(rel,before,null);
  }
  if(!rows.length) { console.log('EsoTrMax zaten kurulu.'); return; }
  const snapshot=path.join(archive,new Date().toISOString().replace(/[:.]/g,'-')+'-'+randomUUID());
  fs.mkdirSync(snapshot,{recursive:true});
  for(const row of rows.filter(r=>r.before!==null)){
    const p=resolveUnder(snapshot,row.rel);
    fs.mkdirSync(path.dirname(p),{recursive:true}); fs.writeFileSync(p,row.before,{flag:'wx'});
    if(!fs.readFileSync(p).equals(row.before)) throw Error('Yedek doğrulanamadı: '+row.rel);
  }
  const receipt=rows.map(({rel,before,after})=>({rel,before:hash(before),after:hash(after)}));
  const pending=path.join(snapshot,'bekliyor.json');
  fs.writeFileSync(pending,JSON.stringify(receipt,null,2),{flag:'wx'});
  commit(rows);
  fs.renameSync(pending,path.join(snapshot,'kurulu.json'));
  console.log('EsoTrMax kuruldu. Yedek: '+snapshot);
}
function undo(){
  const dirs=exists(archive)?fs.readdirSync(archive).sort().reverse():[];
  const snapshot=dirs.map(d=>resolveUnder(archive,d)).find(d=>exists(path.join(d,'kurulu.json')));
  if(!snapshot) {console.log('Geri alınacak kurulum yok.');return;}
  const receipt=path.join(snapshot,'kurulu.json');
  const rows=[];
  for(const r of JSON.parse(fs.readFileSync(receipt,'utf8')).reverse()){
    const current=read(r.rel);
    if(hash(current)!==r.after){
      if([saved,relativeBridge,'EsoTrMax-grafik-yedek.json','EsoTrMax-FPS-yedek.txt'].includes(r.rel) && r.before===null) continue;
      throw Error('Kurulumdan sonra değişmiş: '+r.rel+'. Yedek: '+snapshot);
    }
    const original=r.before===null?null:fs.readFileSync(resolveUnder(snapshot,r.rel));
    if(hash(original)!==r.before) throw Error('Yedek değişmiş: '+r.rel);
    rows.push({rel:r.rel,before:current,after:original});
  }
  commit(rows);
  fs.renameSync(receipt,path.join(snapshot,'geri-alindi.json'));
  console.log('Önceki kurulum geri yüklendi.');
}
try{
  if(!livePath || !exists(path.join(live,'AddOns')) || !['kur','geri-al'].includes(action))
    throw Error('Kullanım: node kur.mjs <kur|geri-al> "<live klasörü>"');
  if(process.platform==='win32'){
    const running=execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command','[bool](Get-Process -Name eso64,eso -ErrorAction SilentlyContinue)'],{encoding:'utf8'}).trim();
    if(running!=='False') throw Error('Önce oyunu kapatın.');
  }
  if(action==='kur') install(); else undo();
}catch(e){console.error(e.message);process.exitCode=1;}
