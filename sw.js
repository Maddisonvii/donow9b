const CACHE='donow9b-v1';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
// Alle Do-Now-Apps liegen auf derselben Webadresse und sehen dieselben Caches:
// eigene alte Versionen löschen, aus fremden Caches nur eigene Dateien entfernen
const PREFIX=CACHE.replace(/\d+$/,'');
async function cleanUp(){
  for(const n of await caches.keys()){
    if(n===CACHE)continue;
    if(n.startsWith(PREFIX)){await caches.delete(n);continue}
    const c=await caches.open(n);
    for(const r of await c.keys())if(r.url.startsWith(self.registration.scope))await c.delete(r);
  }
}
self.addEventListener('activate',e=>{e.waitUntil(cleanUp().then(()=>self.clients.claim()))});
// Cache zuerst (offline-fest), im Hintergrund aktualisieren
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true})).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r}).catch(()=>hit);
    return hit||net;
  }));
});
