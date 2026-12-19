/* SITE DO CLIENTE - agendamento
   Fluxo: barbeiro > serviço > dia > DIGITAR o horário que quer.
   O cliente só enxerga o horário de CHEGADA (é o que ele digita, escolhe e reserva).
   O sistema guarda o INÍCIO do atendimento = chegada + ANT (5 min) e calcula sozinho a ocupação (início + duração do serviço).
   - Horário livre: confirma a chegada.
   - Ocupado/fora do expediente/já passou: avisa e sugere as chegadas livres mais próximas (coladas nos atendimentos já marcados). */
D.init('cliente').then(async ok=>{if(!ok)return;const s=D.load(),$=q=>document.querySelector(q),c=s.cfg,E=s.empresa,esc=D.esc,ANT=0;document.title=E.nome||'Agendamento online';let T=Seg.usa(E.segmento,E.cor);$('#lb').textContent=T.Pro;try{window.Marca&&Marca.aplica(E,{start:'index.html'})}catch(e){}
const DS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],FL=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],MS=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const bonito=t=>String(t||'').toLowerCase().replace(/(^|\s)(\S)/g,(m,a,b)=>a+b.toUpperCase()).replace(/\s(De|Da|Do|Dos|Das|E)(?=\s)/g,x=>x.toLowerCase()),brl=v=>'R$ '+Number(v).toFixed(2).replace('.',','),svs=()=>s.servicos.filter(x=>x.ativo),SV=()=>s.servicos.find(x=>x.id==st.s);
const dias=()=>{const r=[],d=new Date();for(let i=0;r.length<10&&i<45;i++,d.setDate(d.getDate()+1))if(c.dias[d.getDay()])r.push(new Date(d));return r};
// st.q = o que o cliente digitou; st.hora = início (HH:MM) do horário livre escolhido/confirmado
const st={b:(s.barbeiros[0]||{}).id,s:(svs()[0]||{}).id,data:D.iso(dias()[0]||new Date()),q:'',hora:''};
const agora=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()},ehoje=()=>st.data==D.iso(new Date());
const hh=h=>h.replace(/^0/,'').replace(':00','h').replace(':','h'),hd=()=>D.hDia(c,new Date(st.data+'T12:00').getDay()),sem=()=>{const h=hd();return h.pausaIni!=h.pausaFim&&h.pausaIni!='00:00'?`${hh(h.abre)} às ${hh(h.pausaIni)} e ${hh(h.pausaFim)} às ${hh(h.fecha)}`:`${hh(h.abre)} às ${hh(h.fecha)}`};
const chegada=h=>D.hm(D.m(h)-ANT);
// "1640" -> 16:40 | "940" -> 9:40 | "16" -> 16:00 | vazio -> undefined | inválido -> false
function parse(q){const d=q.replace(/\D/g,'');if(!d)return;let h,m;
 if(d.length<=2){h=+d;m=0}else if(d.length==3){const um=+d[0]>2;h=um?+d[0]:+d.slice(0,2);m=um?+d.slice(1):+d.slice(2)*10}else{h=+d.slice(0,2);m=+d.slice(2,4)}
 return h<24&&m<60?h*60+m:false}
function mask(q){const d=q.replace(/\D/g,'').slice(0,4);if(d.length<3)return d;const um=d.length==3&&+d[0]>2;return um?d[0]+':'+d.slice(1):d.slice(0,2)+':'+d.slice(2)}
// 'ok' | 'fora' | 'ocupado' | 'passou'
// Folga que sobraria antes do início: se ficar parado um tempinho que não cabe nenhum serviço (ex.: 5 min), o horário conta como ocupado
// e o cliente recebe a sugestão "colada" (chegada 5 min antes de o barbeiro terminar). Referência: abertura, volta do almoço ou fim do atendimento anterior.
const durS=(id,x)=>(x&&x.min)||(s.servicos.find(z=>z.id==id)||{min:40}).min,menor=()=>Math.min(...svs().map(x=>x.min),999);
function folga(t){const h=hd();let ref=D.m(h.abre);if(h.pausaIni!=h.pausaFim&&t>=D.m(h.pausaFim))ref=Math.max(ref,D.m(h.pausaFim));
 s.ag.filter(x=>x.b==st.b&&x.data==st.data&&(x.status=='pendente'||x.status=='confirmado')).forEach(x=>{const e=D.m(x.hora)+durS(x.s,x);if(e<=t)ref=Math.max(ref,e)});
 const g=t-ref;return g>0&&g<menor()}
