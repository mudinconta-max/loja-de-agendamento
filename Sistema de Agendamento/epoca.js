/* ENFEITES DE ÉPOCA (site do cliente)
   - Lê epoca e os dados de Pix da loja pela função pública public_store (pelo domínio do site).
   - 'natal': neve caindo em camadas + caixinha de presente com Pix automático (só aparece se a loja tiver o Mercado Pago vinculado no painel).
   - 'anonovo': fogos de artifício em canvas.
   - 'pascoa': coelho espiando pelas bordas da tela.
   - Sem época ativa, nada muda no site. */
(function(){
var SB=window.SB; if(!SB||!SB.url) return;
var dom=location.hostname.toLowerCase();
fetch(SB.url+'/rest/v1/rpc/public_store',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({p_domain:dom})})
 .then(function(r){return r.json()}).then(function(s){ if(s&&!s.error) monta(s) }).catch(function(){});

function camada(){var c=document.createElement('div');c.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:50;overflow:hidden';document.body.appendChild(c);return c}
function canvasNa(c){var cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%';c.appendChild(cv);var ctx=cv.getContext('2d'),W,H;
 function fit(){W=cv.width=innerWidth;H=cv.height=innerHeight}fit();addEventListener('resize',fit);return{ctx:ctx,W:function(){return W},H:function(){return H}}}

function neve(){
 var c=camada(),k=canvasNa(c),fl=[];
 function escuro(){var t=document.documentElement.getAttribute('data-tema');if(t)return t=='dark';return !!(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)}
 function novo(){var q=Math.random();return{x:Math.random()*k.W(),y:Math.random()*k.H()-k.H(),r:q<.3?4.2:q<.7?2.9:1.8,v:q<.3?1.5:q<.7?.95:.55,amp:Math.random()*.9+.3,ph:Math.random()*6.28,a:q<.3?1:q<.7?.9:.75}}
 for(var i=0;i<120;i++)fl.push(novo());
 (function f(){var ctx=k.ctx,W=k.W(),H=k.H(),dark=escuro();ctx.clearRect(0,0,W,H);
  for(var i=0;i<fl.length;i++){var p=fl[i];p.y+=p.v;p.ph+=.025;p.x+=Math.sin(p.ph)*p.amp*.5;
   if(p.y>H+8){fl[i]=novo();fl[i].y=-8;continue}
   ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);
   if(dark){ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,'+(p.a*.7)+')';ctx.fill()}  // no escuro: neve mais suave, para não atrapalhar a leitura
   else{
    // no claro: flocos brancos com contorno azulado, para aparecerem no fundo claro
    ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,'+p.a+')';ctx.fill();
    ctx.lineWidth=1.1;ctx.strokeStyle='rgba(70,110,160,'+(p.a*.75)+')';ctx.stroke();
   }}
  requestAnimationFrame(f)})()}

