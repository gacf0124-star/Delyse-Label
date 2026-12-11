/* Service worker network-first: có mạng thì lấy bản mới, mất mạng thì dùng bản đã lưu. */
const PREFIX='delyse-label-',CACHE=PREFIX+'v1.1';
const FILES=['./','index.html','firebase-config.js','manifest.webmanifest','a/180.png','a/192.png','a/512.png','a/v.json'];
const key=r=>{const u=new URL(r.url);return new Request(u.origin+u.pathname)};
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>fetch(new Request(f,{cache:'reload'})).then(r=>r.ok?c.put(key(new Request(f,{cache:'reload'})),r):0).catch(()=>0)))).then(()=>self.skipWaiting()))});
/* Chỉ xóa cache cũ của chính app này (các app khác trên cùng github.io dùng tên cache khác) */
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf(PREFIX)===0&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),k=key(r);
    try{const res=await fetch(r);if(res&&res.ok)c.put(k,res.clone());return res}
    catch(x){
      const hit=await c.match(k);if(hit)return hit;
      if(r.mode==='navigate'){const h=await c.match(new Request(new URL('index.html',self.registration.scope).href));if(h)return h}
      throw x;
    }
  })());
});