const estado=(t,sv)=>{if(ehoje()&&t-ANT<=agora())return'passou';const k=D.livre(s,st.b,st.data,t,sv.min);return k=='ok'&&folga(t)?'ocupado':k};
// Horários livres mais próximos de t. Candidatos "colados" nos atendimentos (fim de um / começo antes do próximo), para a agenda não ficar com buracos.
function sugestoes(t,sv){const dur=sv.min,h=hd(),cand=new Set([D.m(h.abre),D.m(h.pausaFim),D.m(h.fecha)-dur,D.m(h.pausaIni)-dur]);
 s.ag.filter(x=>x.b==st.b&&x.data==st.data&&(x.status=='pendente'||x.status=='confirmado')).forEach(x=>{const i=D.m(x.hora),v={min:x.min||(s.servicos.find(z=>z.id==x.s)||{min:40}).min};cand.add(i+v.min);cand.add(i-dur)});
 return[...cand].filter(x=>x!=t&&estado(x,sv)=='ok').sort((a,b)=>Math.abs(a-t)-Math.abs(b-t)).slice(0,3).sort((a,b)=>a-b)}
// Resultado da consulta do que o cliente digitou
function avalia(){const sv=SV();if(!sv)return{k:'sem'};const t=parse(st.q);if(t===undefined)return{k:'vazio'};if(t===false)return{k:'inv'};
 const ini=t+ANT,k=estado(ini,sv);return k=='ok'?{k,t:ini}:{k,t:ini,sug:sugestoes(ini,sv)}}
function say(m,k){const e=$('#msg');e.textContent=m;e.hidden=!m;e.className='msg '+k}
function check(){const sv=SV();if(!sv)return{msg:'Nenhum serviço disponível no momento.',w:1};if(!st.hora)return{msg:'Digite o horário que você quer para continuar.'};
 const t=D.m(st.hora),k=estado(t,sv);return k=='ok'?{ok:1,msg:''}:{w:1,msg:'Esse horário não está mais disponível. Digite outro.'}}
function res(){const sv=SV(),b=s.barbeiros.find(x=>x.id==st.b),d=new Date(st.data+'T12:00');
 $('#rb').textContent=bonito(b.nome);$('#rs').textContent=sv?sv.nome:'—';$('#rd').textContent=DS[d.getDay()]+', '+d.getDate()+' '+MS[d.getMonth()];
 $('#rh').textContent=st.hora?chegada(st.hora):'—';$('#rt').textContent=sv?brl(sv.valor):'—';
 const r=check();say(r.msg,r.ok?'o':r.w?'w':'n')}
// Área de resposta abaixo do campo de horário
function resposta(){const a=avalia(),e=$('#aviso');st.hora=a.k=='ok'?D.hm(a.t):'';
 const sg=l=>l&&l.length?`<div class="sg">${l.map(x=>`<button type="button" class="sgb" data-sg="${chegada(D.hm(x))}"><b>${chegada(D.hm(x))}</b></button>`).join('')}</div>`:`<div class="msg w big">Sem horários livres neste dia. Escolha outro dia ou outr${T.art} ${T.pro}.</div>`;
 let h='';
 if(a.k=='ocupado')h=`<div class="msg w big">Nesse horário ${T.art} ${T.pro} está ${T.ocup}. Estes horários estão disponíveis, perto do que você quer:</div>${sg(a.sug)}`;
 else if(a.k=='fora')h=`<div class="msg w big">Nesse horário não atendemos. Atendemos das ${sem()}. Escolha um horário disponível:</div>${sg(a.sug)}`;
 else if(a.k=='passou')h=`<div class="msg w big">Esse horário já passou. Escolha um horário disponível:</div>${sg(a.sug)}`;
 else if(a.k=='ok')h=`<div class="msg o big">Horário livre! Pode confirmar o agendamento.</div>`;
 else if(a.k=='inv')h='<div class="msg w big">Digite um horário válido. Exemplo: 16:40</div>';
 e.innerHTML=h;res();return a}
