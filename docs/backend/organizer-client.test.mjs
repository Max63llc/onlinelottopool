import test from 'node:test';
import assert from 'node:assert/strict';
import {organizerClient} from './organizer-client.mjs';
test('dashboard sends token only in header',async()=>{const c=organizerClient(async()=> 'session',async(url,o)=>{assert.equal(url,'/api/membership/dashboard?pool=abc');assert.equal(o.headers.Authorization,'Bearer session');assert.equal(o.cache,'no-store');assert.equal(o.method,'GET');return new Response('{}');});await c.dashboard('abc');});
test('payment uses explicit body without owner identity',async()=>{const c=organizerClient(async()=> 'session',async(url,o)=>{assert.equal(url,'/api/membership/payment');assert.deepEqual(JSON.parse(o.body),{pool:'p',request:'r',value:true});return new Response('{}');});await c.payment('p','r',true);});
test('no session means no network',async()=>{await assert.rejects(organizerClient(async()=>null,async()=>{throw Error('unexpected network')}).list(),/Sign in required/);});
