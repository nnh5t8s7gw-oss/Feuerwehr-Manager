import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('./style.css',import.meta.url),'utf8');
const layers=selector=>[...css.matchAll(new RegExp(selector+'\\{([^{}]+)\\}','g'))].map(m=>m[1]).join(';');
test('Karten-Overlays können Menü und Kopfzeile nicht überdecken',()=>{
  const map=layers('#map');
  assert.match(map,/isolation:isolate/);
  const z=selector=>Number([...layers(selector).matchAll(/z-index:(\d+)/g)].at(-1)?.[1]);
  assert.ok(z('#map')<z('aside'));
  assert.ok(z('aside')<z('header'));
  assert.ok(z('header')<z('#toast'));
});
test('Mobiler Kopfbereich kann schrumpfen, Menü ist nur bei Öffnung sichtbar',()=>{
  const mobile=css.slice(css.lastIndexOf('@media(max-width:850px)',css.indexOf('.brand{flex:1 1 0')),css.indexOf('/* Einsatzarchiv */'));
  assert.match(mobile,/\.brand\{[^}]*flex:1 1 0;min-width:0;[^}]*white-space:normal/);
  assert.match(mobile,/\.header-right\{[^}]*flex:0 0 auto/);
  assert.match(mobile,/\.menu\{[^}]*flex:0 0 40px/);
  assert.match(mobile,/aside\{[^}]*visibility:hidden/);
  assert.match(mobile,/aside\.open\{visibility:visible/);
});
