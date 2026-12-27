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

function neve(){var c=camada(),k=canvasNa(c),fl=[];
 function novo(){var q=Math.random();return{x:Math.random()*k.W(),y:Math.random()*k.H()-k.H(),r:q<.3?3.4:q<.7?2.3:1.3,v:q<.3?1.1:q<.7?.7:.4,amp:Math.random()*.8+.2,ph:Math.random()*6.28,a:q<.3?.9:q<.7?.65:.4}}
 for(var i=0;i<60;i++)fl.push(novo());
 (function f(){var ctx=k.ctx;ctx.clearRect(0,0,k.W(),k.H());
  for(var i=0;i<fl.length;i++){var p=fl[i];p.y+=p.v;p.ph+=.02;p.x+=Math.sin(p.ph)*p.amp*.4;
   if(p.y>k.H()+5){fl[i]=novo();fl[i].y=-5;continue}
   ctx.beginPath();ctx.fillStyle='rgba(255,255,255,'+p.a+')';ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill()}
  requestAnimationFrame(f)})()}

function fogos(){var c=camada(),k=canvasNa(c),ctx=k.ctx,rk=[],pa=[],pools=[['#ffd27a','#fff1c9'],['#ffffff','#dbe7ff'],['#ff8a65','#ffc2a8'],['#8ee3ff','#d7f6ff']];
 function lanca(){rk.push({x:k.W()*(.15+Math.random()*.7),y:k.H(),vy:-(3.6+Math.random()*1.2),alvo:k.H()*(.18+Math.random()*.3),cor:pools[Math.floor(Math.random()*pools.length)]})}
 function explode(x,y,cor){var n=100+Math.floor(Math.random()*40);for(var i=0;i<n;i++){var a=Math.random()*6.283,s=.6+Math.random()*2.2;
  pa.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,dec:.0045+Math.random()*.005,c:Math.random()<.85?cor[0]:cor[1],r:1.2+Math.random()*1.1})}}
 function hex(h,a){var n=parseInt(h.slice(1),16);return'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a.toFixed(2)+')'}
 var ult=0;
 (function f(t){ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,k.W(),k.H());
  if(t-ult>1800+Math.random()*900){lanca();ult=t}
  ctx.globalCompositeOperation='lighter';
  for(var i=rk.length-1;i>=0;i--){var r=rk[i];r.y+=r.vy;r.vy+=.025;
   ctx.beginPath();ctx.fillStyle='rgba(255,230,180,.9)';ctx.arc(r.x,r.y,1.8,0,6.283);ctx.fill();
   if(r.vy>=-.3||r.y<=r.alvo){explode(r.x,r.y,r.cor);rk.splice(i,1)}}
  for(var j=pa.length-1;j>=0;j--){var p=pa[j];p.vx*=.976;p.vy*=.976;p.vy+=.02;p.x+=p.vx;p.y+=p.vy;p.life-=p.dec;
   if(p.life<=0){pa.splice(j,1);continue}
   var g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*4);
   g.addColorStop(0,'rgba(255,255,255,'+(p.life*.9).toFixed(2)+')');g.addColorStop(.25,hex(p.c,p.life*.85));g.addColorStop(1,hex(p.c,0));
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.r*4,0,6.283);ctx.fill()}
  if(pa.length>900)pa.splice(0,pa.length-900);
  requestAnimationFrame(f)})(0);
 lanca();}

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
function cidadeDe(end){var t=String(end||'').split(/[,\-–]/).map(function(x){return x.trim()}).filter(Boolean);return t.length>1?t[t.length-1]:'BRASIL'}
function payloadPix(o,valor){
 var mai=tlv('00','br.gov.bcb.pix')+tlv('01',chavePix(o.tipo,o.chave));
 var p=tlv('00','01')+tlv('26',mai)+tlv('52','0000')+tlv('53','986');
 if(valor>0)p+=tlv('54',valor.toFixed(2));
 p+=tlv('58','BR')+tlv('59',semAcento(o.nome)||'RECEBEDOR')+tlv('60',semAcento(o.cidade)||'BRASIL')+tlv('62',tlv('05','***'))+'6304';
 return p+crc16(p)}

