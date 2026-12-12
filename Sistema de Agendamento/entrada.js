/* TELA DE ENTRADA (reutilizável para qualquer loja/empresa)
   - Nada fixo no código: usa a LOGO da loja (ou o NOME, se não houver logo) e as cores do tema (--au, --bg).
   - A marca fica guardada no aparelho: da 2ª visita em diante a entrada já abre com a logo, sem esperar a rede.
   - Entra com a logo + linha de carregamento; sai em fade quando o site está pronto (mínimo ~1,6 s para não piscar).
   - Se algo falhar (rede lenta/bloqueada), mostra a mensagem e o botão "Tentar de novo" em vez de ficar girando. */
(function(){var b=document.getElementById('boot');if(!b)return;
var K='ag_brand2',H=location.hostname,T0=Date.now(),MIN=1300,im=b.querySelector('img'),nm=b.querySelector('b'),atual='',pronto=0,saiu=0,logoOk=1;
function mostra(n,l){if(n&&nm.textContent!=n)nm.textContent=n;
 if(l&&l!=atual){atual=l;logoOk=0;im.onload=function(){logoOk=1;b.classList.add('on','lg');tenta()};im.onerror=function(){logoOk=1;im.hidden=true;b.classList.remove('lg');b.classList.add('on');tenta()};im.src=l;im.hidden=false}
 else if(!l){b.classList.remove('lg');im.hidden=true;if(n)b.classList.add('on')}}
try{var c=JSON.parse(localStorage.getItem(K));if(c&&c.h==H)mostra(c.n,c.l)}catch(e){}
function tira(){if(saiu)return;saiu=1;clearTimeout(f1);b.classList.add('fim');setTimeout(function(){b.remove()},800)}
function tenta(){if(!pronto||saiu)return;var r=MIN-(Date.now()-T0);if(!logoOk&&Date.now()-T0<2500)return;setTimeout(tira,Math.max(0,r))}
var f1=setTimeout(function(){window.Entrada.erro('A conexão está lenta ou bloqueada neste aparelho.')},25000);
b.addEventListener('click',function(){if(pronto)tira()});
window.Entrada={
 /* chamada assim que os dados da loja chegam */
 marca:function(n,l){mostra(n,l);try{localStorage.setItem(K,JSON.stringify({h:H,n:n||'',l:l||''}))}catch(e){}if(!l&&!n)b.classList.add('on');setTimeout(function(){logoOk=1;tenta()},2500)},
 /* chamada quando o site já está desenhado por baixo */
 fim:function(){pronto=1;tenta()},
 erro:function(m,tentar){clearTimeout(f1);pronto=0;b.classList.remove('fim');b.classList.add('err','on');
  var k=b.querySelector('.bk');k.innerHTML='';var p=document.createElement('p'),a=document.createElement('button');p.textContent=m||'Não foi possível carregar.';a.type='button';a.textContent='Tentar de novo';a.onclick=function(){location.reload()};k.append(p,a)}}
})();
