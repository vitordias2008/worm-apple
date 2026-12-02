'use strict';
// Alterar a versão sempre que publicar arquivos novos.
const CACHE='apple-worm-shell-v8.0.0';
const assets=['index.html','style.css','engine.js','levels.js','skins.js','game.js','features.js','config.js','online.js','pwa.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','apple-touch-icon.png'];
const url=p=>new URL(p,self.registration.scope).href;
const shell=new Set(assets.map(url));
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(assets.map(p=>new Request(url(p),{cache:'reload'})));})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('apple-worm-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('message',e=>{if(e.data==='ACTIVATE_UPDATE')self.skipWaiting();});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||u.pathname.includes('/api/')||r.headers.has('Authorization'))return;
 if(r.mode==='navigate'){if(u.pathname!==new URL(self.registration.scope).pathname&&u.pathname!==new URL(url('index.html')).pathname)return;e.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(url('index.html'))||fetch(r);})());return;}
 if(shell.has(u.href))e.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(r)||fetch(r);})());
});
