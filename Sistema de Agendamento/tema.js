/* TEMA claro/escuro
   - Páginas do CLIENTE (index.html e cancelar.html declaram window.TEMA_PADRAO='light'): SEMPRE abrem no modo claro,
     mesmo que o celular esteja no escuro. Só ficam escuras se o cliente tocar no botão sol/lua (a escolha é lembrada).
   - Painel do dono e Central DEV (sem TEMA_PADRAO): SEGUEM o modo do aparelho (e mudam sozinhas se o celular trocar).
   - O botão sol/lua escolhe na mão. Se a escolha manual for igual ao padrão da página, volta ao automático. */
(function(){var R=document.documentElement,K='ag_tema',mq=window.matchMedia('(prefers-color-scheme: dark)'),bt=[];
function salvo(){try{var v=localStorage.getItem(K);return v=='light'||v=='dark'?v:null}catch(e){return null}}
function sys(){return window.TEMA_PADRAO||(mq.matches?'dark':'light')}
function pinta(){var t=R.dataset.tema;bt.forEach(function(b){var u=b.querySelector('use');if(u)u.setAttribute('href',t=='light'?'#i-moon':'#i-sun');
 b.setAttribute('aria-label',t=='light'?'Mudar para o modo escuro':'Mudar para o modo claro');b.title=salvo()?'Tema escolhido por você':(window.TEMA_PADRAO?'Modo claro (padrão)':'Seguindo o modo do aparelho')})}
function aplica(){var t=salvo()||sys(),m=document.querySelector('meta[name=theme-color]');R.dataset.tema=t;R.style.colorScheme=t;
 if(!m&&document.head){m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m)}if(m)m.content=t=='dark'?'#000000':'#f7f7fd';pinta();return t}
aplica();
var on=function(){if(!salvo())aplica()};mq.addEventListener?mq.addEventListener('change',on):mq.addListener&&mq.addListener(on);
window.addEventListener('storage',function(e){if(e.key==K)aplica()});
window.Tema={
 get:function(){return R.dataset.tema},
 alterna:function(){var n=R.dataset.tema=='light'?'dark':'light';try{if(n==sys())localStorage.removeItem(K);else localStorage.setItem(K,n)}catch(e){}return aplica()},
 liga:function(b,fn){if(!b)return;bt.push(b);pinta();b.addEventListener('click',function(){Tema.alterna();fn&&fn()})}};
})();
