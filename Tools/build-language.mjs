import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const [gameFile, clientFile, pregameFile, legacyDir] = process.argv.slice(2);
if (!legacyDir) throw Error('Usage: node Tools/build-language.mjs en.lang en_client.lua en_pregame.lua ESOTR-AddOns');
const load = name => JSON.parse(fs.readFileSync(path.join(root, 'Source', name), 'utf8'));
const gameHashes = load('source-hashes.json'), legacyHashes = load('legacy-hashes.json');
function checked(file, hash) {
  const data = fs.readFileSync(file);
  if (createHash('sha256').update(data).digest('hex') !== hash) throw Error('Kaynak sürümü eşleşmiyor: ' + file);
  return data;
}
const legacy = name => checked(path.join(legacyDir, name), legacyHashes[name]);
const english = checked(gameFile, gameHashes['en.lang']);
const previous = legacy('gamedata/lang/tr.lang');
const count = english.readUInt32BE(4), start = 8 + count * 16;
if (!english.subarray(0,8).equals(previous.subarray(0,8)) || english.readUInt32BE(0) !== 2) throw Error('Dil dizini uyuşmuyor.');
const story = load('story.json'), ui = load('interface.json');
const reviewed = new Map();
for (const {text,records} of story) {
  for (const [i,group,field,id] of records) {
    const at = 8 + 16*i;
    if (reviewed.has(i) || !Number.isInteger(i) || i<0 || i>=count || english.readUInt32BE(at)!==group ||
        english.readUInt32BE(at+4)!==field || english.readUInt32BE(at+8)!==id) throw Error('Editör kaydı uyuşmuyor: '+i);
    reviewed.set(i,text);
  }
}
// Preserve game substitution arguments, formatting, gender suffixes and paragraph breaks.
const markup = /<<[^<>]*>>|\|[cC][0-9a-fA-F]{6}|\|[tT][^|]*\|[tT]|\|[hH][^|]*\|[hH]|\|[rRhH]|\^[A-Za-z]+(?=$|\s)|%(?:\d+\$)?[sdif]|\r?\n|\\n/g;
function signature(text) {
  const tokens = text.match(markup) || [];
  return tokens.map(token => token.replace(/^<<(\d+)\[([^\]]*)\]>>$/, (_, id, choices) => {
    const branches = choices.split('/').map(branch => signature(branch));
    return '<<'+id+'['+branches.join('/')+']>>';
  })).sort().join('\u0000');
}
function usable(src, tr) {
  return tr && tr.trim() && !/[\u0000\uFFFD]/.test(tr) && signature(src) === signature(tr);
}
function sliceAt(buffer, offset) {
  const pos = start + offset, end = buffer.indexOf(0,pos);
  if (pos >= buffer.length || end < 0) throw Error('Geçersiz dil metni adresi.');
  return buffer.subarray(pos,end);
}
const name = 'gamedata/lang/tr.lang';
const output = Buffer.allocUnsafe(english.length + previous.length + Buffer.byteLength(JSON.stringify(story)));
english.copy(output,0,0,start);
let next = start;
const pools = {legacy:new Map(), reviewed:new Map(), english:new Map()};
const stats = {game:{legacy:0,reviewed:0,english:0,skipped:0},interface:{}};
for (let i=0;i<count;i++) {
  const at = 8 + 16*i;
  if (!english.subarray(at,at+12).equals(previous.subarray(at,at+12))) throw Error('Eski oyun kaydı eşleşmiyor: '+i);
  const oldOffset = previous.readUInt32BE(at+12), enOffset = english.readUInt32BE(at+12);
  const src = sliceAt(english,enOffset), old = sliceAt(previous,oldOffset);
  let type='english', key=enOffset, data=src;
  if (reviewed.has(i)) {
    const target=reviewed.get(i);
    if (!usable(src.toString(),target)) throw Error('Editör kaydında biçim uyuşmazlığı: '+i);
    type='reviewed'; key=target; data=Buffer.from(target);
  } else if (!src.equals(old)) {
    if (usable(src.toString(),old.toString())) { type='legacy'; key=oldOffset; data=old; }
    else stats.game.skipped++;
  }
  const pool = pools[type];
  if (!pool.has(key)) {
    pool.set(key,next-start);
    if (next+data.length+1 > output.length) throw Error('Dil verisi ayrılan alana sığmadı.');
    data.copy(output,next); next+=data.length; output[next++]=0;
  }
  output.writeUInt32BE(pool.get(key),at+12);
  stats.game[type]++;
}
const targets = [[name,output.subarray(0,next)]];
function escapeLiteral(text) {
  return text.replaceAll('\\','\\\\').replaceAll('"','\\"').replaceAll('\n','\\n');
}
for (const [scope,file] of [['client',clientFile],['pregame',pregameFile]]) {
  const keyFile='en_'+scope+'.lua', oldPath='EsoUI/lang/tr_'+scope+'.str';
  const en=checked(file,gameHashes[keyFile]).toString('utf8'), old=new Map(), lines=[];
  for (const line of legacy(oldPath).toString('utf8').split(/\r?\n/)) {
    const m=line.match(/^\[(SI_\w+)\] = "((?:[^"\\]|\\.)*)"$/);
    if (m) {
      if (old.has(m[1])) throw Error('Yinelenen arayüz anahtarı: '+m[1]);
      old.set(m[1],m[2]);
    }
  }
  const report=stats.interface[scope]={legacy:0,reviewed:0,english:0,skipped:0};
  const applied=new Set();
  for (const line of en.split(/\r?\n/).filter(l=>l.startsWith('SAS('))) {
    const m=line.match(/^SAS\((SI_\w+), "((?:[^"\\]|\\.)*)", \d+\)$/);
    if (!m) throw Error('Arayüz kaydı okunamadı.');
    const [,key,src]=m, prior=old.get(key);
    let type='english', value=src;
    if (Object.hasOwn(ui[scope],key)) {
      value=escapeLiteral(ui[scope][key]);
      if (!usable(src,value)) throw Error('Arayüz biçimi uyuşmuyor: '+key);
      type='reviewed'; applied.add(key);
    } else if (prior!==src) {
      if (usable(src,prior)) {type='legacy'; value=prior;} else report.skipped++;
    }
    report[type]++;
    lines.push('['+key+'] = "'+value+'"');
  }
  if (applied.size!==Object.keys(ui[scope]).length) throw Error('İstemcide bulunmayan editör anahtarı.');
  targets.push([oldPath,Buffer.from(lines.join('\r\n')+'\r\n')]);
}
for (const [file,data] of targets) {
  const dest=path.join(root,'AddOns',file);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.writeFileSync(dest,data);
}
console.log(JSON.stringify(stats,null,2));
