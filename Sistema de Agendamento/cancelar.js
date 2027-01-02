/* ÁREA DO CLIENTE - ver o pedido e cancelar.
   O link vem no WhatsApp: cancelar.html#TOKEN. O token é secreto e único por agendamento; fica depois do # para não ir ao servidor do site. */
Tema.liga(document.querySelector('#tema'));
// Tipo de negócio e cor da loja também nesta página (antes ficava sempre "Barbeiro", mesmo em loja de manicure ou outro profissional).
// 1) usa na hora o que este aparelho já guardou; 2) confere no banco e, se mudou, redesenha.
let SEGMUDA=()=>{};
try{const sg=localStorage.getItem('ag_seg:'+location.hostname);if(sg)Seg.usa(sg)}catch(e){}
D.init('cancelar').then(async()=>{const $=q=>document.querySelector(q),esc=D.esc,t=location.hash.slice(1).trim(),box=$('#cx');
const DL=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],ML=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const brl=v=>'R$ '+Number(v).toFixed(2).replace('.',',');
const ic=n=>`<svg class="ic"><use href="#i-${n}"/></svg>`;
const erro=(h,m,retry)=>{box.innerHTML=`<div class="cc c-vz"><span class="cb bad">${ic('alert')}</span><h1>${esc(h)}</h1><p>${esc(m)}</p><div class="ca">${retry?'<button class="btn gold" id="rt" type="button">Tentar de novo</button>':''}<a class="btn${retry?'':' gold'}" href="index.html">Agendar um horário</a></div></div>`;const r=$('#rt');if(r)r.onclick=()=>{box.innerHTML='<div class="cc sk"><i></i><i></i><i></i><i></i></div>';carrega()}};
if(t.length<32)return erro('Link incompleto','Use o link que foi enviado na conversa do WhatsApp.');
let a,aviso='';
async function carrega(){try{a=await D.cancelInfo(t)}catch(e){a=undefined;return erro('Não foi possível abrir',e.message||'Tente de novo em instantes.',1)}
 if(!a)return erro('Horário não encontrado','Confira o link enviado na conversa do WhatsApp.');draw()}
function draw(){const d=new Date(a.date+'T12:00'),st=a.status,
 tag={pendente:['ok','Confirmado','ok'],confirmado:['ok','Confirmado','ok'],cancelado:['bad','Cancelado','x'],recusado:['bad','Recusado','x']}[st]||['n',st,'clock'];
 document.title=a.store;$('#nome').textContent=a.store;
 const wa=a.whatsapp?`<a class="gh" target="_blank" rel="noopener" href="https://wa.me/${D.wa(a.whatsapp)}">${ic('wa')}<span>WhatsApp</span></a>`:'',
  mp=a.address?`<a class="gh" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.address)}">${ic('pin')}<span>Ver localização</span></a>`:'';
 const nota=a.can_cancel?'':st=='cancelado'?'Este horário foi cancelado e já está liberado para outras pessoas.':st=='recusado'?'Este horário não foi aceito pela loja.':'Este horário já passou e não pode mais ser cancelado.';
 box.innerHTML=`${aviso?`<div class="msg o" role="status">${esc(aviso)}</div>`:''}
 <article class="cc">
  <div class="c-top"><span class="cb ${tag[0]}">${ic(tag[2])}</span><div><h1>Seu horário</h1><span class="tag2 ${tag[0]}">${esc(tag[1])}</span></div></div>
  <div class="c-big"><div><small>${ic('cal')}Data</small><b>${DL[d.getDay()].slice(0,3)}, ${d.getDate()} ${ML[d.getMonth()]}</b></div><div><small>${ic('clock')}Horário</small><b>${esc(a.time)}</b></div></div>
  <dl class="c-ls"><div><dt>Serviço</dt><dd>${esc(a.service)}</dd></div><div><dt>${esc(Seg.atual.Pro)}</dt><dd>${esc(a.barber)}</dd></div><div><dt>Cliente</dt><dd>${esc(a.client_name||'—')}</dd></div><div class="tt"><dt>Valor</dt><dd>${brl(a.price)}</dd></div></dl>
  ${nota?`<p class="c-nt">${esc(nota)}</p>`:`<div class="ca" id="ac"><button class="btn dng" id="cn" type="button">Cancelar meu horário</button></div>
  <div id="cf" class="c-cf" hidden><p><b>Cancelar este horário?</b><span>Ele será liberado para outras pessoas.</span></p><div class="ca"><button class="btn dng fill" id="sim" type="button">Sim, cancelar</button><button class="btn" id="nao" type="button">Voltar</button></div></div>`}
  <div id="er" class="msg w" hidden role="alert"></div>
 </article>
 <nav class="c-ol" aria-label="Outras ações">${wa}${mp}<a class="gh" href="index.html">${ic('plus')}<span>Agendar outro</span></a></nav>`;
 const cn=$('#cn');if(cn){cn.onclick=async()=>{cn.disabled=true;let ti=null;try{ti=await D.mpPix('taxa_info',{token:t})}catch(e){}cn.disabled=false;if(ti&&ti.exige&&ti.valor>0)return pagaTaxa(ti.valor);$('#ac').hidden=true;$('#cf').hidden=false};$('#nao').onclick=()=>{$('#cf').hidden=true;$('#ac').hidden=false};
  $('#sim').onclick=async()=>{const b=$('#sim');b.disabled=true;b.textContent='Cancelando…';try{await D.cancelar(t);aviso='Horário cancelado. Ele já foi liberado.';await carrega()}catch(e){b.disabled=false;b.textContent='Sim, cancelar';const m=$('#er');m.textContent=e.message;m.hidden=false}}}}
async function pagaTaxa(valor){
 let fim=false;
 box.innerHTML=`<article class="cc"><div class="c-top"><span class="cb bad">${ic('alert')}</span><div><h1>Taxa de cancelamento</h1><span class="tag2 bad">${esc(brl(valor))}</span></div></div>
 <p class="c-nt">Cancelamentos depois de 10 minutos do agendamento têm taxa. Pague o Pix abaixo para cancelar seu horário.</p>
 <div id="pxBox" class="c-cf"><p>Gerando o código Pix…</p></div>
 <div class="ca"><button class="btn" id="voltar" type="button">Voltar</button></div>
 <p id="pxSt" class="mut sm" style="margin:0"></p></article>`;
 $('#voltar').onclick=()=>{fim=true;carrega()};
 let ped;try{ped=await D.mpPix('taxa_gerar',{token:t});if(!ped||ped.erro)throw new Error(ped&&ped.msg||'Não consegui gerar o código agora.')}catch(e){$('#pxBox').innerHTML='<p>'+esc(e.message)+'</p>';return}
 $('#pxBox').innerHTML=(ped.qr_base64?`<img alt="QR Code do Pix" src="data:image/png;base64,${ped.qr_base64}" style="width:200px;height:200px;margin:0 auto 10px;display:block;border-radius:12px;background:#fff;padding:8px">`:'')
  +`<label class="sl">Pix copia e cola<textarea id="pxCo" readonly rows="3" style="font:12px/1.35 monospace;resize:none">${esc(ped.copia_cola)}</textarea></label>`
  +`<div class="ca"><button class="btn gold" id="pxCp" type="button">Copiar código Pix</button><button class="btn" id="pxJa" type="button" style="display:none">Já paguei</button></div>`;
 const ok=()=>{fim=true;$('#pxSt').textContent='Pagamento confirmado. Horário cancelado e liberado.';setTimeout(()=>carrega(),1500)};
 $('#pxCp').onclick=()=>{const tx=ped.copia_cola;const jj=$('#pxJa');if(jj&&!jj.dataset.t){jj.dataset.t=1;setTimeout(()=>{jj.style.display='';},8000)}const fim2=()=>{$('#pxCp').textContent='Código copiado!';setTimeout(()=>{const b=$('#pxCp');if(b)b.textContent='Copiar código Pix'},2200)};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(tx).then(fim2,()=>{$('#pxCo').select();document.execCommand&&document.execCommand('copy');fim2()});else{$('#pxCo').select();document.execCommand&&document.execCommand('copy');fim2()}};
 $('#pxJa').onclick=async()=>{$('#pxSt').textContent='Conferindo…';try{const s=await D.mpPix('status',{id:ped.id});if(s.status==='aprovado')ok();else if(s.status==='expirado'){fim=true;$('#pxSt').textContent='Este código venceu. Volte e gere outro.'}else $('#pxSt').textContent='Ainda não caiu. Aguarde alguns segundos.'}catch(e){$('#pxSt').textContent='Não consegui conferir agora. Tente de novo.'}};
 const tick=async()=>{if(fim)return;try{const s=await D.mpPix('status',{id:ped.id});if(s.status==='aprovado'){ok();return}if(s.status==='expirado'){fim=true;$('#pxSt').textContent='Este código venceu. Volte e gere outro.';return}}catch(e){}setTimeout(tick,2000)};
 tick();
}
SEGMUDA=()=>{try{if(a)draw()}catch(e){}};
 fetch(SB.url+'/rest/v1/rpc/public_store',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({p_domain:location.hostname})}).then(r=>r.json()).then(j=>{if(!j)return;try{window.Divulga&&Divulga.monta({nome:j.name||'',dev:j.developer_name||'',devwa:j.developer_whatsapp||''})}catch(e){}if(!j.segment)return;const antes=Seg.nome+'|'+Seg.cor;Seg.usa(j.segment,j.accent||'');try{localStorage.setItem('ag_seg:'+location.hostname,j.segment)}catch(e){}if(antes!==Seg.nome+'|'+Seg.cor)SEGMUDA()}).catch(()=>{});
await carrega()}).catch(()=>{document.querySelector('#cx').innerHTML='<div class="cc c-vz"><h1>Não foi possível abrir</h1><p>Tente de novo em instantes.</p></div>'});
