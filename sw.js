/* Offline-Speicher fürs Rezeptbuch */
const V="rb-v2";
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(["./","index.html","manifest.webmanifest","icon-192.png"])).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  // Datenbank & KI immer live (App hat eigenen Zwischenspeicher)
  if(u.pathname.includes("/rest/v1/")||u.pathname.includes("/object/list/")||u.pathname.includes("/sicherung/")||u.hostname.includes("googleapis.com")&&u.pathname.includes("generateContent")||u.hostname==="api.anthropic.com")return;
  const seite=r.mode==="navigate"||(u.origin===location.origin&&/\.(html|webmanifest)$|\/$/.test(u.pathname));
  if(seite){ // erst Netz (immer neueste Version), sonst Speicher
    e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{const k=res.clone();caches.open(V).then(c=>c.put(r,k));return res}).catch(()=>caches.match(r).then(x=>x||caches.match("index.html"))));return}
  // Fotos, Schriften, Icons: erst Speicher, dann Netz
  e.respondWith(caches.match(r).then(x=>x||fetch(r).then(res=>{if(res.ok||res.type==="opaque"){const k=res.clone();caches.open(V).then(c=>c.put(r,k))}return res})));
});
