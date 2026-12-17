const prefix='cc-lector-',cacheName=prefix+'v1';
const root=self.registration.scope;
const allowed=['lector/motor.txt','lector/runtime.wasm','lector/rec.bin','lector/det.bin','lector/ort.js'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.add(new Request(new URL('index.html',root),{cache:'reload'}));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(let k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
 await self.clients.claim()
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
 if(!allowed.includes(path))return;
 event.respondWith((async()=>{
 let cache=await caches.open(cacheName),found=await cache.match(req);
 if(found)return found;
 const response=await fetch(req);
 if(response.ok){try{await cache.put(req,response.clone())}catch{}}
 return response
 })())
});
