/* DEITSCHFORCE 0.96. Bump VERSION whenever any bundled file changes. */
const VERSION = '0.96';
const ROOT = self.registration.scope;
const PREFIX = 'deitschforce-pwa:' + ROOT + ':';
const CACHE = PREFIX + VERSION;
const INDEX = new URL('index.html', ROOT).href;
const ASSETS = ['index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable-512.png'].map(p=>new URL(p,ROOT).href);
self.addEventListener('install', event => {
  event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting();})());
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());
});
self.addEventListener('fetch', event => {
  const req=event.request;if(req.method!=='GET')return;
  const url=new URL(req.url);if(url.origin!==self.location.origin)return;
  const path=url.origin+url.pathname;
  const isEntry=req.mode==='navigate'&&(path===ROOT||path===INDEX);
  if(!isEntry&&!ASSETS.includes(path))return;
  event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(isEntry?INDEX:path);return cached||fetch(req);})());
});
