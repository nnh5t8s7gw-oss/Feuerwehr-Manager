import {sideSprites} from './side-vehicle-atlases.js?v=0.1.18';
import {vehicles} from './data.js?v=0.1.18';

// Art identifiers are unchanged: saved variants still choose exactly their own illustration.
const byType=Object.fromEntries(vehicles.map(d=>[d.id,d.art]));
export const vehicleSprites=Object.fromEntries(vehicles.map(d=>[d.id,sideSprites[d.art]]));
export const VEHICLE_ATLAS=null; // all side sprites each reference their own atlas
export const vehicleGraphics={}; // map marker design is an independent feature
export function graphicFor(type){return vehicleGraphics[type]||null;}
export function vehicleSpriteFor(key){return sideSprites[key]||sideSprites[byType[key]]||null;}
export function spriteStyle(key,fill=90){
 const a=vehicleSpriteFor(key);if(!a)return '';
 const {width:W,height:H,src}=a.atlas,ratio=a.w/a.h;
 return 'background-image:url(./'+src+'?v=0.1.18);background-size:'+(W/a.w*100).toFixed(4)+'% '+(H/a.h*100).toFixed(4)+'%;background-position:'+(W===a.w?0:a.x/(W-a.w)*100).toFixed(4)+'% '+(H===a.h?0:a.y/(H-a.h)*100).toFixed(4)+'%;--sprite-ratio:'+ratio.toFixed(5)+';--sprite-fill:'+Math.min(fill,fill*ratio/1.65,94).toFixed(2)+'%;--garage-width:'+a.garageWidth+'%';
}
