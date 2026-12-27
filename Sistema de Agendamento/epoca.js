/* ENFEITES DE ÉPOCA (site do cliente)
   - Lê epoca e os dados de Pix da loja pela função pública public_store (pelo domínio do site).
   - 'natal': neve caindo em camadas + caixinha de presente com Pix (se o Pix estiver cadastrado).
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
   if(dark){ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,'+p.a+')';ctx.fill()}
   else{
    // no claro: flocos brancos com contorno azulado, para aparecerem no fundo claro
    ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,'+p.a+')';ctx.fill();
    ctx.lineWidth=1.1;ctx.strokeStyle='rgba(70,110,160,'+(p.a*.75)+')';ctx.stroke();
   }}
  requestAnimationFrame(f)})()}

function fogos(){
 var c=camada(),k=canvasNa(c),ctx=k.ctx,rk=[],pa=[],fl=[];
 var PAL=[['#ffd27a','#fff4d6'],['#ff6b6b','#ffd0d0'],['#8ee3ff','#e4f8ff'],['#c79bff','#f0e4ff'],['#7dff9b','#e0ffe8'],['#ffffff','#dbe7ff'],['#ff9f43','#ffe2c4']];
 function hex(h,a){var n=parseInt(h.slice(1),16);return'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+Math.max(0,Math.min(1,a)).toFixed(3)+')'}
 // Foguete: sobe do chão e explode em altura aleatória, em qualquer ponto da tela
 function lanca(){
  var W=k.W(),H=k.H(),alvo=H*(.10+Math.random()*.62);
  rk.push({x:W*(.1+Math.random()*.8),y:H+10,vx:(Math.random()-.5)*.6,vy:-(9+Math.random()*2.5),alvo:alvo,pal:PAL[Math.floor(Math.random()*PAL.length)],tipo:['peonia','anel','cris','palmeira'][Math.floor(Math.random()*4)],rastro:[]});
 }
 function flash(x,y,cor){fl.push({x:x,y:y,life:1,c:cor})}
 function explode(r){
  var n=r.tipo=='anel'?60:r.tipo=='cris'?110:r.tipo=='palmeira'?90:80+Math.floor(Math.random()*30);
  flash(r.x,r.y,r.pal[1]);
  for(var i=0;i<n;i++){
   var a,sp;
   if(r.tipo=='anel'){a=i/n*6.283;sp=3.2}
   else{a=Math.random()*6.283;sp=.8+Math.random()*3.6}
   var vx=Math.cos(a)*sp,vy=Math.sin(a)*sp;
   pa.push({x:r.x,y:r.y,vx:vx,vy:vy,life:1,dec:.007+Math.random()*.006,c:Math.random()<.85?r.pal[0]:r.pal[1],r:1.1+Math.random()*1.3,g:.035+Math.random()*.02,tr:[],sec:r.tipo=='cris'&&Math.random()<.25,pisca:Math.random()<.3});
  }
 }
 var ult=0,prox=900;
 (function f(t){
  var W=k.W(),H=k.H();ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);
  if(t-ult>prox){lanca();ult=t;prox=1400+Math.random()*1800;if(Math.random()<.25)lanca()}
  ctx.globalCompositeOperation='lighter';
  // foguetes subindo, com rastro
  for(var i=rk.length-1;i>=0;i--){var r=rk[i];r.x+=r.vx;r.y+=r.vy;r.vy*=.985;r.vx*=.99;
   r.rastro.push({x:r.x,y:r.y});if(r.rastro.length>14)r.rastro.shift();
   for(var q=0;q<r.rastro.length;q++){var pt=r.rastro[q],al=q/r.rastro.length;
    ctx.beginPath();ctx.fillStyle=hex(r.pal[0],al*.55);ctx.arc(pt.x+(Math.random()-.5)*.6,pt.y,1.3*al+.4,0,6.283);ctx.fill()}
   ctx.beginPath();ctx.fillStyle='rgba(255,246,220,.95)';ctx.arc(r.x,r.y,2,0,6.283);ctx.fill();
   if(r.vy>=-1.2||r.y<=r.alvo){explode(r);rk.splice(i,1)}}
  // clarão da explosão
  for(var f2=fl.length-1;f2>=0;f2--){var F=fl[f2];F.life-=.09;if(F.life<=0){fl.splice(f2,1);continue}
   var g=ctx.createRadialGradient(F.x,F.y,0,F.x,F.y,90*(1.2-F.life));
   g.addColorStop(0,hex('#ffffff',F.life*.55));g.addColorStop(.4,hex(F.c,F.life*.25));g.addColorStop(1,hex(F.c,0));
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(F.x,F.y,90*(1.2-F.life),0,6.283);ctx.fill()}
  // faíscas: gravidade, arrasto, rastro e cintilação
  for(var j=pa.length-1;j>=0;j--){var p=pa[j];
   p.vx*=.955;p.vy*=.955;p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;p.life-=p.dec;
   p.tr.push({x:p.x,y:p.y});if(p.tr.length>5)p.tr.shift();
   if(p.life<=0){if(p.sec&&p.life>-.05){for(var z=0;z<5;z++){var a2=Math.random()*6.283,s2=.6+Math.random()*1.2;pa.push({x:p.x,y:p.y,vx:Math.cos(a2)*s2,vy:Math.sin(a2)*s2,life:.6,dec:.02,c:'#fff4d6',r:.9,g:.03,tr:[],sec:false,pisca:true})}}pa.splice(j,1);continue}
   var tw=p.pisca?(.6+.4*Math.random()):1;var al=p.life*tw;
   for(var u=1;u<p.tr.length;u++){var a0=p.tr[u-1],a1=p.tr[u],fa=(u/p.tr.length)*al*.5;
    ctx.strokeStyle=hex(p.c,fa);ctx.lineWidth=p.r*.9;ctx.beginPath();ctx.moveTo(a0.x,a0.y);ctx.lineTo(a1.x,a1.y);ctx.stroke()}
   var gr=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*3.2);
   gr.addColorStop(0,hex('#ffffff',al*.95));gr.addColorStop(.35,hex(p.c,al*.7));gr.addColorStop(1,hex(p.c,0));
   ctx.fillStyle=gr;ctx.beginPath();ctx.arc(p.x,p.y,p.r*3.2,0,6.283);ctx.fill()}
  if(pa.length>1400)pa.splice(0,pa.length-1400);
  requestAnimationFrame(f)})(0);
 lanca();
}

function coelho(){var c=camada(),el=document.createElement('div');
 el.style.cssText='position:absolute;width:150px;height:150px;transition:transform 1.1s cubic-bezier(.3,.7,.3,1)';
 el.innerHTML='<svg viewBox="0 0 150 150" width="150" height="150" aria-hidden="true"><defs><linearGradient id="pelE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6ddd0"/></linearGradient></defs>'
 +'<ellipse cx="60" cy="34" rx="11" ry="34" fill="url(#pelE)" stroke="#bfb19d" stroke-width="1.2"/><ellipse cx="60" cy="36" rx="5" ry="24" fill="#f2b5bb"/>'
 +'<ellipse cx="90" cy="32" rx="11" ry="34" fill="url(#pelE)" stroke="#bfb19d" stroke-width="1.2"/><ellipse cx="90" cy="34" rx="5" ry="24" fill="#f2b5bb"/>'
 +'<circle cx="75" cy="92" r="52" fill="url(#pelE)" stroke="#bfb19d" stroke-width="1.2"/>'
 +'<circle cx="58" cy="86" r="5" fill="#2b2b2b"/><circle cx="92" cy="86" r="5" fill="#2b2b2b"/><circle cx="59.6" cy="84.4" r="1.4" fill="#fff"/><circle cx="93.6" cy="84.4" r="1.4" fill="#fff"/>'
 +'<ellipse cx="50" cy="98" rx="6" ry="3.6" fill="#f4a3ab" opacity=".75"/><ellipse cx="100" cy="98" rx="6" ry="3.6" fill="#f4a3ab" opacity=".75"/>'
 +'<path d="M71 100 L75 104 L79 100 Z" fill="#e8838e"/><path d="M70 107 Q75 111 80 107" fill="none" stroke="#8a7f70" stroke-width="1.2" stroke-linecap="round"/></svg>';
 c.appendChild(el);
 function posiciona(){var W=innerWidth,H=innerHeight,lado=['bottom','top','left','right'][Math.floor(Math.random()*4)],p=.2+Math.random()*.6,cx,cy;
  var ROT={bottom:0,top:180,left:90,right:-90}[lado];
  if(lado=='bottom'){cx=p*W;cy=H-75}else if(lado=='top'){cx=p*W;cy=75}else if(lado=='left'){cx=75;cy=p*H}else{cx=W-75;cy=p*H}
  el.style.transition='none';el.style.left=(cx-75)+'px';el.style.top=(cy-75)+'px';
  el.style.transform='rotate('+ROT+'deg) translateY(100%)';el.offsetHeight;el.style.transition='';
  setTimeout(function(){el.style.transform='rotate('+ROT+'deg) translateY(38%)'},50);
  setTimeout(function(){el.style.transform='rotate('+ROT+'deg) translateY(100%)'},4200);}
 posiciona();setInterval(posiciona,8000);}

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
 b.style.cssText='position:fixed;left:14px;top:110px;z-index:60;width:54px;height:54px;padding:0;border:1px solid #f0d6d2;border-radius:16px;background:#fff;box-shadow:0 8px 18px rgba(120,20,10,.22);cursor:pointer;transition:left 3.6s cubic-bezier(.45,0,.55,1),top 3.6s cubic-bezier(.45,0,.55,1);display:grid;place-items:center;touch-action:manipulation';
 b.innerHTML='<span class="cxW" style="display:grid;place-items:center;width:100%;height:100%;animation:cxBal 2.4s ease-in-out infinite"><svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true"><defs><linearGradient id="gvE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef5b4c"/><stop offset="1" stop-color="#b8261a"/></linearGradient><linearGradient id="gdE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2c94c"/><stop offset="1" stop-color="#c8931e"/></linearGradient></defs><rect x="9" y="19" width="30" height="24" rx="3" fill="url(#gvE)"/><rect x="7" y="14" width="34" height="8" rx="3" fill="url(#gvE)"/><rect x="21.5" y="14" width="5" height="29" fill="url(#gdE)"/><path d="M24 14c-3-7-11-7-11-1.5 0 3 4.5 3.5 11 1.5zM24 14c3-7 11-7 11-1.5 0 3-4.5 3.5-11 1.5z" fill="none" stroke="url(#gdE)" stroke-width="3" stroke-linejoin="round"/></svg></span>';
 if(!document.getElementById('cxEstilo')){var st=document.createElement('style');st.id='cxEstilo';
  st.textContent='@keyframes cxBal{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-4px) rotate(6deg)}}';document.head.appendChild(st)}
 document.body.appendChild(b);
 function medidas(){W=innerWidth;H=innerHeight}
 function livre(x,y){
  var cx=x+27,cy=y+27,el=document.elementFromPoint(cx,cy);
  if(!el)return true;
  if(el===b||b.contains(el))return true;
  return !el.closest(INTER);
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
 // começa em um lugar livre
 anda();
 setInterval(anda,5200);
 addEventListener('resize',anda);
 b.addEventListener('click',function(){abrePix(s)});
}

function abrePix(s){
 var d=document.getElementById('pixDlg');if(d)d.remove();
 d=document.createElement('dialog');d.id='pixDlg';
 d.className='pixDlgX';d.style.cssText='border:0;border-radius:22px;padding:0;width:min(92vw,400px);max-height:90vh;overflow:auto;background:var(--c1,#fff);color:var(--tx,#17191c);box-shadow:0 24px 60px rgba(0,0,0,.35)';
 if(!document.getElementById('pixEstilo')){var es=document.createElement('style');es.id='pixEstilo';es.textContent='#pixDlg::backdrop{background:rgba(0,0,0,.55)}@media (max-width:520px){#pixDlg{position:fixed;inset:auto 0 0 0;margin:0;width:100%!important;max-width:100%;border-radius:22px 22px 0 0!important;padding-bottom:env(safe-area-inset-bottom)}}#pixDlg .pixFechar:hover,#pixDlg .pixX:hover{filter:brightness(.96)}';document.head.appendChild(es)}
 var nome=esc(s.name||'');
 d.innerHTML=''
 +'<form method="dialog" class="pixF" style="position:relative;padding:22px 22px 18px;display:grid;gap:14px;margin:0;font-family:inherit">'
 +'<button value="cancel" aria-label="Fechar" class="pixX" style="position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:50%;border:0;background:var(--ln,#e2e2dd);color:inherit;font-size:1.3rem;line-height:1;cursor:pointer;display:grid;place-items:center">×</button>'
 +'<div style="display:flex;align-items:center;gap:12px">'
 +'<span style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:#fdecea;flex:none"><svg viewBox="0 0 48 48" width="28" height="28" aria-hidden="true"><rect x="9" y="19" width="30" height="24" rx="3" fill="#ef5b4c"/><rect x="7" y="14" width="34" height="8" rx="3" fill="#ef5b4c"/><rect x="21.5" y="14" width="5" height="29" fill="#f2c94c"/></svg></span>'
 +'<div><h2 style="margin:0;font-size:1.08rem;letter-spacing:-.01em">Caixinha de presente</h2>'
 +'<p style="margin:2px 0 0;font-size:.82rem;color:var(--mu,#5d6168)">'+(nome?'Contribua com '+nome+' pelo Pix.':'Contribua pelo Pix.')+'</p></div></div>'
 +'<div style="display:flex;gap:8px;flex-wrap:wrap">'
 +[10,20,50].map(function(v){return '<button type="button" data-v="'+v+'" style="padding:8px 14px;border-radius:999px;border:1px solid var(--ln,#e2e2dd);background:transparent;color:inherit;font:inherit;font-size:.85rem;cursor:pointer">R$ '+v+'</button>'}).join('')
 +'</div>'
 +'<label style="display:grid;gap:6px;font-size:.82rem;color:var(--mu,#5d6168)">Valor'
 +'<span style="display:flex;align-items:center;gap:8px;border:1.5px solid var(--ln,#e2e2dd);border-radius:14px;padding:0 14px;background:var(--bg,#fff)">'
 +'<span style="font-weight:700;color:inherit">R$</span>'
 +'<input id="pixV" inputmode="decimal" placeholder="0,00" autocomplete="off" style="flex:1;min-width:0;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:1.25rem;font-weight:700;padding:12px 0"></span></label>'
 +'<p id="pixE" style="margin:0;color:#c0392b;font-size:.82rem;min-height:1em"></p>'
 +'<button type="button" id="pixG" style="padding:14px;border-radius:14px;border:0;background:#17191c;color:#fff;font:inherit;font-weight:700;cursor:pointer">Gerar código Pix</button>'
 +'<div id="pixR" hidden style="display:grid;gap:10px;padding:14px;border-radius:16px;background:var(--bg,#f6f6f4);border:1px solid var(--ln,#e2e2dd)">'
 +'<p style="margin:0;font-size:.8rem;color:var(--mu,#5d6168)">Copie o código e cole no Pix copia e cola do seu banco. O valor já vai preenchido.</p>'
 +'<textarea id="pixC" readonly rows="3" style="padding:10px;border:1px solid var(--ln,#e2e2dd);border-radius:12px;font:12px/1.35 monospace;resize:none;background:var(--c1,#fff);color:inherit"></textarea>'
 +'<button type="button" id="pixK" style="padding:12px;border-radius:12px;border:0;background:#1f7a4d;color:#fff;font:inherit;font-weight:700;cursor:pointer">Copiar código Pix</button>'
 +'<p id="pixOk" style="margin:0;font-size:.82rem;color:#1f7a4d;min-height:1em"></p></div>'
 +'<button value="cancel" class="pixFechar" style="width:100%;padding:13px;border-radius:14px;border:1.5px solid var(--ln,#e2e2dd);background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer">Fechar</button>'
 +'</form>';
 document.body.appendChild(d);d.showModal();
 var $=function(i){return d.querySelector(i)};
 function valor(){return parseFloat(String($('#pixV').value).replace(/\./g,'').replace(',','.'))}
 d.querySelectorAll('[data-v]').forEach(function(bt){bt.onclick=function(){$('#pixV').value=bt.getAttribute('data-v')+',00';$('#pixE').textContent=''}});
 $('#pixG').onclick=function(){var v=valor();
  if(!(v>0)){$('#pixE').textContent='Digite um valor maior que zero.';return}
  $('#pixE').textContent='';
  $('#pixC').value=payloadPix({tipo:s.pix_tipo,chave:s.pix_chave,nome:s.name,cidade:cidadeDe(s.address)},v);
  $('#pixR').hidden=false;$('#pixOk').textContent='';};
 $('#pixK').onclick=function(){var t=$('#pixC').value;
  var fim=function(){$('#pixK').textContent='Código copiado!';$('#pixOk').textContent='Pronto. Agora é só colar no app do seu banco.';setTimeout(function(){$('#pixK').textContent='Copiar código Pix'},2200)};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(fim,function(){$('#pixC').select();document.execCommand&&document.execCommand('copy');fim()})}
  else{$('#pixC').select();document.execCommand&&document.execCommand('copy');fim()}};
}

function monta(s){
 var ep=s.epoca;
 if(ep=='natal'){neve();if(s.pix_chave&&s.pix_tipo)caixinhaPix(s)}
 else if(ep=='anonovo'){fogos()}
 else if(ep=='pascoa'){coelho()}
}
})();
