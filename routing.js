// OSRM demo service for non-commercial alpha tests. No request on animation frames.
export const ROUTER='https://router.project-osrm.org/route/v1/driving/';
export function km(a,b){const r=Math.PI/180,dy=(b[0]-a[0])*r,dx=(b[1]-a[1])*r;const h=Math.sin(dy/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dx/2)**2;return 6371*2*Math.asin(Math.sqrt(Math.min(1,h)))}
export function fallbackRoute(from,to){const distance=km(from,to);return {points:[from,to],km:distance,seconds:Math.max(120,distance*90),source:'estimate'}}
export function decodeRoute(json){const r=json?.routes?.[0];if(json?.code!=='Ok'||!r||!Number.isFinite(r.distance)||!Number.isFinite(r.duration)||r.distance<0||r.duration<0||!Array.isArray(r.geometry?.coordinates)||r.geometry.coordinates.length<2)throw Error('Keine Straßenroute');let points=r.geometry.coordinates.map(p=>[p[1],p[0]]);if(points.some(p=>!p.every(Number.isFinite)))throw Error('Ungültige Route');return {points,km:r.distance/1000,seconds:Math.max(120,r.duration),source:'road'}}
export function routePosition(route,f,reverse=false){let p=route.points,ratio=Math.max(0,Math.min(1,reverse?1-f:f)),lengths=p.slice(1).map((q,i)=>km(p[i],q)),total=lengths.reduce((a,b)=>a+b,0),left=ratio*total;for(let i=0;i<lengths.length;i++){if(left<=lengths[i]||i===lengths.length-1){let t=lengths[i]?Math.min(1,left/lengths[i]):0;return {pos:p[i].map((n,j)=>n+(p[i+1][j]-n)*t),bearing:(Math.atan2((p[i+1][1]-p[i][1])*Math.cos(p[i][0]*Math.PI/180),p[i+1][0]-p[i][0])*180/Math.PI+(reverse?180:0)+360)%360}}left-=lengths[i]}return {pos:p[0],bearing:0}}
export const travelMs=(v,from,to,returning=false)=>Math.round((v.route?.source==='road'?v.route.seconds:fallbackRoute(from,to).seconds)*1000*(returning?1:.5)*(v.towId?1.2:1));
export function tripProgress(v,now,from,to){let duration=travelMs(v,from,to,v.status==='returning'),start=Number.isFinite(v.driveStart)?v.driveStart:v.until-duration;return Math.max(0,Math.min(1,(now-start)/Math.max(1,v.until-start)))}
export function countdown(ms){let n=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
const cache=new Map(),pending=new Map();let queue=Promise.resolve();
export function requestRoute(from,to,fetcher=globalThis.fetch){const key=[...from,...to].map(n=>n.toFixed(5)).join(',');if(cache.has(key))return Promise.resolve(cache.get(key));if(pending.has(key))return pending.get(key);
 const job=queue.then(async()=>{let controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);try{const coords=[from,to].map(p=>p.slice().reverse().join(',')).join(';');let r=await fetcher(ROUTER+coords+'?overview=full&geometries=geojson&steps=false',{signal:controller.signal});if(!r.ok)throw Error('Routing nicht verfügbar');let route=decodeRoute(await r.json());cache.set(key,route);return route}catch{return fallbackRoute(from,to)}finally{clearTimeout(timer)}});pending.set(key,job);job.finally(()=>pending.delete(key));queue=job.then(()=>new Promise(r=>setTimeout(r,1100)));return job}

// Route to the point where a vehicle was recalled; retain map geometry for its return.
export function prefixRoute(route,fraction){
 const f=Math.max(0,Math.min(1,fraction)),point=routePosition(route,f).pos,pts=route.points;
 const lengths=pts.slice(1).map((q,i)=>km(pts[i],q));let left=f*lengths.reduce((a,b)=>a+b,0),cut=[pts[0]];
 for(let i=0;i<lengths.length;i++){if(left<=lengths[i]||i===lengths.length-1){cut.push(point);break;}cut.push(pts[i+1]);left-=lengths[i];}
 return {...route,points:cut,km:route.km*f,seconds:route.seconds*f};
}
