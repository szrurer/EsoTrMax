import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const json=name=>JSON.parse(fs.readFileSync(path.join(root,'Source',name),'utf8'));
export const game='gamedata/lang/tr.lang';
export function storyEdits(){
  return new Map(json('story.json').flatMap(({records,text})=>records.map(([index])=>[index,text])));
}
export function readText(buffer,start,offset){
  const pos=start+offset, end=buffer.indexOf(0,pos);
  if(pos>=buffer.length || end<0) throw Error('Dil dizini okunamadı.');
  return buffer.toString('utf8',pos,end);
}
export function readUI(buffer){
  const entries=new Map();
  for(const line of buffer.toString('utf8').split(/\r?\n/).filter(Boolean)){
    const m=line.match(/^\[(SI_\w+)\] = "(.*)"$/);
    if(!m || entries.has(m[1])) throw Error('Arayüz dizini okunamadı.');
    entries.set(m[1],m[2]);
  }
  return entries;
}
export const escapeText=text=>text.replaceAll('\\','\\\\').replaceAll('"','\\"').replaceAll('\n','\\n');

// Store each string once when possible. Older versions of the game can assign distinct
// offsets to identical text. The release recipe retains those positions for exact hashes.
export function rebuildGame(base,recipe){
  const edits=storyEdits();
  const count=base.readUInt32BE(4), start=8+count*16;
  const out=Buffer.alloc(recipe.size);
  base.copy(out,0,0,start);
  const pool=new Map();
  let next=0;
  for(let i=0;i<count;i++){
    const at=20+16*i, old=base.readUInt32BE(at);
    const value=edits.get(i) ?? recipe.fallback[i];
    const key=value ?? old;
    const dest=recipe.offsets[i] ?? pool.get(key) ?? next;
    if(dest<0 || dest>next) throw Error('Geçersiz dil adresi.');
    if(dest===next){
      const text=value ?? readText(base,start,old);
      const bytes=out.write(text,start+next,'utf8');
      next+=bytes+1;
      if(next>out.length-start) throw Error('Dil verisi boyutu geçersiz.');
    }
    if(!pool.has(key)) pool.set(key,dest);
    out.writeUInt32BE(dest,at);
  }
  if(start+next!==out.length) throw Error('Eksik dil verisi.');
  return out;
}
export function rebuildUI(base,scope,fallback){
  const rows=readUI(base), edits=json('interface.json')[scope];
  const result=[...rows.keys()].sort().map(key=>{
    const value=Object.hasOwn(edits,key)?escapeText(edits[key]):(fallback[key]??rows.get(key));
    return '['+key+'] = "'+value+'"';
  });
  return Buffer.from(result.join('\r\n')+'\r\n');
}
