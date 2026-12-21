// Original illustrations in three transparent image atlases.
export const materialAtlases={"brand":{"src":"material-brand.webp","width":1983,"height":793},"th":{"src":"material-th.webp","width":1448,"height":1086},"korrektur":{"src":"material-korrektur.webp","width":1983,"height":793}};
const placements={"psa":["brand",16,14,361,358],"pa":["brand",413,10,339,361],"b":["brand",807,39,355,327],"c":["brand",1231,73,311,269],"saugschlauch":["brand",1600,50,378,298],"rohr":["brand",12,434,368,331],"verteiler":["brand",417,418,352,341],"steckleiter":["brand",1606,415,363,349],"rettung":["th",20,61,335,286],"halligan":["th",395,39,312,319],"axt":["th",745,28,294,330],"trage":["th",1100,57,333,279],"sprung":["th",15,417,334,268],"kegel":["th",437,386,212,310],"licht":["th",741,416,302,260],"saege":["th",1093,424,346,227],"binder":["th",20,740,310,315],"werkzeugkoffer":["th",375,739,334,325],"cfixkoffer":["th",733,774,341,249],"faltdreieck":["th",1111,744,302,320],"pumpe":["korrektur",102,42,862,721],"schaum":["korrektur",1227,31,552,726]};
export const materialSprites=Object.fromEntries(Object.entries(placements).map(([k,[sheet,x,y,w,h]])=>[k,{x,y,w,h,atlas:materialAtlases[sheet]}]));
export function itemIconStyle(key){
 const g=materialSprites[key];if(!g)return '';
 const {x,y,w,h,atlas:a}=g;
 const width=90*Math.min(1,w/h),height=90*Math.min(1,h/w);
 const pos=(n,total,size)=>total===size?0:n/(total-size)*100;
 return '--item-w:'+width.toFixed(3)+'%;--item-h:'+height.toFixed(3)+'%;background-image:url(./'+a.src+'?v=0.1.18);background-size:'+(a.width/w*100).toFixed(5)+'% '+(a.height/h*100).toFixed(5)+'%;background-position:'+pos(x,a.width,w).toFixed(5)+'% '+pos(y,a.height,h).toFixed(5)+'%';
}
