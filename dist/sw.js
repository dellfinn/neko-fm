const version='neko-static-16'
const paths=['./','index.html','style.css','icons.js','ambientes.js','lugares.js','app.js','room.js','companions.js','extras.js','clima.js','privacy.js','rio.js','calendario.js','bossa.js','br.json','media.js','offline.js','p-bold.woff2','pixel.woff2','silk.woff2','font.woff2','creditos.txt']
const allowed=new Set(paths.map(path=>new URL(path,self.registration.scope).pathname))
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(paths.map(path=>new Request(path,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 // Retain already downloaded scenes and recordings across the player update.
 const keys=await caches.keys()
 if(keys.includes('neko-static-15')){
  const old=await caches.open('neko-static-15'),current=await caches.open(version)
  for(const req of await old.keys()){
   if(/\.(webp|mp3)$/.test(new URL(req.url).pathname)){
    const res=await old.match(req)
    if(res)await current.put(req,res).catch(()=>{})
   }
  }
 }
 await Promise.all(keys.filter(k=>k.startsWith('neko-static-')&&k!==version).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==self.location.origin)return
 if(/\.(webp|mp3)$/.test(u.pathname)){
  e.respondWith((async()=>{
   const cache=await caches.open(version)
   const saved=await cache.match(e.request)
   if(saved)return saved
   const res=await fetch(e.request)
   if(res.status===200)await cache.put(e.request,res.clone()).catch(()=>{})
   return res
  })())
  return
 }
 if(!allowed.has(u.pathname))return
 e.respondWith((async()=>{
  const cache=await caches.open(version)
  if(e.request.mode==='navigate'){
   try{const res=await fetch(e.request);if(res.ok)return res}catch{}
  }
  return await cache.match(e.request,{ignoreSearch:true})||fetch(e.request)
 })())
})