const grupos=()=>[{c:'',l:svs()}];
const norm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),dur=m=>m<60?m+' min':Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):'');
function ajustaLista(){const w=$('.sxw'),v=$('.sxl');if(!w||!v)return;const f=()=>w.classList.toggle('mais',v.scrollTop+v.clientHeight<v.scrollHeight-6);v.addEventListener('scroll',f,{passive:true});requestAnimationFrame(f);
 // Rolagem encadeada: ao chegar no fim (ou no começo) da lista, o dedo continua rolando a PÁGINA, sem travar.
 let y=0;v.addEventListener('touchstart',e=>{y=e.touches[0].clientY},{passive:true});
 v.addEventListener('touchmove',e=>{const n=e.touches[0].clientY,dy=y-n;y=n;const fim=v.scrollTop+v.clientHeight>=v.scrollHeight-1,ini=v.scrollTop<=0;
  if((dy>0&&fim)||(dy<0&&ini)){if(e.cancelable)e.preventDefault();window.scrollBy(0,dy)}},{passive:false})}
// no botão aparece só o 1º nome (mais limpo); se dois profissionais têm o mesmo 1º nome, aparece o nome inteiro
const pnome=b=>{const f=bonito(b.nome).split(' ')[0];return s.barbeiros.filter(x=>bonito(x.nome).split(' ')[0]==f).length>1?bonito(b.nome):f};
function render(){const rol=($('.sxl')||{}).scrollTop||0;
 $('#passos').innerHTML=`<h3><i>1</i>${esc(T.escolha)}<small>${esc(T.dica)}</small></h3><div class="pros" data-n="${Math.min(s.barbeiros.length,5)}" style="--n:${Math.min(s.barbeiros.length,4)}" role="radiogroup" aria-label="${esc(T.Pro)}">${s.barbeiros.map(b=>`<button type="button" class="pro ${b.id==st.b?'on':''}" data-b="${b.id}" role="radio" aria-checked="${b.id==st.b}" title="${esc(bonito(b.nome))}">${D.av(b)}<span class="bn">${esc(pnome(b))}</span><svg class="ic ck" aria-hidden="true"><use href="#i-ck"/></svg></button>`).join('')}</div>
 <h3><i>2</i>Escolha o serviço${svs().length>3?`<small>${svs().length} opções</small>`:''}</h3>${svs().length>7?`<label class="sxb"><svg class="ic"><use href="#i-busca"/></svg><input id="sxq" type="search" placeholder="Buscar serviço" autocomplete="off" value="${esc(st.sq||'')}" aria-label="Buscar serviço"></label>`:''}<div class="sxw${svs().length>3?' rol':''}"><div class="sxl" role="listbox" aria-label="Serviços">${grupos().map(g=>(g.h?`<p class="sxc"${g.l.some(x=>norm(x.nome).includes(norm(st.sq||'')))?'':' hidden'}>${esc(g.c)}</p>`:'')+g.l.map(x=>`<button class="op sxi ${x.id==st.s?'on':''}" data-s="${x.id}" data-n="${esc(norm(x.nome))}" role="option" aria-selected="${x.id==st.s}"${norm(x.nome).includes(norm(st.sq||''))?'':' hidden'}><span class="rd" aria-hidden="true"></span>${Seg.icone(x.nome)}<span class="t"><b>${esc(x.nome)}</b></span><span class="p">${brl(x.valor)}</span></button>`).join('')).join('')}<p class="sx0" hidden>Nenhum serviço encontrado.</p></div></div>
 <h3><i>3</i>Escolha o dia <small>só aparecem os dias de atendimento</small></h3><div class="dias">${dias().map(d=>{const i=D.iso(d);return`<button class="op dia ${i==st.data?'on':''}" data-d="${i}">${DS[d.getDay()]}<b>${d.getDate()}</b></button>`}).join('')}</div>
 <h3><i>4</i>Digite o horário que você quer</h3><div class="hq"><input id="hm" type="text" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="Digite a hora, como 16:40" value="${esc(st.q)}" aria-label="Horário que você quer, por exemplo 16:40"><button type="button" class="btn gold" id="hv">Ver horário</button></div><div id="aviso" aria-live="polite"></div>`;const v=$('.sxl');if(v)v.scrollTop=rol;ajustaLista();resposta()}