function fogos(){
 var c=camada(),k=canvasNa(c),ctx=k.ctx,rk=[],pa=[],fl=[],pip=[];c.style.opacity='.5';
 var PAL=[['#ffd27a','#fff4d6'],['#ff5c5c','#ffd0d0'],['#5ad8ff','#e4f8ff'],['#c08bff','#f0e4ff'],['#6dff8f','#e0ffe8'],['#ffffff','#e6eeff'],['#ff9f43','#ffe2c4'],['#ff6fd8','#ffd6f2']];
 function hex(h,a){var n=parseInt(h.slice(1),16);return'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+Math.max(0,Math.min(1,a)).toFixed(3)+')'}
 // Foguete: sobe do chão, com faísca na cauda, e estoura em altura aleatória
 function lanca(){
  var W=k.W(),H=k.H(),alvo=H*(.10+Math.random()*.6);
  rk.push({x:W*(.1+Math.random()*.8),y:H+10,vx:(Math.random()-.5)*.5,vy:-(12.5+Math.random()*3),alvo:alvo,pal:PAL[Math.floor(Math.random()*PAL.length)],tipo:['esfera','esfera','anel','palmeira','duplo'][Math.floor(Math.random()*5)],rastro:[]});
 }
 // Estouro: bola de luz e um pipoco que espalha pontos de luz em todas as direções
 function estoura(r){
  var n=r.tipo=='palmeira'?70:r.tipo=='anel'?56:56+Math.floor(Math.random()*16);
  var cor2=PAL[Math.floor(Math.random()*PAL.length)];
  fl.push({x:r.x,y:r.y,life:1,c:r.pal[1]});
  pip.push({x:r.x,y:r.y,r:4,life:1});
  for(var i=0;i<n;i++){
   var a=r.tipo=='anel'?i/n*6.2832:Math.random()*6.2832;
   // distribuição em esfera: estrelas mais rápidas são menos numerosas
   var sp=r.tipo=='anel'?3.4:(1.2+Math.pow(Math.random(),.6)*4.2);
   var ex=r.tipo=='palmeira'?-.6:0; // palmeira: cai mais para baixo
   var vx=Math.cos(a)*sp,vy=Math.sin(a)*sp+ex;
   var cor=Math.random()<.2?cor2[0]:r.pal[0];
   pa.push({x:r.x,y:r.y,vx:vx,vy:vy,life:1,dec:.0065+Math.random()*.0055,c:cor,c2:Math.random()<.4?cor2[1]:r.pal[1],r:.7+Math.random()*.6,g:.028+Math.random()*.018,tr:[],sec:Math.random()<.22,pisca:Math.random()<.35,mud:.012+Math.random()*.01});
  }
 }
 var ult=0,prox=400;
 (function f(t){
  var W=k.W(),H=k.H();ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);
  if(t-ult>prox){lanca();ult=t;prox=1400+Math.random()*1200;if(Math.random()<.15)lanca()}
  ctx.globalCompositeOperation='source-over';
  // foguetes subindo, com rastro de faísca
  for(var i=rk.length-1;i>=0;i--){var r=rk[i];r.x+=r.vx;r.y+=r.vy;r.vy*=.985;r.vx*=.99;
   r.rastro.push({x:r.x,y:r.y});if(r.rastro.length>16)r.rastro.shift();
   for(var q=0;q<r.rastro.length;q++){var pt=r.rastro[q],al=q/r.rastro.length;
    ctx.beginPath();ctx.fillStyle=hex(r.pal[0],al*.6);ctx.arc(pt.x+(Math.random()-.5)*.8,pt.y+(Math.random()-.5)*.8,1.2*al+.4,0,6.283);ctx.fill()}
   ctx.beginPath();ctx.fillStyle='rgba(255,248,225,.98)';ctx.arc(r.x,r.y,2.2,0,6.283);ctx.fill();
   if(r.vy>=-1.3||r.y<=r.alvo){estoura(r);rk.splice(i,1)}}
  // pipoco: anel de luz que se expande e some
  for(var pi=pip.length-1;pi>=0;pi--){var P=pip[pi];P.life-=.06;P.r+=5;if(P.life<=0){pip.splice(pi,1);continue}
   ctx.beginPath();ctx.strokeStyle=hex('#ffffff',P.life*.5);ctx.lineWidth=2.2*P.life;ctx.arc(P.x,P.y,P.r,0,6.283);ctx.stroke()}
  // clarão
  for(var f2=fl.length-1;f2>=0;f2--){var F=fl[f2];F.life-=.1;if(F.life<=0){fl.splice(f2,1);continue}
   var rad=160*(1.15-F.life);var g=ctx.createRadialGradient(F.x,F.y,0,F.x,F.y,rad);
   g.addColorStop(0,hex('#ffffff',F.life*.85));g.addColorStop(.3,hex(F.c,F.life*.35));g.addColorStop(1,hex(F.c,0));
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(F.x,F.y,rad,0,6.283);ctx.fill()}
  // estrelas: gravidade, arrasto, rastro longo e brilho que se apaga
  for(var j=pa.length-1;j>=0;j--){var p=pa[j];
   p.vx*=.952;p.vy*=.952;p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;p.life-=p.dec;
   p.tr.push({x:p.x,y:p.y});if(p.tr.length>9)p.tr.shift();
   if(p.life<=0){
    if(p.sec&&p.life>-.06){for(var z=0;z<6;z++){var a2=Math.random()*6.2832,s2=.5+Math.random()*1.6;pa.push({x:p.x,y:p.y,vx:Math.cos(a2)*s2,vy:Math.sin(a2)*s2,life:.7,dec:.03,c:'#fff4d6',c2:'#fff4d6',r:.9,g:.03,tr:[],sec:false,pisca:true,mud:0})}}
    pa.splice(j,1);continue}
   var tw=p.pisca?(.45+.55*Math.random()):1;var al=Math.min(1,p.life*1.4)*tw;
   // rastro com cor que vai esfriando (mais claro na ponta, mais escuro na cauda)
   for(var u=1;u<p.tr.length;u++){var a0=p.tr[u-1],a1=p.tr[u],fa=(u/p.tr.length)*al*.55;
    ctx.strokeStyle=hex(u>p.tr.length/2?p.c2:p.c,fa);ctx.lineWidth=p.r*.8*(u/p.tr.length)+.3;
    ctx.beginPath();ctx.moveTo(a0.x,a0.y);ctx.lineTo(a1.x,a1.y);ctx.stroke()}
   var gr=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*4.2);
   gr.addColorStop(0,hex('#ffffff',al));gr.addColorStop(.3,hex(p.c,al*.9));gr.addColorStop(1,hex(p.c,0));
   ctx.fillStyle=gr;ctx.beginPath();ctx.arc(p.x,p.y,p.r*2.2,0,6.283);ctx.fill()}
  if(pa.length>2600)pa.splice(0,pa.length-2600);
  requestAnimationFrame(f)})(0);
 lanca();
}

