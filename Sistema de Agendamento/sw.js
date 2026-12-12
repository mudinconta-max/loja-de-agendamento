// Service worker mínimo: só deixa o painel instalável. Não guarda nada (sempre busca a versão nova).
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',()=>{});
