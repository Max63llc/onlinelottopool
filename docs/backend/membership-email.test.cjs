const test=require('node:test'),assert=require('node:assert/strict');
const {verificationEmail,organizerEmail,decisionEmail}=require('./membership-email.cjs');
test('verification uses fixed origin and fragment',()=>{const token='A'.repeat(43);assert.ok(verificationEmail('Test pool',token).text.includes('https://www.onlinelottopool.com/verify/#'+token));assert.throws(()=>verificationEmail('Test','https://evil.test'));});
test('reject control characters in pool name',()=>assert.throws(()=>organizerEmail('Test\r\nBcc: other@example.test')));
test('decision wording and private contact',()=>{assert.match(decisionEmail('Test',true).text,/approved/);assert.match(decisionEmail('Test',false).text,/declined/);assert.throws(()=>decisionEmail('Test','yes'));});
