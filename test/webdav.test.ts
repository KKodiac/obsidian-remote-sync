import { describe, it, expect, vi } from 'vitest';
vi.mock('obsidian',()=>({Plugin:class {},PluginSettingTab:class {},Setting:class {},Notice:class {},requestUrl:async (p:any)=>{const r=await fetch(p.url,{method:p.method,headers:p.headers,body:p.body}); const bytes=await r.arrayBuffer(); return {status:r.status,headers:Object.fromEntries(r.headers),arrayBuffer:bytes,text:new TextDecoder().decode(bytes)};}}));
import { Dav } from '../src/main';
import { hash } from '../src/core';
const live=process.env.WEBDAV_INTEGRATION_URL;
describe.skipIf(!live)('live WebDAV adapter',()=>{
 it('lists, creates, reads, conditionally updates and rejects stale writes',async()=>{
  const d=new Dav({url:live!,username:'test',password:'test',baseline:{}});
  const bytes=(s:string)=>new TextEncoder().encode(s).buffer;
  const name=`integration-${Date.now()}/note space.md`;
  await d.write(name,bytes('first')); expect(await d.list()).toContain(name);
  const old=await d.read(name); expect(new TextDecoder().decode(old)).toBe('first');
  await d.write(name,bytes('second'),await hash(old));
  await expect(d.write(name,bytes('stale'),await hash(old))).rejects.toThrow('HTTP 412');
  await expect(d.write(name,bytes('duplicate'))).rejects.toThrow('HTTP 412');
  expect(new TextDecoder().decode(await d.read(name))).toBe('second');
 });
});
