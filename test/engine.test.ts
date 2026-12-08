import { describe, it, expect } from 'vitest';
import { sync, Store } from '../src/engine';
class Memory implements Store {
 files = new Map<string, Uint8Array>(); writes=0;
 constructor(files: Record<string,string> = {}) { for (const [k,v] of Object.entries(files)) this.files.set(k,new TextEncoder().encode(v)); }
 async list() { return [...this.files.keys()]; }
 async read(p:string) { const v=this.files.get(p); if(!v) throw Error('missing'); return v.slice().buffer; }
 async write(p:string, data:ArrayBuffer, expected?:string) { const existing=this.files.get(p); const { hash } = await import('../src/core'); if ((existing ? await hash(existing.slice().buffer) : undefined) !== expected) throw Error('changed'); this.files.set(p,new Uint8Array(data)); this.writes++; }
 text(p:string) { return new TextDecoder().decode(this.files.get(p)); }
}
describe('sync engine', () => {
 it('transfers new files both ways and records baseline', async () => { const l=new Memory({'a.md':'a'}), r=new Memory({'b.md':'b'}), base={}; const result=await sync(l,r,base,async()=>{}); expect(l.text('b.md')).toBe('b'); expect(r.text('a.md')).toBe('a'); expect(Object.keys(base)).toHaveLength(2); expect(result.errors).toHaveLength(0); });
 it('propagates one-sided edits but not divergent edits', async () => { const l=new Memory({'a':'old'}),r=new Memory({'a':'old'}),base={}; await sync(l,r,base,async()=>{}); l.files.set('a',new TextEncoder().encode('new')); await sync(l,r,base,async()=>{}); expect(r.text('a')).toBe('new'); l.files.set('a',new TextEncoder().encode('left')); r.files.set('a',new TextEncoder().encode('right')); const result=await sync(l,r,base,async()=>{}); expect(result.conflicts).toEqual(['a']); expect(l.text('a')).toBe('left'); expect(r.text('a')).toBe('right'); });
 it('retains baseline on failed conditional write', async () => { const l=new Memory({'a':'one'}),r=new Memory(),base={}; r.write=async()=>{throw Error('race')}; const result=await sync(l,r,base,async()=>{}); expect(result.errors).toHaveLength(1); expect(base).toEqual({}); });
 it('does not delete files and ignores excluded paths', async () => {const l=new Memory({'.obsidian/x':'secret'}),r=new Memory({'a':'x'}),base={}; await sync(l,r,base,async()=>{}); expect(l.text('a')).toBe('x'); expect(r.files.has('.obsidian/x')).toBe(false);});
});
