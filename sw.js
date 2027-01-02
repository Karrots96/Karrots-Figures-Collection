const FILES=["art-bar-54e95aba.webp", "art-bg-83934c09.jpg", "art-box-bfc404f6.webp", "art-card-afe44a85.webp", "art-head-5be132d6.jpg", "art-logo-314e9bcf.webp", "art-strip-535dddf1.jpg", "art-thumb-b0b82498.jpg", "art-wide-279ca6b2.jpg", "art22-bar-4fc995a4.webp", "art22-bg-07b203ac.jpg", "art22-box-8a358a8e.webp", "art22-card-df9a67d2.webp", "art22-head-cb49ceca.jpg", "art22-logo-60e5be6c.webp", "art22-strip-764acb3b.webp", "art22-thumb-c9720f7a.jpg", "art22-wide-71280217.jpg", "artnf-bar-9ad3b9f1.webp", "artnf-bg-bc71cd98.jpg", "artnf-box-8ec92c6d.webp", "artnf-card-99f6b186.webp", "artnf-head-b5960a0f.jpg", "artnf-logo-c9dcd45e.webp", "artnf-strip-dbbc3c66.webp", "artnf-thumb-3d73edcf.jpg", "artnf-wide-0ce469e3.jpg", "artsd-bar-6cc6f838.webp", "artsd-bg-1ab479d7.jpg", "artsd-box-c92b7c1c.webp", "artsd-card-73001d5b.webp", "artsd-head-fa56fdb4.jpg", "artsd-logo-adc2d240.webp", "artsd-strip-72400b5c.webp", "artsd-thumb-41f3a3a6.jpg", "artsd-wide-d3fdf33b.jpg", "arttna-bar-b5a9922b.webp", "arttna-bg-845a59a3.jpg", "arttna-box-2f9255cc.webp", "arttna-card-25cff24e.webp", "arttna-head-329c46da.jpg", "arttna-logo-10aaf3aa.webp", "arttna-strip-da7e79bc.webp", "arttna-thumb-27282d28.jpg", "arttna-wide-a629645a.jpg", "font-4e38e236.woff", "font22-63477a8e.woff", "fontnf-1ba672be.woff", "fontnm-belt-9f2b34d7.woff", "fontnm-speed-61cc35d1.woff", "fontsd-51e68a3a.woff", "fonttna-b3a71b1a.woff"];
const CACHE='karrot-d2c0873474',LIB='karrot-lib',MAN='karrot-manual',VER=49,APP=['./','index.html','manifest.webmanifest','icon.png',...FILES];
const fresh=u=>new Request(u,{cache:'reload'});
// the page itself must arrive whole, or the old version stays
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(['./','index.html'].map(fresh));await Promise.allSettled(APP.slice(2).map(u=>c.add(fresh(u))))}).then(()=>self.skipWaiting())));
// keep the downloaded libraries, drop the files of older versions
self.addEventListener('activate',e=>e.waitUntil((async()=>{const lib=await caches.open(LIB);
 for(const k of await caches.keys()){if(k===CACHE||k===LIB||k===MAN||!k.startsWith('karrot-'))continue;const old=await caches.open(k);
  for(const r of await old.keys())if(new URL(r.url).origin!==location.origin){const res=await old.match(r);if(res)await lib.put(r,res)}
  await caches.delete(k)}
 // a version loaded by hand stays until the server has one at least as new
 const man=await (await caches.open(MAN)).match('version.json');if(!man||(await man.json()).v<=VER)await caches.delete(MAN);
 await self.clients.claim()})()));
const read=id=>new Promise((ok,no)=>{const o=indexedDB.open('karrot',1);o.onupgradeneeded=()=>{o.result.createObjectStore('docs');o.result.createObjectStore('files')};
 o.onerror=()=>no(o.error);o.onsuccess=()=>{const d=o.result,r=d.transaction('files').objectStore('files').get(id);r.onsuccess=()=>{d.close();ok(r.result)};r.onerror=()=>{d.close();no(r.error)}}});
// Safari only plays audio and video when byte ranges are honoured
async function local(req,id){const f=await read(id);if(!f)return new Response('',{status:404});
 const size=f.data.byteLength,m=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||''),head={'Content-Type':f.type||'application/octet-stream','Accept-Ranges':'bytes'};
 if(!m)return new Response(f.data,{headers:{...head,'Content-Length':size}});
 const start=m[1]?+m[1]:Math.max(0,size-+m[2]),end=m[1]&&m[2]?Math.min(+m[2],size-1):size-1;
 return new Response(f.data.slice(start,end+1),{status:206,headers:{...head,'Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':end-start+1}})}
self.addEventListener('fetch',e=>{const req=e.request,url=new URL(req.url);if(req.method!=='GET')return;
 const i=url.pathname.indexOf('/blob-store/');
 if(url.origin===location.origin&&i>=0){e.respondWith(local(req,url.pathname.slice(i+12)));return}
 const lib=/^(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(url.hostname);
 if(!lib&&url.origin!==location.origin)return;
 // what is already on the device is shown at once; the page itself is refreshed behind it
 const job=(async()=>{const cache=await caches.open(lib?LIB:CACHE),own=lib?null:await (await caches.open(MAN)).match(req,{ignoreSearch:true}),hit=own||await cache.match(req,{ignoreSearch:!lib});
  const page=!lib&&(req.mode==='navigate'||url.pathname.endsWith('/index.html'));
  const net=()=>fetch(page?new Request(req.url,{cache:'no-cache'}):req).then(res=>{if(res.ok&&res.status!==206)cache.put(req,res.clone());return res});
  if(hit){if(page&&!own)e.waitUntil(net().catch(()=>{}));
   // Safari asks for songs in pieces
   const m=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||'');if(!m)return hit;
   const data=await hit.arrayBuffer(),size=data.byteLength,start=m[1]?+m[1]:Math.max(0,size-+m[2]),end=m[1]&&m[2]?Math.min(+m[2],size-1):size-1;
   return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':hit.headers.get('content-type')||'','Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':end-start+1}})}
  return net()})();
 e.respondWith(job)});