$('#passos').onclick=e=>{const b=e.target.closest('button'),g=b&&b.dataset;if(!b)return;
 if(g.sg){S.sugestao();st.q=g.sg;$('#hm').value=g.sg;resposta();return}
 if(b.id=='hv'){$('#hm').value=st.q=mask($('#hm').value);const a=resposta();a.k=='ok'?S.hora():S.erro();return}
 // a tela muda NA HORA; a agenda do dia chega em seguida (antes esperava a internet e dava atraso)
 if(g.b){if(st.b==g.b)return;st.b=g.b;S.barbeiro();document.querySelectorAll('.pro').forEach(x=>{const on=x.dataset.b==g.b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});resposta();return}
 else if(g.s){if(st.s==g.s)return;st.s=g.s;S.servico();document.querySelectorAll('.sxi').forEach(x=>{const on=x.dataset.s==g.s;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});resposta();return}
 else if(g.d){if(st.data==g.d)return;st.data=g.d;S.dia();render();D.busy(g.d).catch(()=>{}).then(()=>{if(st.data==g.d)resposta()});return}
 else return;render()};
// ao digitar: coloca os dois pontos sozinho e consulta quando completa (4 números)
$('#passos').oninput=e=>{if(e.target.id=='sxq'){const q=norm(e.target.value);st.sq=e.target.value;let n=0;document.querySelectorAll('.sxi').forEach(x=>{const v=x.dataset.n.includes(q);x.hidden=!v;if(v)n++});document.querySelectorAll('.sxc').forEach(h=>{let e=h.nextElementSibling,t=0;while(e&&!e.classList.contains('sxc')&&!e.classList.contains('sx0')){if(!e.hidden)t=1;e=e.nextElementSibling}h.hidden=!t});const z=$('.sx0');if(z)z.hidden=n>0;const v=$('.sxl');if(v)v.scrollTop=0;return}if(e.target.id!='hm')return;const v=e.target.value=mask(e.target.value);st.q=v;st.hora='';
 if(v.replace(/\D/g,'').length>=4){const a=resposta();a.k=='ok'?S.hora():S.erro()}else{$('#aviso').innerHTML='';res()}};
$('#passos').onkeydown=e=>{if(e.target.id=='hm'&&e.key=='Enter'){e.preventDefault();$('#hv').click()}};
$('#tel').oninput=e=>{const v=e.target.value.replace(/\D/g,'').slice(0,11),k=v.length>10?7:6;e.target.value=v.length>2?`(${v.slice(0,2)}) ${v.slice(2,k)}${v.length>k?'-'+v.slice(k):''}`:v};
// Reconhece quem já agendou neste aparelho: preenche nome e WhatsApp sozinho. Os dados ficam só no celular da pessoa (nada vai para o servidor).
const KC='ag_cli:'+location.hostname,lerC=()=>{try{return JSON.parse(localStorage.getItem(KC)||'null')}catch(e){return null}};
{const k=lerC();if(k&&k.n&&k.t){$('#nome-c').value=k.n;$('#tel').value=k.t;$('#tel').oninput({target:$('#tel')});
 const l=document.createElement('button');l.type='button';l.className='lkc';l.textContent='Não é você? Limpar dados';
 l.onclick=()=>{try{localStorage.removeItem(KC)}catch(e){}$('#nome-c').value='';$('#tel').value='';l.remove()};$('#tel').insertAdjacentElement('afterend',l)}}
