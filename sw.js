const VERSION="41de3dc621f445b0";
const FILES=["apple-touch-icon.png","assets/index-B8TySM1T.css","assets/index-CNrzMQj_.js","assets/pdf.worker.min-yatZIOMy.mjs","icon-192.png","icon-512.png","icon-maskable.png","index.html","manifest.webmanifest"];
const PREFIX='nocturne-shell:'+self.registration.scope+':';
const CACHE=PREFIX+VERSION;
const shell=new URL('index.html',self.registration.scope).href;
const urls=new Set(FILES.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll([...urls])).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
  // Never cache API responses, login, PDF downloads, or signed URLs in the worker.
  if(request.mode==='navigate'){
    if(url.pathname!==new URL(self.registration.scope).pathname&&url.pathname!==new URL(shell).pathname)return;
    event.respondWith(fetch(request).catch(async()=>await caches.match(shell,{cacheName:CACHE})||Response.error()));
    return;
  }
  if(urls.has(url.href)){
    event.respondWith(caches.match(url.href,{cacheName:CACHE}).then(hit=>hit||fetch(request)));
  }
});
