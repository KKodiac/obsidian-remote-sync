export type Decision = 'upload' | 'download' | 'same' | 'conflict' | 'absent';
export function decide(local?: string, remote?: string, base?: string): Decision {
 if (!local && !remote) return 'absent';
 if (!local) return 'download';
 if (!remote) return 'upload';
 if (local === remote) return 'same';
 if (base && remote === base) return 'upload';
 if (base && local === base) return 'download';
 return 'conflict';
}
export function validPath(path: string): boolean {
 return !!path && !path.includes('\\') && path.split('/').every(x => !!x && x !== '.' && x !== '..' && x.toLowerCase() !== '.obsidian' && !/[\x00-\x1f\x7f]/.test(x));
}
export async function hash(data: ArrayBuffer): Promise<string> {
 const digest = await crypto.subtle.digest('SHA-256', data);
 return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}
