import test from 'node:test';
import assert from 'node:assert/strict';
import {poolInput} from './pool-form-controller.mjs';
const valid={name:' Crew ',game:'Powerball',draw:'2026-12-26',deadline:'2026-12-26T20:00:00-05:00',contribution:'10.09',limit:'25'};
test('exact integer cents and trimmed name',()=>assert.deepEqual(poolInput(valid),{name:'Crew',game:'Powerball',draw:valid.draw,deadline:valid.deadline,cents:1009,limit:25}));
test('rejects over-cap and ambiguous deadline',()=>{for(const x of [{limit:'26'},{contribution:'10.001'},{contribution:'-1'},{deadline:'2026-12-26T20:00'},{contribution:'100000.01'}])assert.throws(()=>poolInput({...valid,...x}));});
