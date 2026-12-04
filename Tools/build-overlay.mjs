import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {root,json,game,storyEdits,readText,readUI,escapeText,rebuildGame,rebuildUI} from './language-overlay.mjs';

const [baseDir]=process.argv.slice(2);
if(!baseDir) throw Error('Usage: node Tools/build-overlay.mjs <ESOTR 1.0.7 AddOns>');
const hashes=json('legacy-hashes.json');
const digest=data=>createHash('sha256').update(data).digest('hex');
function inputs(name){
  const base=fs.readFileSync(path.join(baseDir,name));
  if(digest(base)!==hashes[name]) throw Error('Temel sürüm uyuşmuyor: '+name);
  return [base,fs.readFileSync(path.join(root,'AddOns',name))];
}
const [base,target]=inputs(game);
const count=base.readUInt32BE(4), start=8+16*count;
const edits=storyEdits(), pool=new Map();
const recipe={size:target.length,offsets:{},fallback:{},ui:{}};
let next=0;
for(let i=0;i<count;i++){
  const at=20+16*i, old=base.readUInt32BE(at), dest=target.readUInt32BE(at);
  const value=readText(target,start,dest);
  if(!edits.has(i) && value!==readText(base,start,old)) recipe.fallback[i]=value;
  const key=edits.get(i)??recipe.fallback[i]??old;
  if(dest!==(pool.get(key)??next)) recipe.offsets[i]=dest;
  if(dest===next) next+=Buffer.byteLength(value)+1;
  if(!pool.has(key)) pool.set(key,dest);
}
if(!rebuildGame(base,recipe).equals(target)) throw Error('Oyun verisi yeniden üretilemedi.');
for(const scope of ['client','pregame']){
  const [old,current]=inputs('EsoUI/lang/tr_'+scope+'.str');
  const before=readUI(old), edits=json('interface.json')[scope], fallback=recipe.ui[scope]={};
  for(const [key,value] of readUI(current)){
    const predicted=Object.hasOwn(edits,key)?escapeText(edits[key]):before.get(key);
    if(predicted!==value) fallback[key]=value;
  }
  if(!rebuildUI(old,scope,fallback).equals(current)) throw Error('Arayüz yeniden üretilemedi.');
}
fs.writeFileSync(path.join(root,'Source','overlay.json'),JSON.stringify(recipe,null,2)+'\n');
