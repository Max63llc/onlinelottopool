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

test('comparison selection, removal and clear controls',()=>{
 const nodes=new Map();
 function node(){return {children:[],hidden:true,disabled:false,append(n){this.children.push(n)},replaceChildren(){this.children=[]},setAttribute(){},querySelectorAll(){return []},focus(){},scrollIntoView(){}}}
 const $=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)};
 const sandbox=vm.createContext({$,money:n=>String(n),el:(tag,value,parent)=>{const n=node();n.textContent=value;parent.append(n);return n}});
 vm.runInContext(html.slice(html.indexOf('function topPrize('),html.indexOf('function render(')),sandbox);
 const run=s=>vm.runInContext(s,sandbox);
 run('selected.set("1",{n:1,name:"One",cost:5,prizes:[]});updateComparison()');
 assert.equal($('compare-count').textContent,'1 of 3 tickets selected');
 assert.equal($('compare-open').disabled,true);
 run('selected.set("2",{n:2,name:"Two",cost:10,prizes:[]});updateComparison()');
 assert.equal($('compare-open').disabled,false);
 $('compare-open').onclick();
 assert.equal($('comparison').hidden,false);
 run('selected.set("3",{n:3,name:"Three",cost:20,prizes:[]});updateComparison()');
 assert.equal($('compare-count').textContent,'3 of 3 tickets selected');
 const table=$('compare-table').children[0],body=table.children[1],last=body.children.at(-1);
 last.children[1].children[0].onclick();
 assert.equal($('compare-count').textContent,'2 of 3 tickets selected');
 $('compare-clear').onclick();
 assert.equal($('comparison').hidden,true);
 assert.equal($('compare-bar').hidden,true);
});
test('comparison wiring and attribution contracts',()=>{
 for(const id of ['comparison','compare-table','compare-bar','compare-count','compare-open','compare-clear'])assert.equal([...html.matchAll(new RegExp('id="'+id+'"','g'))].length,1,id);
 assert.ok(html.includes('selected.size<3'));
 assert.ok(html.includes('check.disabled=!check.checked&&selected.size>=3'));
 assert.ok(html.includes('check.checked=selected.has(check.value)'));
 assert.ok(html.includes('if(loadedState!==code){selected.clear()'));
 assert.ok(html.includes('href="https://smartscratcherapp.com">Data from SmartScratcher'));
});

test('snapshot freshness uses UTC calendar dates and validates dates',()=>{const now=Date.parse('2026-12-22T01:00:00Z');for(const date of ['2026-12-22','2026-12-21'])assert.equal(ctx.snapshotFreshness(date,now).kind,'recent');const stale=ctx.snapshotFreshness('2026-12-20',now);assert.equal(stale.kind,'stale');assert.match(stale.text,/2 days ago/);for(const date of ['2026-12-23','2026-02-30','bad','',null])assert.equal(ctx.snapshotFreshness(date,now).kind,'unknown');assert.equal(ctx.snapshotFreshness('2026-12-20',NaN).kind,'unknown');});

test('verified provider links use game number and state fallback',()=>{
 const first=ctx.smartScratcherLink('fl',1555),second=ctx.smartScratcherLink('fl','1627');
 assert.equal(first.href,'https://www.smartscratcherapp.com/scratchers/florida/1555-500x-the-cash/');assert.equal(first.individual,true);
 assert.equal(second.href,'https://www.smartscratcherapp.com/scratchers/florida/1627-500x-the-cash/');
 assert.equal(ctx.smartScratcherLink('fl',99999).individual,false);
 assert.equal(ctx.smartScratcherLink('fl',99999).href,'https://www.smartscratcherapp.com/scratchers/florida/');
 assert.equal(ctx.smartScratcherLink('dc',1555).href,'https://www.smartscratcherapp.com/scratchers/washington-dc/');
 assert.equal(ctx.smartScratcherLink('tx',1555).individual,false);assert.equal(ctx.smartScratcherLink('__proto__',1555),null);
 const codes=Object.keys(vm.runInContext('smartStatePaths',ctx));assert.equal(codes.length,25);
 for(const code of codes)assert.match(ctx.smartScratcherLink(code).href,/^https:\/\/www\.smartscratcherapp\.com\/scratchers\/[a-z-]+\/$/);
 assert.ok(html.includes("addSmartLink(el('p','',card),data.state,g.n)"));
});
