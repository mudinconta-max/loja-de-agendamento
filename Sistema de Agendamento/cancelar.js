/* ÁREA DO CLIENTE - ver o pedido e cancelar.
   O link vem no WhatsApp: cancelar.html#TOKEN. O token é secreto e único por agendamento; fica depois do # para não ir ao servidor do site. */
D.init('cancelar').then(async()=>{const $=q=>document.querySelector(q),esc=D.esc,t=location.hash.slice(1).trim(),box=$('#cx');
const DL=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],ML=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const brl=v=>'R$ '+Number(v).toFixed(2).replace('.',',');
const erro=(h,m)=>{box.innerHTML=`<div class="card"><h1>${esc(h)}</h1><p class="mut" style="margin:8px 0 16px">${esc(m)}</p><a class="btn gold" href="index.html">Agendar um horário</a></div>`};
if(t.length<32)return erro('Link incompleto','Use o link que foi enviado na conversa do WhatsApp.');
let a,aviso='';
const carrega=async()=>{try{a=await D.cancelInfo(t)}catch(e){a=undefined;return erro('Não foi possível abrir','Tente de novo em instantes. '+e.message)}
 if(!a)return erro('Horário não encontrado','Confira o link enviado na conversa do WhatsApp.');draw()};
function draw(){const d=new Date(a.date+'T12:00'),st=a.status,tag={pendente:['pendente','Aguardando confirmação'],confirmado:['confirmado','Confirmado'],cancelado:['cancelado','Cancelado'],recusado:['recusado','Recusado']}[st]||['pendente',st];
 document.title=a.store;$('#nome').textContent=a.store;
 const wa=a.whatsapp?`<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${D.wa(a.whatsapp)}">Falar com a barbearia</a>`:'',
  mp=a.address?`<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.address)}">Ver localização</a>`:'';
 const nota=a.can_cancel?'':st=='cancelado'?'Este horário foi cancelado e já está liberado para outras pessoas.':st=='recusado'?'Este horário não foi aceito pela barbearia.':'Este horário já passou e não pode mais ser cancelado.';
 box.innerHTML=`${aviso?`<div class="msg o big">${esc(aviso)}</div>`:''}<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px"><h1>Seu horário</h1><span class="tag ${tag[0]}">${tag[1]}</span></div>
 <div class="rl"><span>Cliente</span><b>${esc(a.client_name||'—')}</b></div><div class="rl"><span>Serviço</span><b>${esc(a.service)}</b></div><div class="rl"><span>Barbeiro</span><b>${esc(a.barber)}</b></div>
 <div class="rl"><span>Data</span><b>${DL[d.getDay()]}, ${d.getDate()} de ${ML[d.getMonth()]}</b></div><div class="rl"><span>Chegue às</span><b>${D.hm(D.m(a.time)-5)}</b></div><div class="rl"><span>Valor</span><b>${brl(a.price)}</b></div>
 ${nota?`<p class="mut" style="margin-top:12px">${esc(nota)}</p>`:`<div class="acts" id="ac"><button class="btn" id="cn" style="border-color:#f87171;color:#f87171">Cancelar meu horário</button></div>
 <div id="cf" hidden><p style="margin:14px 0 10px"><b>Tem certeza?</b> O horário será liberado para outras pessoas.</p><div class="acts"><button class="btn gold" id="sim">Sim, cancelar</button><button class="btn" id="nao">Voltar</button></div></div>`}
 <div id="er" class="msg w" hidden style="margin-top:12px"></div></div>
 <div class="acts">${wa}${mp}<a class="btn" href="index.html">Agendar outro horário</a></div>`;
 const cn=$('#cn');if(cn){cn.onclick=()=>{$('#ac').hidden=true;$('#cf').hidden=false};$('#nao').onclick=()=>{$('#cf').hidden=true;$('#ac').hidden=false};
  $('#sim').onclick=async()=>{const b=$('#sim');b.disabled=true;try{await D.cancelar(t);aviso='Horário cancelado. Ele já foi liberado.';await carrega()}catch(e){b.disabled=false;const m=$('#er');m.textContent=e.message;m.hidden=false}}}}
await carrega()});
