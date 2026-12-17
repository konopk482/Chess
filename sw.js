/* Service worker: aplikacja działa offline, a dodatki online (API, dźwięki, CDN) są cache'owane przy pierwszym użyciu.
   Przy zmianie plików aplikacji podbij VERSION — stary cache zostanie usunięty. */
const VERSION='v22';
const CORE_CACHE='trener-core-'+VERSION;
const RUNTIME_CACHE='trener-runtime-'+VERSION;
const CORE=[
 './','index.html','style.css','pieces.js','app.js','openings-db.js','pwa.js','manifest.json',
 'vendor/chess.min.js','vendor/stockfish-19-lite-single.js','vendor/stockfish-19-lite-single.wasm',
 'icons/icon.svg','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','icons/favicon-32.png'
];
/* Hosty, których odpowiedzi GET zapamiętujemy: najpierw sieć, w razie braku internetu — ostatnia kopia */
const NETWORK_FIRST=['api.chess.com','lichess.org','explorer.lichess.org'];
/* Hosty ze statycznymi plikami: kopia z cache, aktualizacja w tle */
const CACHE_FIRST=['cdn.jsdelivr.net','cdnjs.cloudflare.com'];
const RUNTIME_LIMIT=150;

/* Instalacja nowej wersji: pliki aplikacji pobierane z pominięciem pamięci HTTP przeglądarki,
   żeby nowy service worker od razu miał świeże index.html / app.js / style.css (a nie kopię z cache HTTP). */
self.addEventListener('install',e=>{
 e.waitUntil(
  caches.open(CORE_CACHE).then(c=>Promise.all(CORE.map(u=>
   fetch(new Request(u,{cache:'reload'})).then(r=>{if(r&&r.ok)return c.put(u,r)}).catch(()=>{})
  ))).then(()=>self.skipWaiting())
 );
});
self.addEventListener('activate',e=>{
 e.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>![CORE_CACHE,RUNTIME_CACHE].includes(k)).map(k=>caches.delete(k))))
   .then(()=>self.clients.claim())
 );
});
self.addEventListener('message',e=>{if(e.data==='skipWaiting')self.skipWaiting()});

async function trim(cacheName,max){
 const c=await caches.open(cacheName),keys=await c.keys();
 for(let i=0;i<keys.length-max;i++)await c.delete(keys[i]);
}
async function putRuntime(req,res){
 if(!res||!(res.ok||res.type==='opaque'))return;
 const c=await caches.open(RUNTIME_CACHE);
 await c.put(req,res.clone());
 trim(RUNTIME_CACHE,RUNTIME_LIMIT);
}
async function networkFirst(req){
 try{
  const res=await fetch(req);
  putRuntime(req,res);
  return res;
 }catch(err){
  const hit=await caches.match(req);
  if(hit)return hit;
  throw err;
 }
}
async function cacheFirst(req){
 const hit=await caches.match(req);
 if(hit){fetch(req).then(r=>putRuntime(req,r)).catch(()=>{});return hit}
 const res=await fetch(req);
 putRuntime(req,res);
 return res;
}
/* Pliki aplikacji (HTML/CSS/JS): świeża wersja z sieci, a gdy sieci brak lub jest bardzo wolna (>6 s) — kopia z cache.
   Dzięki temu aktualizacje docierają od razu, a offline aplikacja nadal działa. */
async function appFile(req){
 const c=await caches.open(CORE_CACHE);
 const fromCache=()=>c.match(req,{ignoreSearch:true});
 const net=fetch(req,{cache:'no-store'}).then(r=>{if(r&&r.ok)c.put(req,r.clone());return r});
 try{
  return await Promise.race([net,new Promise((_,rej)=>setTimeout(()=>rej(new Error('slow')),6000))]);
 }catch(err){
  const hit=await fromCache();
  if(hit)return hit;
  if(req.mode==='navigate'){const idx=await c.match('index.html');if(idx)return idx}
  try{return await net}catch(e){return new Response('Offline',{status:503,statusText:'Offline'})}
 }
}
/* Pliki niezmienne (silnik, biblioteki, ikony): z cache, pobierane tylko gdy ich brak */
async function staticFile(req){
 const c=await caches.open(CORE_CACHE);
 const hit=await c.match(req,{ignoreSearch:true});
 if(hit)return hit;
 const res=await fetch(req);
 if(res&&res.ok)c.put(req,res.clone());
 return res;
}
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin===self.location.origin){
  const p=url.pathname;
  e.respondWith(/\/(vendor|icons)\//.test(p)?staticFile(req):appFile(req));
  return;
 }
 if(NETWORK_FIRST.includes(url.hostname)){e.respondWith(networkFirst(req));return}
 if(CACHE_FIRST.includes(url.hostname)){e.respondWith(cacheFirst(req));return}
});
