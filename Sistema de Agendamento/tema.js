/* TEMA: o site é SOMENTE no modo claro (painel, site do cliente, cancelar e Central DEV).
   - Ignora o modo escuro do aparelho e qualquer escolha antiga guardada (ag_tema).
   - Mantém a mesma API (Tema.get / alterna / liga) para o resto do código funcionar; o botão sol/lua fica escondido. */
(function(){var R=document.documentElement;
try{localStorage.removeItem('ag_tema')}catch(e){}
function aplica(){R.dataset.tema='light';R.style.colorScheme='light';var m=document.querySelector('meta[name=theme-color]');
 if(!m&&document.head){m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m)}if(m)m.content='#f7f7fd';return 'light'}
aplica();
window.Tema={get:function(){return 'light'},alterna:function(){return aplica()},liga:function(b){if(b){b.hidden=true;b.style.display='none'}}};
})();

/* TRAVA DE TELA: enquanto a janela de planos (dialog.pln) estiver aberta, a página de trás congela (não rola, nem no celular).
   Ao fechar, volta exatamente para onde estava. Funciona no cliente, na página de cancelar e no painel. */
(function(){var y=0,on=false,H=document.documentElement;
function trava(){if(on)return;on=true;y=window.pageYOffset||H.scrollTop||0;var b=document.body.style;H.style.overflowY='scroll';b.position='fixed';b.top='-'+y+'px';b.left='0';b.right='0';b.width='100%'}
function solta(){if(!on)return;on=false;var b=document.body.style;b.position=b.top=b.left=b.right=b.width='';H.style.overflowY='';window.scrollTo(0,y)}
function confere(){if(document.querySelector('dialog.pln[open]'))trava();else solta()}
function inicia(){new MutationObserver(confere).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']})}
if(document.body)inicia();else document.addEventListener('DOMContentLoaded',inicia)})();
