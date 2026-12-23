import test from 'node:test';
import assert from 'node:assert/strict';
import {renderDashboard} from './dashboard-renderer.mjs';
function node(tag){return {tag,children:[],textContent:'',append(e){this.children.push(e)},replaceChildren(){this.children=[]},addEventListener(k,f){this[k]=f}}}
test('renders text and binds participant ID',async()=>{const root=node('main');root.ownerDocument={createElement:node};let id;renderDashboard(root,{pool:{name:'<img onerror=bad>'},summary:{approved:0,pending:1,collected_cents:0,outstanding_cents:0},participants:[{id:'r',name:'Alex',email:'alex@example.test',status:'pending'}]},{approve:async v=>{id=v}});assert.equal(root.children[0].textContent,'<img onerror=bad>');const buttons=root.children[2].children[0].children.filter(x=>x.tag==='button');assert.equal(buttons.length,2);await buttons[0].click();assert.equal(id,'r');});
test('clears private data on empty dashboard',()=>{const root=node('main');root.ownerDocument={createElement:node};root.children.push(node('private'));renderDashboard(root,null,{});assert.equal(root.children.length,1);assert.equal(root.children[0].textContent,'No pool loaded.');});
