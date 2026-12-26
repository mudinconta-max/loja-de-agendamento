// Service worker: deixa o painel instalável e recebe os avisos push do servidor (novo agendamento / cancelamento), mesmo com o painel fechado. Não guarda nada em cache.
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',()=>{});

// Toque no aviso do sistema: abre/volta para o painel
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const u=(e.notification.data&&e.notification.data.url)||'painel.html',alvo=new URL(u,self.registration.scope);for(const c of l){if('focus' in c&&new URL(c.url).pathname==alvo.pathname)return c.focus().then(w=>{if(w&&/#/.test(u)&&'navigate' in w)return w.navigate(u)})}return self.clients.openWindow(u)}))});

// Aviso push do servidor (Edge Function push-novo-agendamento). Sempre mostra a notificação (exigência do navegador).
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){try{d={body:e.data.text()}}catch(y){}}
 e.waitUntil(self.registration.showNotification(d.title||'Painel',{body:d.body||'',icon:'icon-192.png?v=3',badge:'icon-192.png?v=3',vibrate:[200,100,200,100,400],tag:d.tag||'agenda',renotify:false,data:{url:d.url||'painel.html'}}))});
