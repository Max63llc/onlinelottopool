import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../worker.js',import.meta.url),'utf8');
const worker=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default;
const request=path=>new Request('https://www.onlinelottopool.com'+path);
test('membership API disabled',async()=>{for(const path of ['/api/membership','/api/membership/join','/api/membership/pools']){const r=await worker.fetch(request(path),{ASSETS:{fetch(){throw Error('unexpected fallback')}}});assert.equal(r.status,503);assert.equal(r.headers.get('Cache-Control'),'no-store');}});
test('existing status preserved',async()=>{const r=await worker.fetch(request('/api/status'),{RAPIDAPI_KEY:'test'});assert.deepEqual(await r.json(),{status:'online',apiConfigured:true});});
test('calculator routes retain asset fallback',async()=>{const r=await worker.fetch(request('/calculator/'),{ASSETS:{fetch:r=>new Response(new URL(r.url).pathname)}});assert.equal(await r.text(),'/calculator/');});
