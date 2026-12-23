import test from 'node:test';
import assert from 'node:assert/strict';
import {dashboardController} from './dashboard-controller.mjs';
test('approval refreshes server data',async()=>{let reads=0,decision;const c=dashboardController({client:{dashboard:async()=>({count:++reads}),decision:async(...a)=>{decision=a}},render:()=>{},status:()=>{}});assert.equal(await c.load('pool'),true);assert.equal(await c.approve('request'),true);assert.deepEqual(decision,['pool','request',true]);assert.equal(reads,2);});
test('failed load blocks mutations',async()=>{let called=false;const c=dashboardController({client:{dashboard:async()=>{throw Error()},payment:async()=>{called=true}},render:()=>{},status:()=>{}});assert.equal(await c.load('pool'),false);assert.equal(await c.setPaid('request',true),false);assert.equal(called,false);});
test('concurrent mutations blocked',async()=>{let release;const c=dashboardController({client:{dashboard:async()=>({}),decision:()=>new Promise(r=>{release=r})},render:()=>{},status:()=>{}});await c.load('pool');const pending=c.approve('r');assert.equal(await c.decline('r'),false);release();assert.equal(await pending,true);});
