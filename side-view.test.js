import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {vehicles,rooms} from './data.js';
import {sideSprites,sideAtlases} from './side-vehicle-atlases.js';
import {vehicleSpriteFor,spriteStyle} from './vehicle-graphics.js';
import {roomSpriteStyle} from './station-graphics.js';
test('Alle 113 Fahrzeugausführungen sind neuen horizontalen Einzelgrafiken zugeordnet',()=>{
 const keys=vehicles.flatMap(v=>v.variants.map(m=>m.art));assert.equal(keys.length,113);
 assert.equal(Object.keys(sideSprites).length,113);
 assert.equal(new Set(keys).size,keys.length);
 assert.equal(new Set(keys.map(k=>{const a=vehicleSpriteFor(k);return [a.atlas.src,a.x,a.y,a.w,a.h].join(':')})).size,keys.length);
 for(const k of keys){const a=vehicleSpriteFor(k);assert.ok(a.w>a.h,k);assert.match(a.atlas.src,/^seite-fahrzeuge-/);assert.match(spriteStyle(k),/--garage-width:/);}
 assert.equal(sideSprites['historic:5'].atlas.src,'seite-fahrzeuge-w50.webp');
 for(const a of Object.values(sideAtlases)){const image=readFileSync(new URL(a.src,import.meta.url));assert.equal(image.subarray(8,12).toString(),'WEBP')}
});
test('Seitliche Fahrzeughalle ist separat von Fahrzeugen; normale Raumbilder unverändert',()=>{
 assert.match(roomSpriteStyle('halle'),/halle-seitenansicht\.webp/);
 for(const r of rooms.filter(r=>r.id!=='halle'))assert.doesNotMatch(roomSpriteStyle(r.id),/halle-seitenansicht/);
 const css=readFileSync(new URL('style.css',import.meta.url),'utf8');
 assert.match(css,/\.garage-card \.room-art\{aspect-ratio:2\/1/);
 assert.match(css,/@media\(max-width:620px\)\{\.floor\.graphical-floor\.garage-grid\{grid-template-columns:1fr\}/);
});
