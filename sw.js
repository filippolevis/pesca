/* App installabile: prima la rete (così ogni apertura prende l'ultima versione), la cache solo senza connessione. */
const V='pa-v11';
const SHELL=['./','index.html','style.css?v=11','data.js?v=11','app.js?v=11','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','vendor/geotiff.js','vendor/d3-array.min.js','vendor/d3-contour.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 const own=u.origin===location.origin,lib=u.hostname==='cdnjs.cloudflare.com'||u.hostname.endsWith('fonts.googleapis.com')||u.hostname.endsWith('fonts.gstatic.com');
 if(u.pathname.endsWith('/sw.js')||u.pathname.endsWith('/version.json'))return;
 if(!own&&!lib)return; /* meteo, mappe e fondali: sempre dalla rete */
 if(own){
  e.respondWith(fetch(r.url,{cache:'no-store',credentials:'same-origin'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:r.mode==='navigate'}).then(h=>h||caches.match('index.html'))));
 }else{
  e.respondWith(caches.match(r).then(h=>h||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})));
 }
});
