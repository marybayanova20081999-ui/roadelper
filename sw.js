const CACHE="roadhelper-v4";
const FILES=["./", "index.html", "style.css", "app.js", "search-data.js", "manifest.webmanifest", "img/favicon.png", "img/logo-mark.png", "fonts/montserrat-cyrillic-wght-normal.woff2", "fonts/montserrat-latin-wght-normal.woff2", "img/icon-192.png", "img/icon-512.png", "razdel-01.html", "razdel-02.html", "razdel-03.html", "razdel-04.html", "razdel-05.html", "razdel-06.html", "razdel-07.html", "razdel-08.html", "razdel-09.html", "razdel-10.html", "razdel-11.html", "razdel-12.html", "img/scheme-01.webp", "img/scheme-02.webp", "img/scheme-03.webp", "img/scheme-04.webp", "img/scheme-05.webp", "img/scheme-06.webp", "img/scheme-07.webp", "img/scheme-08.webp", "img/scheme-09.webp", "img/scheme-10.webp", "img/scheme-11.webp", "img/scheme-12.webp"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>null)))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET")return;
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{
    if(res&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}
    return res}).catch(()=>r.mode==="navigate"?caches.match("index.html"):undefined)));
});