function camadaCoelho(){var c=document.createElement('div');c.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:30;overflow:hidden';document.body.appendChild(c);return c}
function coelhoUm(atraso,ciclo,cantos,acena,ocupados){
 var c=camadaCoelho(),TAM=Math.max(72,Math.min(118,Math.round(innerWidth*.3))),VIS=.8,INTER='a,button,input,select,textarea,label,[role=button],[role=switch],.btn,.nav,.cbar,.top,nav,header,footer,dialog,.bl,.ib,.chip,.card';
 var el=document.createElement('div');
 el.style.cssText='position:absolute;width:'+TAM+'px;height:'+TAM+'px;pointer-events:none;opacity:0;transition:transform .6s cubic-bezier(.3,.7,.3,1),opacity .5s ease';
 el.innerHTML='<svg viewBox="0 0 150 150" width="'+TAM+'" height="'+TAM+'" aria-hidden="true" style="overflow:visible"><defs><linearGradient id="pelE'+atraso+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6ddd0"/></linearGradient></defs>'
 +'<g><ellipse cx="60" cy="34" rx="11" ry="34" fill="url(#pelE'+atraso+')" stroke="#bfb19d" stroke-width="1.2"/><ellipse cx="60" cy="36" rx="5" ry="24" fill="#f2b5bb"/>'
 +'<ellipse cx="90" cy="32" rx="11" ry="34" fill="url(#pelE'+atraso+')" stroke="#bfb19d" stroke-width="1.2"/><ellipse cx="90" cy="34" rx="5" ry="24" fill="#f2b5bb"/></g>'
 +'<circle cx="75" cy="92" r="52" fill="url(#pelE'+atraso+')" stroke="#bfb19d" stroke-width="1.2"/>'
 +'<g class="olhos"><circle cx="58" cy="86" r="5" fill="#2b2b2b"/><circle cx="92" cy="86" r="5" fill="#2b2b2b"/><circle cx="59.6" cy="84.4" r="1.6" fill="#fff"/><circle cx="93.6" cy="84.4" r="1.6" fill="#fff"/></g>'
 +'<ellipse cx="50" cy="98" rx="6.5" ry="4" fill="#f4a3ab" opacity=".8"/><ellipse cx="100" cy="98" rx="6.5" ry="4" fill="#f4a3ab" opacity=".8"/>'
 +'<path d="M71 100 L75 104 L79 100 Z" fill="#e8838e"/><path d="M70 107 Q75 111 80 107" fill="none" stroke="#8a7f70" stroke-width="1.3" stroke-linecap="round"/>'
 +'<g class="braco" style="transform-origin:124px 112px;transform-box:view-box"><ellipse cx="124" cy="96" rx="8" ry="15" fill="url(#pelE'+atraso+')" stroke="#bfb19d" stroke-width="1.1"/><ellipse cx="124" cy="104" rx="3" ry="2" fill="#f2b5bb"/></g>'
 +'</svg>';
 if(!document.getElementById('coelhoEstilo')){var st=document.createElement('style');st.id='coelhoEstilo';
  st.textContent='@keyframes acena{from{transform:rotate(-22deg)}to{transform:rotate(18deg)}}.braco.acena{animation:acena .42s ease-in-out 5 alternate}@keyframes piscar{0%,44%,48%,100%{transform:scaleY(1)}46%{transform:scaleY(.12)}}.olhos{transform-box:fill-box;transform-origin:center;animation:piscar 4.2s infinite}';document.head.appendChild(st)}
 c.appendChild(el);
 var braco=el.querySelector('.braco');
 if(!acena&&braco)braco.remove();

 // Posição de cada canto (lado da tela e ponto ao longo dele)
 function posDoCanto(nome){
  var W=innerWidth,H=innerHeight,
   cab=document.querySelector('.top'),bar=[].slice.call(document.querySelectorAll('.cli .foot .links,.cbar,.nav')).filter(function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0})[0]||null,
   topo=cab?cab.getBoundingClientRect().bottom:0,
   fundo=bar?bar.getBoundingClientRect().top:H,
   mapa={
    p1:{lado:'left',y:topo+8},
    p2:{lado:'top',x:W*.42-TAM/2,y:-TAM*.28},
    p3:{lado:'right',y:topo+8},
    p4:{lado:'right',y:topo+(fundo-topo)*.22},
    p5:{lado:'right',y:topo+(fundo-topo)*.62},
    p6:{lado:'left',y:fundo-TAM*.9}};
  var q=mapa[nome]||mapa.p6,x;
  if(q.lado=='left')x=-TAM*.28;
  else if(q.lado=='right')x=W-TAM*.713;
  else x=q.x;
  return{lado:q.lado,x:x,y:q.y,rot:0};
 }
 function estado(pos,mostra){
  if(pos.lado=='top')return mostra?'translateY(0) rotate(180deg)':'translateY(-110%) rotate(180deg)';
  if(pos.lado=='left')return mostra?'translateX(0) rotate(90deg)':'translateX(-110%) rotate(90deg)';
  if(pos.lado=='right')return mostra?'translateX(0) rotate(-90deg)':'translateX(110%) rotate(-90deg)';
  return mostra?'translateY(0)':'translateY('+(TAM*.9)+'px)';
 }
 // Conta quantos pontos da área visível estão cobertos por botões/textos (menos é melhor)
 function bloqueios(pos){
  var w=TAM,h=TAM,r;
  r=[pos.x,pos.y,w,h];
  var n=0;
  for(var a=0;a<=4;a++)for(var b=0;b<=3;b++){
   var x=r[0]+8+(r[2]-16)*a/4,y=r[1]+8+(r[3]-16)*b/3;
   var e=document.elementFromPoint(x,y);
   if(e&&e.closest&&e.closest(INTER)&&!e.closest('.cbar,.nav,.cli .foot .links'))n++;
  }
  return n;
 }
 function ocupado(pos){
  for(var q=0;q<ocupados.length;q++){var dx=ocupados[q].x-pos.x,dy=ocupados[q].y-pos.y;if(dx*dx+dy*dy<(TAM*.85)*(TAM*.85))return true}
  return false;
 }
 var ultimo=-1,ultimoNome=null;
 function escolhe(){
  var ordem=cantos.filter(function(c){return c!==ultimoNome}).sort(function(){return Math.random()-.5}),melhor=null,melhorN=99;
  for(var t=0;t<ordem.length;t++){
   var pos=posDoCanto(ordem[t]);
   if(ocupado(pos))continue;
   el.style.transition='none';el.style.left=pos.x+'px';el.style.top=pos.y+'px';
   el.style.transform=estado(pos,false);el.style.opacity='0';el.offsetHeight;
   var n=bloqueios(pos);
   if(n<melhorN){melhorN=n;melhor=pos}
   ultimoNome=ordem[t];return pos;
  }
  return null; // nenhum canto livre de botões e links: não aparece nesta vez
 }
 function aparece(){
  TAM=Math.max(72,Math.min(118,Math.round(innerWidth*.3)));el.style.width=TAM+'px';el.style.height=TAM+'px';var svq=el.querySelector('svg');if(svq){svq.setAttribute('width',TAM);svq.setAttribute('height',TAM)}
  var pos=escolhe();if(!pos)return;
  var ent={x:pos.x,y:pos.y};ocupados.push(ent);
  // o teste de cantos deixa o coelho na última posição testada: volta para a escolhida antes de mostrar
  el.style.transition='none';el.style.left=pos.x+'px';el.style.top=pos.y+'px';
  el.style.transform=estado(pos,false);el.style.opacity='0';el.offsetHeight;
  el.style.transition='transform .6s cubic-bezier(.3,.7,.3,1),opacity .5s ease';
  el.style.transform=estado(pos,true);el.style.opacity='1';
  if(acena&&braco){setTimeout(function(){braco.classList.add('acena')},950);setTimeout(function(){braco.classList.remove('acena')},3400)}
  setTimeout(function(){el.style.transition='transform 1.8s cubic-bezier(.45,0,.55,1)';el.style.transform=estado(pos,false)},4300);
  setTimeout(function(){var q=ocupados.indexOf(ent);if(q>=0)ocupados.splice(q,1)},4700);
 }
 setTimeout(function(){aparece();setInterval(aparece,ciclo)},atraso);
}

