// Service worker: deixa o painel instalável e recebe os avisos push do servidor (novo agendamento / cancelamento), mesmo com o painel fechado. Não guarda nada em cache.
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));// Versão do aplicativo: troque este texto a cada atualização para o celular reconhecer a mudança
const VERSAO_APP='2027-01-02-2';
// Sempre busca os arquivos do site direto na internet (sem o cache do navegador), para o app instalado receber a versão nova
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.mode==='navigate'||new URL(r.url).origin!==self.location.origin)return;e.respondWith(fetch(new Request(r,{cache:'no-store'})))});

// Toque no aviso do sistema: abre/volta para o painel
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const u=(e.notification.data&&e.notification.data.url)||'painel.html',alvo=new URL(u,self.registration.scope);for(const c of l){if('focus' in c&&new URL(c.url).pathname==alvo.pathname)return c.focus().then(w=>{if(w&&/#/.test(u)&&'navigate' in w)return w.navigate(u)})}return self.clients.openWindow(u)}))});

// Aviso push do servidor (Edge Function push-novo-agendamento). Sempre mostra a notificação (exigência do navegador).
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){try{d={body:e.data.text()}}catch(y){}}
 // Aviso limpo na tela do celular: título curto sem emoji, 2 linhas (cliente · serviço / quando · profissional), "Hoje, 15:00" no lugar de data seca
 const lim=t=>String(t||'').replace(/^[^\p{L}\p{N}]+/u,'').replace(/[ \t]+/g,' ').trim(),tit=lim(d.title)||'Painel',
  quando=t=>t.replace(/\b(\d{2})\/(\d{2})(?:\/\d{2,4})? (?:às|as|-)? ?(\d{1,2}:\d{2})/,(m,dd,mm,h)=>{const n=new Date(),f=x=>String(x).padStart(2,'0'),hj=f(n.getDate())+'/'+f(n.getMonth()+1),am=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),am_=f(am.getDate())+'/'+f(am.getMonth()+1),k=dd+'/'+mm;return(k==hj?'Hoje':k==am_?'Amanhã':k)+', '+h});
 let corpo=String(d.body||'').split('\n').map(x=>x.trim()).filter(Boolean);
 if(corpo.length==1){const p=corpo[0].split(' \u00b7 ');if(p.length>=3)corpo=[p.slice(0,2).join(' \u00b7 '),p.slice(2).join(' \u00b7 ')]}
 corpo=corpo.map(quando);const url=d.url||'painel.html',dev=/dev/.test(url);
 e.waitUntil(self.registration.showNotification(tit,{body:corpo.join('\n'),icon:dev?'icon-dev-192.png':'icon-192.png?v=3',badge:dev?'icon-dev-192.png':'icon-192.png?v=3',vibrate:[150,80,150],tag:d.tag||'agenda',renotify:false,timestamp:Date.now(),data:{url:url}}))});
