import test from 'node:test';import assert from 'node:assert/strict';
test('Alle Hauptansichten werden ohne Laufzeitfehler aufgebaut',async()=>{
 const nodes=new Map(), listeners={};const node=()=>({innerHTML:'',textContent:'',className:'',classList:{add(){},remove(){},toggle(){}},clientWidth:800,clientHeight:450,open:false});
 globalThis.document={querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},addEventListener(n,f){listeners[n]=f},activeElement:null};
 globalThis.localStorage={getItem(){return null},setItem(){}};const original=globalThis.setInterval;globalThis.setInterval=()=>{};
 try{await import('../src/app.js');for(let p of ['overview','map','stations','people','training','fleet','stock','aao','calls','settings']){listeners.click({target:{closest(q){return q==='[data-page]'?{dataset:{page:p}}:null}}});assert.match(nodes.get('#main').innerHTML,/<h1>/);assert.ok(nodes.get('#main').innerHTML.length>200)}}finally{globalThis.setInterval=original}
});
