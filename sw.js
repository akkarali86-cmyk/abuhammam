// Caches only the app shell. Business data is NEVER cached (financial accuracy).
const CACHE='abuhammam-v27';
const SHELL=['./index.html','./owner.html','./staff.html','./manifest.webmanifest','./theme.css','./ui.js','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin) return;   // Supabase & CDN go straight to network
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)));
});

// ---------- Web Push ----------
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()}catch(_){d={title:'عطارة أبو همام',body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'عطارة أبو همام',{
    body:d.body||'',icon:'./icon-192.png',badge:'./icon-192.png',dir:'rtl',lang:'ar',data:{url:d.url||'./owner.html'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const u=(e.notification.data&&e.notification.data.url)||'./owner.html';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    for(const c of l){if('focus' in c) return c.focus()}
    return clients.openWindow(u);
  }));
});
