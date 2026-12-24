import { readFileSync, writeFileSync } from 'node:fs';
const path='src/pages/More.tsx';
const s=readFileSync(path,'utf8').replace(/^\uFEFF/,'');
const decoder=new TextDecoder('windows-1252');
const reverse=new Map(Array.from({length:256},(_,i)=>[decoder.decode(Uint8Array.of(i)),i]));
const bytes=Array.from(s,c=>{const v=reverse.get(c);if(v===undefined)throw new Error(`Unexpected character: ${c}`);return v});
writeFileSync(path,Buffer.from(bytes).toString('utf8'));
console.log('Restored original UTF-8 text.');