$('#go').onclick=async()=>{const n=$('#nome-c').value.trim(),t=$('#tel').value.replace(/\D/g,''),r=check(),sv=SV();
 if(!st.hora||!r.ok){S.erro();return say(st.hora?r.msg:'Digite o horário que você quer e confirme que está disponível.','w')}
 if(n.length<2){S.erro();return say('Informe seu nome completo.','w')}if(t.length<10){S.erro();return say('Informe seu WhatsApp com DDD.','w')}
 const w=window.open('','_blank'),btn=$('#go');await Promise.race([D.msgP||0,new Promise(r=>setTimeout(r,1500))]);let tok;btn.disabled=true;
 try{await D.busy(st.data);const r2=check();if(!r2.ok){w&&w.close();resposta();S.erro();return say('Esse horário acabou de ser reservado. Escolha outro.','w')}
  tok=await D.agendar(st.b,st.s,st.data,st.hora,n,t)}catch(e){w&&w.close();S.erro();return say(e.message||'Não foi possível agendar.','w')}finally{btn.disabled=false}
 S.ok();try{localStorage.setItem(KC,JSON.stringify({n,t}))}catch(e){}
 const b=s.barbeiros.find(x=>x.id==st.b),d=new Date(st.data+'T12:00');
 const link=tok?location.origin+location.pathname.replace(/[^/]*$/,'')+'cancelar.html#'+tok:'';
 const modelo=(E.msg||'').trim(),vars={cliente:n,loja:E.nome,servico:sv.nome,barbeiro:b.nome,valor:brl(sv.valor),data:FL[d.getDay()]+', '+d.getDate()+'/'+(d.getMonth()+1),hora:chegada(st.hora),status:'confirmado',link};
 let txt=modelo?D.zapFill(modelo,vars):[T.emoji+' *NOVO AGENDAMENTO*','','Olá! Acabei de agendar meu horário pelo site.','','📋 *DETALHES DO ATENDIMENTO*','',
  '👤 *Nome:* '+n,T.emoji+' *Serviço:* '+sv.nome+' ('+brl(sv.valor)+')','📅 *Data:* '+FL[d.getDay()],'🗓️ *Data completa:* '+d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'}),'🕒 *Horário:* '+chegada(st.hora),'',
  'Obrigado!',
  ...(link?['','━━━━━━━━━━━━━━','','⚠️ *PRECISA CANCELAR?*','','Não poderá ir? Cancele pelo link abaixo e libere o horário.','','🔗 *Cancelar meu agendamento:*',link]:[]),
  '','Agradecemos pela compreensão! '+T.emoji2].join('\n');
 if(modelo&&link&&!modelo.includes('{link}'))txt+='\n\n🔗 Cancelar meu agendamento:\n'+link;
 const u='https://api.whatsapp.com/send?phone='+E.whatsapp+'&text='+encodeURIComponent(txt);w?w.location.href=u:window.open(u,'_blank');await D.busy(st.data).catch(()=>{});
 st.q=st.hora='';render();say('Agendamento confirmado! Os detalhes e o link para cancelar foram pelo WhatsApp.','o')};
// sons dos itens que não têm som próprio (tudo que dá para tocar faz um som diferente)
const som=(q,f)=>{const e=$(q);e&&e.addEventListener('pointerdown',()=>S[f]())};
som('#tema','tema');som('#fw','link');som('#fi','insta');som('#fm','mapa');som('.top a[href="painel.html"]','painel');
$('#passos').addEventListener('focusin',e=>{if(e.target.id=='hm')S.campo()});['#nome-c','#tel'].forEach(q=>$(q).addEventListener('focus',()=>S.campo()));
// rodapé
{const f=$('#fd'),n=document.createElement('b');n.textContent=E.dev||'Mudinho Dev';f.replaceChildren('Desenvolvido por ',n);if(E.devwa)f.href='https://wa.me/'+E.devwa;f.hidden=false}
window.Divulga&&Divulga.monta(E);
document.title=E.nome;
// entrada: usa a logo de entrada (ou a logo do topo, ou o nome). Ver entrada.js
Entrada.marca(E.nome,E.logo||E.intro);$('#nome').textContent=E.nome;{const m=document.createElement('span');m.className='mono';m.setAttribute('aria-hidden','true');m.textContent=String(E.nome||'').split(/\s+/).filter(w=>w&&!/^(de|da|do|dos|das|e|&)$/i.test(w)).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'•';$('.brand').prepend(m)}
const ig=D.ig(E.instagram),mp=D.mapa(E);$('#fw').href='https://wa.me/'+E.whatsapp;$('#fi').href=D.igUrl(ig);$('#fi').hidden=!ig;$('#fw').hidden=!E.whatsapp;$('#fm').href=mp||'#';$('#fm').hidden=!mp;
// Rodapé: agrupa dias seguidos com o mesmo horário. Ex.: "Segunda a Sexta, 09h às 20h · Sábado, 09h às 14h · Domingo, 09h às 12h"
const faixa=()=>{const fh=h=>h.replace(':00','h').replace(':','h'),ord=[1,2,3,4,5,6,0].filter(i=>c.dias[i]).map(i=>{const h=D.hDia(c,i);return{i,t:fh(h.abre)+' às '+fh(h.fecha)}}),g=[];
 ord.forEach(x=>{const u=g[g.length-1],p=u&&u.d[u.d.length-1];if(u&&u.t==x.t&&(p+1)%7==x.i)u.d.push(x.i);else g.push({t:x.t,d:[x.i]})});
 return g.map(u=>(u.d.length>1?FL[u.d[0]]+' a '+FL[u.d[u.d.length-1]]:FL[u.d[0]])+', '+u.t).join(' · ')};