function coelho(){
 // um coelho só, que dá tchau e some
 var ocupados=[],CANTOS=['p1','p2','p3','p4','p5','p6'];  // pontos marcados na foto
 coelhoUm(800,6000,CANTOS,true,ocupados);
}

/* ---- Pix "copia e cola" (BR Code estático, valor já preenchido) ---- */
function semAcento(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9 .\-]/g,'').slice(0,25)}
function tlv(id,v){v=String(v);return id+('0'+v.length).slice(-2)+v}
function crc16(s){var c=0xFFFF;for(var i=0;i<s.length;i++){c^=s.charCodeAt(i)<<8;for(var j=0;j<8;j++){c=(c&0x8000)?((c<<1)^0x1021):(c<<1);c&=0xFFFF}}return ('0000'+c.toString(16).toUpperCase()).slice(-4)}
function chavePix(tipo,chave){var d=String(chave||'').trim();
 if(tipo=='telefone'){var n=d.replace(/\D/g,'');return'+55'+(n.indexOf('55')==0&&n.length>11?n.slice(2):n)}
 if(tipo=='cpf'||tipo=='cnpj')return d.replace(/\D/g,'');
 if(tipo=='email')return d.toLowerCase();
 return d}
function esc(v){return String(v==null?'':v).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function cidadeDe(end){var t=String(end||'').split(/[,\-–]/).map(function(x){return x.trim()}).filter(Boolean);return t.length>1?t[t.length-1]:'BRASIL'}
function payloadPix(o,valor){
 var mai=tlv('00','br.gov.bcb.pix')+tlv('01',chavePix(o.tipo,o.chave));
 var p=tlv('00','01')+tlv('26',mai)+tlv('52','0000')+tlv('53','986');
 if(valor>0)p+=tlv('54',valor.toFixed(2));
 p+=tlv('58','BR')+tlv('59',semAcento(o.nome)||'RECEBEDOR')+tlv('60',semAcento(o.cidade)||'BRASIL')+tlv('62',tlv('05','***'))+'6304';
 return p+crc16(p)}

function caixinhaPix(s){
 var INTER='a,button,input,select,textarea,label,[role=button],[role=switch],.btn,.nav,.cbar,.top,nav,header,footer,dialog,.bl,.ib,.chip';
 var W=0,H=0;
 var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Caixinha de presente: contribuir por Pix');
 b.style.cssText='position:fixed;left:14px;top:110px;z-index:60;width:54px;height:54px;padding:0;border:0;border-radius:0;background:none;box-shadow:none;filter:drop-shadow(0 3px 6px rgba(0,0,0,.35));cursor:pointer;transition:left 3.6s cubic-bezier(.45,0,.55,1),top 3.6s cubic-bezier(.45,0,.55,1);display:grid;place-items:center;touch-action:manipulation';
 b.innerHTML='<span class="cxW" style="display:grid;place-items:center;width:100%;height:100%;animation:cxBal 2.4s ease-in-out infinite"><svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true"><defs><linearGradient id="gcx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7466"/><stop offset="1" stop-color="#b8261a"/></linearGradient><linearGradient id="gtp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9585"/><stop offset="1" stop-color="#d43a2b"/></linearGradient><linearGradient id="gfi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset="1" stop-color="#c8891a"/></linearGradient></defs><rect x="8" y="20" width="32" height="22" rx="4" fill="url(#gcx)"/><rect x="6" y="13" width="36" height="9" rx="4" fill="url(#gtp)"/><rect x="8" y="20.5" width="32" height="1.6" rx="0.8" fill="#ffffff" opacity=".22"/><rect x="6" y="13.8" width="36" height="1.4" rx="0.7" fill="#ffffff" opacity=".35"/><rect x="21" y="13" width="6" height="29" fill="url(#gfi)"/><path d="M24 13 C19.5 5 8.5 5 9.8 10.8 C10.6 14 18.5 13.6 24 13 Z" fill="url(#gfi)"/><path d="M24 13 C28.5 5 39.5 5 38.2 10.8 C37.4 14 29.5 13.6 24 13 Z" fill="url(#gfi)"/><circle cx="24" cy="13" r="2.8" fill="#d9a52b"/></svg></span>';
 var grande=innerWidth<600,tam=grande?72:54;b.style.width=tam+'px';b.style.height=tam+'px';var svp=b.querySelector('svg');if(svp){svp.setAttribute('width',grande?50:34);svp.setAttribute('height',grande?50:34)}
 if(!document.getElementById('cxEstilo')){var st=document.createElement('style');st.id='cxEstilo';
  st.textContent='@keyframes cxBal{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-4px) rotate(6deg)}}';document.head.appendChild(st)}
 document.body.appendChild(b);
 function medidas(){W=innerWidth;H=innerHeight}
 function livre(x,y){
  var pts=[[x+6,y+6],[x+48,y+6],[x+6,y+48],[x+48,y+48],[x+27,y+27]];
  for(var i=0;i<pts.length;i++){var el=document.elementFromPoint(pts[i][0],pts[i][1]);
   if(el&&el!==b&&!b.contains(el)&&el.closest(INTER))return false}
  return true;
 }
 function anda(){
  medidas();var topo=72,fundo=H-96;
  for(var t=0;t<30;t++){
   var x=8+Math.random()*(W-54-16),y=topo+Math.random()*Math.max(40,fundo-topo-54);
   b.style.transition='none';
   var ant=b.style.display;b.style.display='none';
   var ok=livre(x,y);
   b.style.display=ant;
   if(ok){b.style.transition='left 3.6s cubic-bezier(.45,0,.55,1),top 3.6s cubic-bezier(.45,0,.55,1)';b.style.left=x+'px';b.style.top=y+'px';return}
  }
 }

 // fica parado num canto fixo, logo abaixo do cabeçalho, do lado direito (não anda mais pela tela)
 function posFixa(){var cab=document.querySelector('.top'),topo=cab?cab.getBoundingClientRect().bottom:72;b.style.transition='none';b.style.left='auto';b.style.right='12px';b.style.top=(topo+10)+'px'}
 posFixa();
 addEventListener('resize',posFixa);
 b.addEventListener('click',function(){somPresente();abrePix(s)});
}

function somPresente(){
 try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;var ctx=somPresente.ctx||(somPresente.ctx=new AC());if(ctx.state=='suspended')ctx.resume();
  var t0=ctx.currentTime;
  [[880,0],[1320,.09]].forEach(function(n){var o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=n[0];o.connect(g);g.connect(ctx.destination);
   g.gain.setValueAtTime(0.0001,t0+n[1]);g.gain.exponentialRampToValueAtTime(0.18,t0+n[1]+.02);g.gain.exponentialRampToValueAtTime(0.0001,t0+n[1]+.42);
   o.start(t0+n[1]);o.stop(t0+n[1]+.45)});
 }catch(e){}
}
function somClique(){try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;var ctx=somPresente.ctx||(somPresente.ctx=new AC());if(ctx.state=='suspended')ctx.resume();var t0=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=1500;o.connect(g);g.connect(ctx.destination);g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(0.12,t0+.005);g.gain.exponentialRampToValueAtTime(0.0001,t0+.06);o.start(t0);o.stop(t0+.07)}catch(e){}}
/* ---- Pix automático (Mercado Pago da loja): gera o código com validade e confirma sozinho ---- */
function apiPix(o){o.dominio=location.hostname;
 return fetch(SB.url+'/functions/v1/mp-pix',{method:'POST',headers:{'Content-Type':'application/json',apikey:SB.key,Authorization:'Bearer '+SB.key},body:JSON.stringify(o)}).then(function(r){return r.json()})}
