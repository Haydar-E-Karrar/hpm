/* HPM offline shell. Holds the app files only, never your data. */
const C="hpm-dcf891b010",A=["./","./manifest.json","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png"];
const fill=()=>caches.open(C).then(c=>c.addAll(A.map(a=>new Request(a,{cache:"reload"}))));
self.addEventListener("install",e=>e.waitUntil(fill().then(()=>self.skipWaiting())));
// other apps share this address, so only ever remove HPM's own old copies
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("hpm-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  const key=r.mode==="navigate"?"./":r;
  const old=()=>caches.open(C).then(c=>c.match(key,{ignoreSearch:true}));
  const net=fetch(r,{cache:"no-cache"}).then(async x=>{if(x.ok){const c=await caches.open(C);await c.put(key,x.clone());if(r.mode==="navigate"&&!await c.match("./manifest.json"))await fill().catch(()=>{});}return x;});
  e.waitUntil(net.catch(()=>{}));
  // slow or no network: open the saved copy after 2.5 seconds
  e.respondWith(Promise.race([net.then(x=>x.ok?x:old().then(o=>o||x)),new Promise((y,n)=>setTimeout(()=>old().then(o=>o&&y(o)),2500))]).catch(()=>old().then(o=>o||Response.error())));
});
