/* Instalar o site como aplicativo (lado do cliente).
   - Cria o manifesto na hora com o nome da loja (cada cliente do projeto tem um nome diferente).
   - Android/Chrome: botão "Instalar" abre o aviso do sistema. iPhone: mostra o passo a passo (Compartilhar > Tela de Início).
   - Não aparece se o site já estiver aberto como aplicativo. */
(()=>{try{
const std=matchMedia('(display-mode: standalone)').matches||navigator.standalone;if(std)return;
const base=location.origin+location.pathname.replace(/[^\/]*$/,''),nome=()=>(document.title||'Agendamento').slice(0,30);
let mf;const monta=()=>{const m={name:nome(),short_name:nome().slice(0,12),start_url:base+'index.html',scope:base,display:'standalone',background_color:'#f7f4ec',theme_color:'#0b0b0a',
 icons:[{src:base+'icon-192.png?v=3',sizes:'192x192',type:'image/png',purpose:'any'},{src:base+'icon-512.png?v=3',sizes:'512x512',type:'image/png',purpose:'any'},{src:base+'icon-maskable-192.png?v=4',sizes:'192x192',type:'image/png',purpose:'maskable'},{src:base+'icon-maskable-512.png?v=4',sizes:'512x512',type:'image/png',purpose:'maskable'}]};
 if(!mf){mf=document.createElement('link');mf.rel='manifest';document.head.appendChild(mf)}
 mf.href=URL.createObjectURL(new Blob([JSON.stringify(m)],{type:'application/manifest+json'}))};
const ai=document.createElement('link');ai.rel='apple-touch-icon';ai.href='apple-touch-icon.png?v=3';document.head.appendChild(ai);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
let ev=null;const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;mostra()});
addEventListener('appinstalled',()=>{const b=document.getElementById('ins');b&&b.remove()});
let b;const mostra=()=>{if(b||document.getElementById('ins'))return;const ctl=document.querySelector('.top .ctl');if(!ctl)return;
 b=document.createElement('button');b.id='ins';b.className='btn sm';b.type='button';b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>Instalar';b.setAttribute('aria-label','Instalar o aplicativo no celular');
 b.onclick=async()=>{if(ev){ev.prompt();try{await ev.userChoice}catch(e){}ev=null;b.remove();return}
  let d=document.getElementById('insd');if(!d){d=document.createElement('dialog');d.id='insd';d.innerHTML='<form method="dialog"><h2>Instalar o aplicativo</h2><p class="mut" id="insp"></p><div class="ctl"><button class="btn gold" value="ok">Entendi</button></div></form>';document.body.appendChild(d)}
  document.getElementById('insp').innerHTML=ios?'No iPhone, abra este site no <b>Safari</b>, toque em <b>Compartilhar</b> (quadrado com seta) e escolha <b>Adicionar à Tela de Início</b>.':'No menu do navegador (⋮), toque em <b>Instalar aplicativo</b> ou <b>Adicionar à tela inicial</b>.';
  d.showModal()};
 ctl.insertBefore(b,ctl.firstChild)};
monta();
// iPhone não dispara o evento de instalação: mostra o botão direto. No Android ele aparece quando o Chrome liberar a instalação.
if(ios)addEventListener('DOMContentLoaded',mostra),setTimeout(mostra,1500);else setTimeout(()=>{if(!ev&&/android/i.test(navigator.userAgent))mostra()},3000);
}catch(e){}})();
