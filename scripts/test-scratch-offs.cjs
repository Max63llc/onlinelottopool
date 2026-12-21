const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
const html=fs.readFileSync('scratch-offs/index.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const source=html.slice(html.indexOf('function topPrize('),html.indexOf('const selected=new Map();'));
const ctx=vm.createContext({});vm.runInContext(source,ctx);
const game=(left,total=20)=>({prizes:[{amt:5,left:100,total:200},{amt:100000,left,total}]});
test('inline scripts parse',()=>{assert.ok(scripts.length>=3);for(const s of scripts)new vm.Script(s)});
test('rating boundaries',()=>{for(const [n,score] of [[0,0],[1,1],[2,2],[3,3],[4,3],[5,4],[9,4],[10,5],[20,5]])assert.equal(ctx.rating(game(n)),score)});
test('top prize percentage and missing data',()=>{assert.equal(ctx.percent(game(1)),5);assert.equal(ctx.percent(game(0)),0);assert.equal(ctx.percent(game(0,0)),null);assert.equal(ctx.rating({prizes:[]}),-1);assert.equal(ctx.topPrize(game(1)).amt,100000)});
test('controls and event wiring',()=>{for(const id of ['state','query','price','sort','rating','games','official','source','load','olp-settings'])assert.equal([...html.matchAll(new RegExp('id="'+id+'"','g'))].length,1,id);assert.ok(html.includes("$('rating').onchange=render"));assert.ok(html.includes("filter_availability"));assert.ok(html.includes("matchesRating(g,$('rating').value)"));});

test('minimum rating filter',()=>{assert.equal(ctx.matchesRating(game(10),'2'),true);assert.equal(ctx.matchesRating(game(1),'2'),false);assert.equal(ctx.matchesRating(game(0),'0'),true);assert.equal(ctx.matchesRating(game(2),'0'),false);assert.equal(ctx.matchesRating({prizes:[]},'1'),false);});
