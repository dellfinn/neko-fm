const version='neko-static-14'
const paths=['./','index.html','style.css','icons.js','app.js','room.js','companions.js','extras.js','clima.js','privacy.js','rio.js','calendario.js','bossa.js','br.json','offline.js','p-bold.woff2','pixel.woff2','silk.woff2','font.woff2','creditos.txt']
const allowed=new Set(paths.map(path=>new URL(path,self.registration.scope).pathname))
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(paths.map(path=>new Request(path,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith('neko-static-')&&k!==version).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==self.location.origin||!allowed.has(u.pathname))return
 e.respondWith((async()=>{
  const cache=await caches.open(version)
  if(e.request.mode==='navigate'){
   try{const res=await fetch(e.request);if(res.ok)return res}catch{}
  }
  return await cache.match(e.request,{ignoreSearch:true})||fetch(e.request)
 })())
})
