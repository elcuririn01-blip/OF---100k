const cacheName='serralheria-pwa-v3';
const files=['/app/','/app/manifest.webmanifest','/app/icone.svg','/app/simbolo.svg?v=4','/app/simbolo.svg',
 '/app/icone-180.png','/app/icone-192.png','/app/icone-512.png','/assets/manrope.woff2',
 '/app/vendor/ph-bold.css','/app/vendor/Phosphor-Bold.woff2','/app/vendor/pdf.js',
 '/app/oficina-app.css?v=7','/app/servicos.js?v=3','/app/precos.js?v=1','/app/propostas.js?v=9','/app/caderno.js?v=1','/app/oficina.js?v=2',
 ...['audio','calculo','cliente','estrutura','ferramentas','perdas','portao','solda','tempo'].map(x=>'/app/ilustracoes/'+x+'.svg')];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 await c.addAll(files.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('serralheria-pwa-')&&k!==cacheName)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const nav=e.request.mode==='navigate'&&['/app/','/app/index.html'].includes(u.pathname);
 if(!nav&&!files.includes(u.pathname+u.search))return;
 e.respondWith((async()=>{
  const c=await caches.open(cacheName);
  if(nav){
   try{const res=await fetch(e.request);if(res.ok)return res}catch{}
   return (await c.match('/app/'))||Response.error();
  }
  return (await c.match(e.request))||fetch(e.request);
 })());
});
