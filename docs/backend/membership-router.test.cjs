const test=require('node:test'),assert=require('node:assert/strict');
const {routeMembership}=require('./membership-router.cjs');
test('disabled by default',async()=>{const r=await routeMembership(new Request('https://www.onlinelottopool.com/api/membership/join'),{});assert.equal(r.status,503);assert.equal(r.headers.get('Cache-Control'),'no-store');});
test('does not intercept existing calculator routes',async()=>{assert.equal(await routeMembership(new Request('https://www.onlinelottopool.com/calculator/'),{}),null);});
