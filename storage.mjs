import {readFileSync} from 'node:fs';
import path from 'node:path';

export const sessions=path.join(import.meta.dirname,'data','网页会话');
export const store=path.join(import.meta.dirname,'data','网页附件');
const redirects=[];
try{
  const {previousOutputs}=JSON.parse(readFileSync(path.join(import.meta.dirname,'.migration.json'),'utf8'));
  if(typeof previousOutputs==='string'&&/^[a-z]:[\\/]/i.test(previousOutputs)){
    for(const dest of [store,sessions])redirects.push([path.join(previousOutputs,path.basename(dest)),dest]);
  }
}catch(e){if(e.code!=='ENOENT')throw e}

// Only translate paths inside our two old data directories. Project folders
// chosen by the user and desktop thread metadata keep their original paths.
export function migratedPath(file){
  if(typeof file!=='string'||!/^[a-z]:[\\/]/i.test(file))return file;
  for(const [from,to] of redirects){
    const rel=path.relative(from,file);
    if(!rel.startsWith('..')&&!path.isAbsolute(rel))return path.join(to,rel);
  }
  return file;
}
