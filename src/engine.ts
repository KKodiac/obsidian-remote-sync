import { decide, hash, validPath } from './core';
export interface Store { list():Promise<string[]>; read(path:string):Promise<ArrayBuffer>; write(path:string, data:ArrayBuffer, expected?:string):Promise<void>; }
export async function sync(local:Store, remote:Store, baseline:Record<string,string>, save:()=>Promise<void>) {
 const result={uploaded:0, downloaded:0, conflicts:[] as string[], errors:[] as string[]};
 const [left,right]=await Promise.all([local.list(),remote.list()]);
 const ls=new Set(left.filter(validPath)), rs=new Set(right.filter(validPath));
 for(const path of [...new Set([...ls,...rs])].sort()) {
  try {
   const l=ls.has(path)?await local.read(path):undefined, r=rs.has(path)?await remote.read(path):undefined;
   const lh=l ? await hash(l):undefined, rh=r ? await hash(r):undefined;
   const action=decide(lh,rh,baseline[path]);
   if(action==='upload' && l) { await remote.write(path,l,rh); result.uploaded++; }
   if(action==='download' && r) { await local.write(path,r,lh); result.downloaded++; }
   if(action==='conflict') {result.conflicts.push(path); continue;}
   if(action!=='absent') { baseline[path]=(action==='download'?rh:lh)!; await save(); }
  } catch(e) { result.errors.push(`${path}: ${e instanceof Error?e.message:String(e)}`); }
 }
 return result;
}
