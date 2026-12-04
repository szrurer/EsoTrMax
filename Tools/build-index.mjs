import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const files={};
function walk(dir){
  for(const name of fs.readdirSync(dir).sort()){
    const f=path.join(dir,name);
    if(fs.statSync(f).isDirectory()) walk(f);
    else files[path.relative(root,f).split(path.sep).join('/')]=createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  }
}
walk(path.join(root,'AddOns'));
fs.writeFileSync(path.join(root,'checksums.json'),JSON.stringify(files,null,2)+'\n');
