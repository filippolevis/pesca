/* Cache dell'app per l'uso offline. Le previsioni sono salvate dall'app stessa. */
const V='pa-v4';
const SHELL=['./','index.html','style.css?v=4','data.js?v=4','app.js?v=4','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','vendor/geotiff.js','vendor/d3-array.min.js','vendor/d3-contour.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET')return;
 const shell=u.origin===location.origin||u.hostname==='cdnjs.cloudflare.com'||u.hostname.endsWith('fonts.googleapis.com')||u.hostname.endsWith('fonts.gstatic.com');
 if(!shell)return; /* meteo, mappe e batimetria: sempre dalla rete */
 e.respondWith(caches.open(V).then(async c=>{
  const hit=await c.match(e.request);
  const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);
  return hit||net;
 }));
});
