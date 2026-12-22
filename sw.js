const prefix='cc-lector-',cacheName=prefix+'v7';
const root=self.registration.scope;
const allowed=['lector/motor.txt','lector/runtime.wasm','lector/rec.bin','lector/det.bin','lector/ort.js'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 const shell=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','lector/jsQR.js','lector/peerjs.min.js'];
 await cache.addAll(shell.map(path=>new Request(new URL(path,root),{cache:'reload'})));
 for(const version of (await caches.keys()).filter(n=>n===prefix+'v1'||n===prefix+'v2'||n===prefix+'v3'||n===prefix+'v4'||n===prefix+'v5'||n===prefix+'v6')){
  const old=await caches.open(version);
  for(const name of allowed){const saved=await old.match(new URL(name,root));if(saved)await cache.put(new URL(name,root),saved)}
 }
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 for(let k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(root))return;
 let path=req.url.slice(root.length).split('?')[0];
 if(req.mode==='navigate'&&(path===''||path==='index.html')){
 event.respondWith((async()=>{
 let cache=await caches.open(cacheName);
 try{const response=await fetch(req);if(response.ok){try{await cache.put(new URL('index.html',root),response.clone())}catch{}}return response}
 catch{return cache.match(new URL('index.html',root))}
 })());return
 }
 if(!allowed.includes(path)&&!['manifest.webmanifest','icon-192.png','icon-512.png','lector/jsQR.js','lector/peerjs.min.js'].includes(path))return;
 event.respondWith((async()=>{
 let cache=await caches.open(cacheName),found=await cache.match(req);
 if(found)return found;
 const response=await fetch(req);
 if(response.ok){try{await cache.put(req,response.clone())}catch{}}
 return response
 })())
});
