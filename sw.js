const C='nd64',SH=['./','index.html','manifest.webmanifest','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SH.map(u=>new Request(u,{cache:'reload'})))).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* So os arquivos do app passam pelo cache; chamadas de IA/USDA (com chave) nunca sao guardadas. Internet lenta (4 s) = abre a copia salva. */
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==self.location.origin)return;
 const old=()=>caches.match(q,{ignoreSearch:true}),net=fetch(q,{cache:'reload'}).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(q.url.split('?')[0],x))}return r});
 net.catch(()=>{});
 e.respondWith(Promise.race([net,new Promise(r=>setTimeout(r,4000)).then(()=>old()).then(r=>r||net)]).catch(()=>old().then(r=>r||Response.error())))});