function caixinhaPix(s){
 var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Caixinha: contribuir por Pix');
 b.style.cssText='position:fixed;right:14px;bottom:14px;z-index:60;width:76px;height:76px;border-radius:22px;background:#fff;border:1px solid #f0d6d2;box-shadow:0 12px 26px rgba(120,20,10,.22);display:grid;place-items:center;cursor:pointer;padding:0;animation:flutuaE 3.2s ease-in-out infinite';
 b.innerHTML='<svg viewBox="0 0 48 48" width="52" height="52" aria-hidden="true"><defs><linearGradient id="gvE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef5b4c"/><stop offset="1" stop-color="#b8261a"/></linearGradient><linearGradient id="gdE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2c94c"/><stop offset="1" stop-color="#c8931e"/></linearGradient></defs><rect x="9" y="19" width="30" height="24" rx="3" fill="url(#gvE)"/><rect x="7" y="14" width="34" height="8" rx="3" fill="url(#gvE)"/><rect x="21.5" y="14" width="5" height="29" fill="url(#gdE)"/><path d="M24 14c-3-7-11-7-11-1.5 0 3 4.5 3.5 11 1.5zM24 14c3-7 11-7 11-1.5 0 3-4.5 3.5-11 1.5z" fill="none" stroke="url(#gdE)" stroke-width="3" stroke-linejoin="round"/></svg>';
 if(!document.getElementById('flutuaE')){var st=document.createElement('style');st.id='flutuaE';st.textContent='@keyframes flutuaE{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-7px) rotate(2deg)}}@media (prefers-reduced-motion:reduce){}';document.head.appendChild(st)}
 document.body.appendChild(b);
 b.addEventListener('click',function(){abrePix(s)});
}

function abrePix(s){
 var d=document.getElementById('pixDlg');if(d)d.remove();
 d=document.createElement('dialog');d.id='pixDlg';
 d.style.cssText='border:0;border-radius:18px;padding:0;width:min(92vw,380px);background:#fff;color:#17191c;box-shadow:0 20px 50px rgba(0,0,0,.35)';
 d.innerHTML='<form method="dialog" style="padding:22px;display:grid;gap:12px;margin:0">'
 +'<h2 style="margin:0;font-size:1.15rem">Contribuir com a caixinha</h2>'
 +'<p style="margin:0;font-size:.85rem;color:#5d6168">Digite o valor e pague pelo Pix. O código já sai com o valor.</p>'
 +'<label style="display:grid;gap:6px;font-size:.85rem">Valor (R$)<input id="pixV" inputmode="decimal" placeholder="0,00" style="padding:12px;border:1px solid #d9d9d4;border-radius:12px;font:inherit"></label>'
 +'<p id="pixE" style="margin:0;color:#b8261a;font-size:.82rem;min-height:1em"></p>'
 +'<button type="button" id="pixG" style="padding:12px;border-radius:12px;border:0;background:#17191c;color:#fff;font-weight:700;font:inherit;cursor:pointer">Gerar código Pix</button>'
 +'<div id="pixR" hidden style="display:grid;gap:8px"><textarea id="pixC" readonly rows="3" style="padding:10px;border:1px solid #d9d9d4;border-radius:12px;font:12px/1.3 monospace;resize:none"></textarea>'
 +'<button type="button" id="pixK" style="padding:12px;border-radius:12px;border:1px solid #17191c;background:#fff;color:#17191c;font-weight:700;font:inherit;cursor:pointer">Copiar código Pix</button>'
 +'<p id="pixOk" style="margin:0;font-size:.82rem;color:#1f5c4a;min-height:1em"></p></div>'
 +'<button value="cancel" style="justify-self:end;background:none;border:0;color:#5d6168;font:inherit;cursor:pointer">Fechar</button></form>';
 document.body.appendChild(d);d.showModal();
 var $=function(i){return d.querySelector(i)};
 $('#pixG').onclick=function(){var v=parseFloat(String($('#pixV').value).replace(/\./g,'').replace(',','.'));
  if(!(v>0)){$('#pixE').textContent='Digite um valor maior que zero.';return}
  $('#pixE').textContent='';$('#pixC').value=payloadPix({tipo:s.pix_tipo,chave:s.pix_chave,nome:s.name,cidade:cidadeDe(s.address)},v);$('#pixR').hidden=false};
 $('#pixK').onclick=function(){var t=$('#pixC').value;
  var fim=function(){$('#pixOk').textContent='Código copiado. Cole no app do seu banco.'};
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
