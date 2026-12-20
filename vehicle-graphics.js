import {atlases} from './vehicle-atlases.js?v=0.1.12.2';
import {vehicles} from './data.js?v=0.1.12.2';
// Independently registered artwork for road-map markers; existing marker style remains unchanged.
export const vehicleGraphics={};
export function graphicFor(type){return vehicleGraphics[type]||null}
// Each source rectangle has generous margins, clipped to one sprite cell; the atlas is unmodified.
export const VEHICLE_ATLAS={src:'vehicle-art.png',width:1122,height:1402};
const asset=(x,y,w,h,fill)=>({x,y,w,h,fill});
export const vehicleSprites={
 hlf:asset(81,0,174,296,73),lf:asset(358,9,165,286,67),tsf:asset(614,35,165,265,59),dl:asset(872,0,169,293,76),
 tlf:asset(83,303,174,310,75),gwl:asset(352,303,178,310,72),mtw:asset(609,323,172,291,56),elw:asset(864,325,174,287,59),
 kdow:asset(93,682,151,211,45),tsf0:asset(346,635,166,256,57),lf20:asset(601,625,178,264,71),hlf10:asset(885,625,155,264,67),
 tlf3000:asset(84,901,160,252,68),rw:asset(337,899,182,251,68),anhaenger:asset(615,901,154,255,52),wlf:asset(884,900,159,248,72),
 ab:asset(83,1170,169,230,54)
};
const assetByKey={...vehicleSprites};
const fillFor=(name,i)=>name==='barkas'?(i===3?64:50):name==='containers'?52:name==='modules'||name==='extras'&&i<2?50:name==='historic'&&i<4?55:name==='extras'&&[7,8,9].includes(i)?55:name==='extras'&&[4,6,13].includes(i)?60:73;
for(const [name,sheet] of Object.entries(atlases))sheet.cells.forEach(([x,y,w,h],i)=>{assetByKey[name+':'+i]={x,y,w,h,fill:fillFor(name,i),atlas:sheet};});
for(const d of vehicles){if(!vehicleSprites[d.id])vehicleSprites[d.id]=assetByKey[d.art];}
export function vehicleSpriteFor(type){return assetByKey[type]||vehicleSprites[type]||null}

export function spriteStyle(type,fill=null){
 const a=vehicleSpriteFor(type);if(!a)return '';
 const {width:W,height:H,src}=a.atlas||VEHICLE_ATLAS;
 return 'background-image:url(./'+src+'?v=0.1.12.2);background-size:'+(W/a.w*100).toFixed(4)+'% '+(H/a.h*100).toFixed(4)+'%;background-position:'+(a.x/(W-a.w)*100).toFixed(4)+'% '+(a.y/(H-a.h)*100).toFixed(4)+'%;--sprite-ratio:'+(a.w/a.h).toFixed(5)+';--sprite-fill:'+Math.min(fill??a.fill,92/(a.w/a.h))+'%';
}
