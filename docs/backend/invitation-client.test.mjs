import test from 'node:test';
import assert from 'node:assert/strict';
import {invitationToken,invitationClient} from './invitation-client.mjs';
const token='A'.repeat(43);
test('fragment token only',()=>{assert.equal(invitationToken({hash:'#'+token}),token);assert.throws(()=>invitationToken({hash:'#invalid'}));});
test('lookup token stays in body',async()=>{const c=invitationClient(async(url,options)=>{assert.equal(url,'/api/membership/lookup');assert.equal(options.cache,'no-store');assert.equal(options.referrerPolicy,'no-referrer');assert.deepEqual(JSON.parse(options.body),{token});return new Response(JSON.stringify({name:'Pool'}));});assert.deepEqual(await c.lookup(token),{name:'Pool'});});
test('join sends explicit fields',async()=>{const c=invitationClient(async(url,o)=>{assert.equal(url,'/api/membership/join');assert.deepEqual(JSON.parse(o.body),{token,name:'Alex',email:'alex@example.test',captcha:'test'});return new Response('{}',{status:202});});await c.join(token,'Alex','alex@example.test','test');});
test('rate limit handled',async()=>{await assert.rejects(invitationClient(async()=>new Response('{}',{status:429})).lookup(token),/try again/);});