function dinheiro(v){return 'R$ '+Number(v).toFixed(2).replace('.',',')}
function abrePix(s){
 var d=document.getElementById('pixDlg');if(d)d.remove();
 d=document.createElement('dialog');d.id='pixDlg';
 d.className='pixDlgX';d.style.cssText='border:0;border-radius:22px;padding:0;width:min(92vw,400px);max-height:90vh;overflow:auto;background:var(--c1,#fff);color:var(--tx,#17191c);box-shadow:0 24px 60px rgba(0,0,0,.35)';
 if(!document.getElementById('pixEstilo')){var es=document.createElement('style');es.id='pixEstilo';es.textContent='#pixDlg::backdrop{background:rgba(0,0,0,.55)}#pixDlg{position:fixed!important;inset:0!important;margin:auto!important;width:min(86vw,330px)!important;max-width:none!important;max-height:min(88vh,640px);border-radius:20px!important}#pixDlg form{padding:16px!important;gap:10px!important}#pixDlg .pixFechar:hover{filter:brightness(.96)}#pixDlg #pixV{outline:none!important;box-shadow:none!important;border:0!important;background:transparent!important;-webkit-appearance:none;appearance:none}#pixDlg #pixV:focus,#pixDlg #pixV:focus-visible{outline:none!important;box-shadow:none!important}@keyframes pixPulsa{0%,100%{opacity:.35}50%{opacity:1}}@keyframes pixPop{0%{transform:scale(.4);opacity:0}70%{transform:scale(1.12)}100%{transform:scale(1);opacity:1}}';document.head.appendChild(es)}
 d.innerHTML=''
 +'<form method="dialog" class="pixF" style="position:relative;padding:22px 22px 18px;display:grid;gap:14px;margin:0;font-family:inherit">'
  +'<div style="display:flex;align-items:center;gap:12px">'
 +'<span style="width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 30% 25%,#fff7de,#f3d78a);box-shadow:inset 0 0 0 1px rgba(200,147,30,.35),0 6px 14px -6px rgba(200,147,30,.55);flex:none"><svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><defs><linearGradient id="pxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f25a4f"/><stop offset="1" stop-color="#b9231a"/></linearGradient></defs><rect x="9" y="20" width="30" height="22" rx="3" fill="url(#pxg)"/><rect x="6" y="14" width="36" height="8" rx="3" fill="url(#pxg)"/><rect x="21.5" y="14" width="5" height="28" fill="#f2c94c"/><path d="M24 14c-3.5-6.5-11-6-10.5-.5.3 2.8 4.8 3.2 10.5.5zM24 14c3.5-6.5 11-6 10.5-.5-.3 2.8-4.8 3.2-10.5.5z" fill="none" stroke="#f2c94c" stroke-width="2.6" stroke-linejoin="round"/></svg></span>'
 +'<div><h2 style="margin:0;font-size:1.08rem;letter-spacing:-.01em">Caixinha de presente</h2></div></div>'
 +'<div id="pixBody" style="display:grid;gap:10px">'
  +'<div id="pixEsc" style="display:grid;gap:10px">'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap">'+[5,10,15].map(function(v){return '<button type="button" data-v="'+v+'" style="padding:8px 14px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;font-size:.85rem;cursor:pointer">R$ '+v+'</button>'}).join('')+'</div>'
   +'<label style="display:grid;gap:6px;font-size:.82rem;color:var(--mu,#5d6168)">Valor'
   +'<span style="display:flex;align-items:center;gap:8px;border:1.5px solid var(--ln,#e2e2dd);border-radius:14px;padding:0 14px;background:var(--bg,#fff)"><span style="font-weight:700;color:inherit">R$</span>'
   +'<input id="pixV" inputmode="decimal" placeholder="0,00" autocomplete="off" style="flex:1;min-width:0;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:1.25rem;font-weight:700;padding:12px 0"></span></label>'
   +'<p id="pixE" style="margin:0;color:#c0392b;font-size:.82rem;min-height:1em"></p>'
   +'<button type="button" id="pixG" style="padding:14px;border-radius:14px;border:0;background:#ffffff;color:#111;font:inherit;font-weight:700;cursor:pointer">Gerar código Pix</button>'
  +'</div>'
  +'<div id="pixR" hidden style="display:grid;gap:10px;justify-items:center;text-align:center">'
   +'<img id="pixQ" alt="QR Code do Pix" width="170" height="170" style="width:170px;height:170px;border-radius:12px;background:#fff;padding:8px;display:none">'
   +'<div id="pixVal" style="font-weight:800;font-size:1.25rem"></div>'
   +'<div style="font-size:.82rem;opacity:.85">Expira em <b id="pixT">--:--</b></div>'
   +'<textarea id="pixC" readonly rows="1" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;padding:0;border:0"></textarea>'
   +'<button type="button" id="pixK" style="width:100%;padding:12px;border-radius:12px;border:0;background:#0fa84a;color:#fff;font:inherit;font-weight:700;cursor:pointer">Copiar código Pix</button>'
   +'<button type="button" id="pixJa" style="display:none;width:100%;padding:12px;border-radius:12px;border:1.5px solid var(--ln,#e2e2dd);background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer">Já paguei</button>'
   +'<p id="pixSt" style="margin:0;font-size:.85rem;display:flex;align-items:center;gap:8px"><span style="width:9px;height:9px;border-radius:50%;background:#e3a94a;animation:pixPulsa 1.2s ease-in-out infinite"></span>Aguardando o pagamento…</p>'
   +'<p style="margin:0;font-size:.74rem;opacity:.7">Pague no app do seu banco. A confirmação é automática.</p>'
  +'</div>'
 +'</div>'
 +'<button value="cancel" class="pixFechar" style="width:100%;padding:13px;border-radius:14px;border:1.5px solid currentColor;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer">Fechar</button>'
 +'</form>';
 document.body.appendChild(d);d.showModal();d.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('button'))somClique()});
 var $=function(i){return d.querySelector(i)};
 var tmr=0,poll=0,fim=0;
 function para(){clearInterval(tmr);clearInterval(poll);tmr=poll=0}
 d.addEventListener('close',para);
 function valor(){return parseFloat(String($('#pixV').value).replace(/\./g,'').replace(',','.'))}
 var pinta=function(){var v=valor(),g=$('#pixG');if(v>0){g.style.background='#0fa84a';g.style.color='#ffffff'}else{g.style.background='#ffffff';g.style.color='#111111'}};
 d.querySelectorAll('[data-v]').forEach(function(bt){bt.onclick=function(){$('#pixV').value=bt.getAttribute('data-v')+',00';$('#pixE').textContent='';pinta()}});
 $('#pixV').oninput=pinta;
 function sucesso(v){para();fim=1;
  $('#pixBody').innerHTML='<div style="display:grid;justify-items:center;gap:10px;text-align:center;padding:10px 0"><div style="width:64px;height:64px;border-radius:50%;background:#0fa84a;color:#fff;display:grid;place-items:center;font-size:34px;font-weight:800;animation:pixPop .45s ease-out both">\u2713</div><h3 style="margin:0;font-size:1.15rem">Pagamento confirmado!</h3><p style="margin:0;opacity:.85;line-height:1.5">Recebemos '+esc(dinheiro(v))+'. Muito obrigado pelo presente!</p></div>';
  somPresente();setTimeout(somPresente,320)}
 function expirou(){para();fim=1;
  $('#pixBody').innerHTML='<div style="display:grid;justify-items:center;gap:10px;text-align:center;padding:6px 0"><div style="width:56px;height:56px;border-radius:50%;background:#e5484d;color:#fff;display:grid;place-items:center;font-size:30px;font-weight:800">!</div><h3 style="margin:0;font-size:1.1rem">Código expirado</h3><p style="margin:0;opacity:.85">O tempo para pagar acabou. Gere um novo código.</p><button type="button" id="pixN" style="width:100%;padding:13px;border-radius:14px;border:0;background:#0fa84a;color:#fff;font:inherit;font-weight:700;cursor:pointer">Gerar novo código</button></div>';
  $('#pixN').onclick=function(){d.close();abrePix(s)}}
 function mostra(r){
  $('#pixEsc').style.display='none';$('#pixR').hidden=false;
  $('#pixC').value=r.copia_cola;$('#pixVal').textContent=dinheiro(r.valor);
  if(r.qr_base64){var im=$('#pixQ');im.src='data:image/png;base64,'+r.qr_base64;im.style.display='block'}
  var fimT=new Date(r.expira_em).getTime();
  $('#pixJa').onclick=function(){$('#pixSt').textContent='Conferindo…';apiPix({acao:'status',id:r.id}).then(function(x){if(x&&x.status=='aprovado')sucesso(r.valor);else if(x&&x.status=='expirado')expirou();else $('#pixSt').textContent='Ainda não caiu. Aguarde alguns segundos.'}).catch(function(){$('#pixSt').textContent='Não consegui conferir agora. Tente de novo.'})};
  function tic(){var f=Math.max(0,Math.round((fimT-Date.now())/1000));$('#pixT').textContent=('0'+Math.floor(f/60)).slice(-2)+':'+('0'+f%60).slice(-2);if(f<=0&&!fim){apiPix({acao:'status',id:r.id}).then(function(x){if(x&&x.status=='aprovado')sucesso(r.valor);else expirou()}).catch(expirou)}}
  tic();tmr=setInterval(tic,1000);
  var busy=0;poll=setInterval(function(){if(busy||fim)return;busy=1;
   apiPix({acao:'status',id:r.id}).then(function(x){busy=0;if(!x||fim)return;if(x.status=='aprovado')sucesso(r.valor);else if(x.status=='expirado')expirou()}).catch(function(){busy=0})},2000)}
 $('#pixG').onclick=function(){var v=valor();
  if(!(v>0)){$('#pixE').textContent='Digite um valor maior que zero.';return}
  $('#pixE').textContent='';var g=$('#pixG');g.disabled=true;g.textContent='Gerando…';
  apiPix({acao:'gerar',valor:v}).then(function(r){
   if(!r||!r.id){g.disabled=false;g.textContent='Gerar código Pix';$('#pixE').textContent=(r&&r.msg)||'Não consegui gerar o código. Tente de novo.';return}
   mostra(r)}).catch(function(){g.disabled=false;g.textContent='Gerar código Pix';$('#pixE').textContent='Sem conexão. Tente de novo.'})};
 $('#pixK').onclick=function(){var t=$('#pixC').value;var jj=$('#pixJa');if(jj&&!jj.dataset.t){jj.dataset.t=1;setTimeout(function(){jj.style.display='block'},8000)}
  var ok=function(){$('#pixK').textContent='Código copiado!';setTimeout(function(){$('#pixK').textContent='Copiar código Pix'},2200)};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,function(){$('#pixC').select();document.execCommand&&document.execCommand('copy');ok()})}
  else{$('#pixC').select();document.execCommand&&document.execCommand('copy');ok()}};
}

function monta(s){
 var ep=s.epoca;
 if(ep=='natal'){neve();apiPix({acao:'info'}).then(function(r){if(r&&r.ativo)caixinhaPix(s)}).catch(function(){})}
 else if(ep=='anonovo'){fogos()}
 else if(ep=='pascoa'){coelho()}
}
})();
