import { describe, it, expect } from 'vitest';
import { decide, validPath } from '../src/core';
describe('sync decisions', () => {
 it('uploads a new local file', () => expect(decide('a', undefined, undefined)).toBe('upload'));
 it('downloads a new remote file', () => expect(decide(undefined, 'a', undefined)).toBe('download'));
 it('accepts identical files', () => expect(decide('a', 'a', undefined)).toBe('same'));
 it('uploads local-only changes', () => expect(decide('b', 'a', 'a')).toBe('upload'));
 it('downloads remote-only changes', () => expect(decide('a', 'b', 'a')).toBe('download'));
 it('skips divergent changes', () => expect(decide('b', 'c', 'a')).toBe('conflict'));
 it('skips untracked differences', () => expect(decide('b', 'c', undefined)).toBe('conflict'));
 it('does not propagate deletions', () => { expect(decide(undefined, 'a', 'a')).toBe('download'); expect(decide('a', undefined, 'a')).toBe('upload'); });
 it('rejects unsafe paths and plugin configuration', () => { for (const p of ['../a','/a','a/../b','.obsidian/config','a\\b','a//b','a/.','a/.obsidian/x']) expect(validPath(p)).toBe(false); expect(validPath('notes/hello.md')).toBe(true); });
});