// aberto agora? (horário de Brasília: dia da semana, expediente e almoço)
const aberto=()=>{const n=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Sao_Paulo'})),mm=n.getHours()*60+n.getMinutes(),h=D.hDia(c,n.getDay());
 if(!c.dias[n.getDay()]||mm<D.m(h.abre)||mm>=D.m(h.fecha))return false;
 if(h.pausaIni!=h.pausaFim&&h.pausaIni!='00:00'&&mm>=D.m(h.pausaIni)&&mm<D.m(h.pausaFim))return false;return true};
const pinta=()=>{const o=aberto();$('#fh').innerHTML=`<span class="st ${o?'on':'off'}"><i></i>${o?'Aberto':'Fechado'}</span><span>${esc(faixa())}</span>`};pinta();setInterval(pinta,30000);
Tema.liga($('#tema'));S.liga();
render();Entrada.fim();(D.msgP||Promise.resolve()).then(()=>{const mudou=!!E.segmento&&Seg.nome!==String(E.segmento).toLowerCase();if(E.segmento||E.cor!==undefined){T=Seg.usa(E.segmento,E.cor);$('#lb').textContent=T.Pro;try{window.Marca&&Marca.aplica(E,{start:'index.html'})}catch(e){}if(mudou)render()}});D.busy(st.data).then(()=>{if(!st.hora)resposta()}).catch(()=>{});
// fotos dos profissionais: chegam em segundo plano e entram sozinhas (sem travar a abertura do site)
D.fotos().then(m=>{if(m&&!document.activeElement.closest('#passos'))render()}).catch(()=>{});
// ATUALIZAÇÃO AO VIVO: serviço novo/alterado, profissional novo, horário (inclusive domingo) e horários ocupados aparecem sozinhos, sem recarregar a página.
{let pr=0,rod=0;
 const ajusta=()=>{if(!s.barbeiros.some(x=>x.id==st.b))st.b=(s.barbeiros[0]||{}).id;if(!svs().some(x=>x.id==st.s))st.s=(svs()[0]||{}).id;const ds=dias().map(d=>D.iso(d));if(ds.length&&!ds.includes(st.data))st.data=ds[0]};
 const edita=()=>{const a=document.activeElement;return!!(a&&a.closest&&a.closest('#passos')&&/^(INPUT|TEXTAREA)$/.test(a.tagName))};
 const tic=async()=>{if(rod||document.hidden)return;rod=1;
  try{let m=0;try{m=await D.atualiza()}catch(e){}
   if(m){ajusta();pr=1;pinta()}
   const d0=st.data;await D.busy(d0).catch(()=>{});if(st.data!=d0)return;
   if(pr&&!edita()){pr=0;render()}else if(!$('#go').disabled)resposta()}finally{rod=0}};
 // se a pessoa está digitando o horário, a tela só é refeita quando ela sair do campo (para o teclado não fechar)
 $('#passos').addEventListener('focusout',()=>setTimeout(()=>{if(pr&&!edita()){pr=0;render()}},350));
 setInterval(tic,8000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tic()});addEventListener('focus',tic);addEventListener('online',tic)}
}).catch(e=>{console.error(e);Entrada.erro(e&&e.rede?'Sem conexão. Confira a internet e tente de novo.':'Não foi possível carregar o site. Tente de novo em instantes.')});
