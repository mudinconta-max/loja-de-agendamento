/* Marca da loja no app instalado: ícone (logo da loja ou a inicial do nome, na cor da loja) e nome no atalho.
   Troca o manifesto e o ícone da Apple na hora, com os dados da loja, para cada loja ter o próprio app.
   Se a logo não puder ser lida (sem CORS), usa a inicial do nome. Nunca trava a página. */
(function(){
var base=location.origin+location.pathname.replace(/[^\/]*$/,'');
function cores(){var S=window.Seg;try{var p=S.paleta(S.nome,S.custom);return{a:p[0],b:p[1]}}catch(e){return{a:'#2563eb',b:'#1e3a8a'}}}
function carrega(u){return new Promise(function(ok){if(!u)return ok(null);var im=new Image();im.crossOrigin='anonymous';im.onload=function(){ok(im)};im.onerror=function(){ok(null)};im.src=u})}
/* Fundo cheio na cor da loja e o conteúdo dentro de 66% do centro (seguro para ícone redondo/máscara do Android) */
function desenha(t,im,nome,C){var cv=document.createElement('canvas');cv.width=cv.height=t;var c=cv.getContext('2d'),g=c.createLinearGradient(0,0,t,t);
 g.addColorStop(0,C.a);g.addColorStop(1,C.b);c.fillStyle=g;c.fillRect(0,0,t,t);
 if(im){var r=t*.30;c.fillStyle='#fff';c.beginPath();c.arc(t/2,t/2,r*1.1,0,7);c.fill();c.save();c.beginPath();c.arc(t/2,t/2,r,0,7);c.clip();
  var s=Math.max(2*r/im.width,2*r/im.height),w=im.width*s,h=im.height*s;c.drawImage(im,t/2-w/2,t/2-h/2,w,h);c.restore()}
 else{var ini=(String(nome||'').trim().charAt(0)||'A').toUpperCase();c.fillStyle='#fff';c.font='800 '+Math.round(t*.46)+'px Inter,Helvetica,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(ini,t/2,t/2+t*.02)}
 return cv.toDataURL('image/png')}
function icones(E){return carrega(E&&E.logo).then(function(im){var C=cores();
 function f(t){try{return desenha(t,im,E&&E.nome,C)}catch(e){return desenha(t,null,E&&E.nome,C)}}   // logo sem CORS "suja" o canvas: cai para a inicial
 return{i180:f(180),i192:f(192),i512:f(512)}})}
/* Nome curto do atalho (cabe ~12 letras): tira "do/da/de" e a palavra genérica do começo (Barbearia, Studio...) para sobrar o que identifica a loja */
function curto(n){n=String(n||'').trim();if(n.length<=12)return n;var G=/^(barbearia|barber|salão|salao|studio|estúdio|estudio|espaço|espaco|clínica|clinica|nail|beauty)$/i,S=/^(do|da|de|dos|das|e)$/i,w=n.split(/\s+/).filter(function(x){return!S.test(x)});
 if(w.length>1&&G.test(w[0]))w=w.slice(1);var j=w.join(' ');return j.length<=12?j:w[0].slice(0,12)}
/* E = dados da loja (nome, logo). o.start = página que abre o app (painel.html ou index.html) */
function aplica(E,o){o=o||{};try{return icones(E).then(function(ic){
 var nome=String((E&&E.nome)||'Agendamento').trim().slice(0,30)||'Agendamento',ct=curto(nome),
  m={name:nome,short_name:ct,start_url:base+(o.start||'index.html'),scope:base,display:'standalone',background_color:'#f7f7fd',theme_color:'#f7f7fd',
   icons:[{src:ic.i192,sizes:'192x192',type:'image/png',purpose:'any maskable'},{src:ic.i512,sizes:'512x512',type:'image/png',purpose:'any maskable'}]};
 var mf=document.querySelector('link[rel=manifest]');if(!mf){mf=document.createElement('link');mf.rel='manifest';document.head.appendChild(mf)}
 mf.href=URL.createObjectURL(new Blob([JSON.stringify(m)],{type:'application/manifest+json'}));
 var ai=document.querySelector('link[rel=apple-touch-icon]');if(!ai){ai=document.createElement('link');ai.rel='apple-touch-icon';document.head.appendChild(ai)}ai.href=ic.i180;
 var tt=document.querySelector('meta[name=apple-mobile-web-app-title]');if(!tt){tt=document.createElement('meta');tt.name='apple-mobile-web-app-title';document.head.appendChild(tt)}tt.content=ct;
 return{nome:nome,curto:ct,icones:ic}}).catch(function(){return null})}catch(e){return Promise.resolve(null)}}
window.Marca={icones:icones,aplica:aplica};
})();
