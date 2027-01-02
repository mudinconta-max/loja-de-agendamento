/* PAINEL - exige login (e-mail + senha criados na Central DEV).
   Dono: agenda, financeiro, serviços, horários e site da loja.
   Afiliado: só "Meus cortes" (registra o próprio corte e vê o próprio lucro). */
// guarda o aviso de instalação do navegador (Android/Chrome) para o botão "Instalar o painel"
let instPrompt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();instPrompt=e});
D.init('painel').then(()=>{const $=q=>document.querySelector(q),esc=D.esc,ses=D.sessao();
try{const E0=D.load().empresa||{};if(E0.segmento||E0.cor!==undefined)Seg.usa(E0.segmento,E0.cor)}catch(e){}  // cor/tipo da loja também no painel
try{window.Marca&&Marca.aplica(D.load().empresa||{},{start:'painel.html'})}catch(e){}  // ícone e nome da loja no app instalado
const testeFim=()=>{const t=(D.load().empresa||{}).teste;return!!t&&new Date(t)<=new Date()},
// Mensagens do WhatsApp: título em negrito (*...*), linhas em branco para respirar e dados em lista. O WhatsApp não aceita outra fonte.
zapTxt=(titulo,abre,dados,fecha)=>['*'+titulo+'*','',abre,''].concat(dados.length?dados.concat(['']):[]).concat([fecha]).join('\n'),
assinar=modo=>{const e=D.load().empresa||{},r=modo=='renovar';return e.devwa?'https://wa.me/'+D.wa(e.devwa)+'?text='+encodeURIComponent(zapTxt(r?'RENOVAÇÃO DE PLANO':'ASSINATURA DE PLANO',r?'Olá! Gostaria de renovar o plano do meu site de agendamento.':'Olá! Gostaria de assinar um plano para o meu site de agendamento.',e.nome?['🏪 *Loja:* '+e.nome]:[],r?'Fico no aguardo para reativar o meu acesso. Obrigado!':'Pode me enviar as opções disponíveis? Obrigado!')):''},
// Planos de assinatura: lista vem do config.js (window.SB.planos, ou window.PLANOS_POR_DOMINIO para preços diferentes por domínio).
// Cada plano abre o WhatsApp de quem vende já com a mensagem do plano escolhido.
planosLoja=()=>{const m=window.PLANOS_POR_DOMINIO||{};return m[location.hostname]||(window.SB&&SB.planos)||[]},
zapPlano=(pl,modo)=>{const e=D.load().empresa||{},vencido=modo=='venceu',vence=modo=='vence',r=modo=='renovar'||vence||vencido,dt=e.venc?new Date(e.venc+'T12:00').toLocaleDateString('pt-BR'):'',
 cab=(e.nome?['🏪 *Loja:* '+e.nome]:[]),
 dados=cab.concat(['📌 *'+(r?'Plano':'Plano escolhido')+':* '+pl.nome,'💰 *Valor:* '+pl.preco+(pl.per?' '+pl.per:'')],(!r&&pl.entrada)?['🧾 *Entrada única:* '+pl.entrada]:[],(vence&&dt)?['📅 *Vence em:* '+dt]:[]),
 tit=vence?'⏳ *RENOVAÇÃO ANTES DO VENCIMENTO*':r?'🔄 *RENOVAÇÃO DE PLANO*':'🆕 *NOVO PLANO*',
 abre=vence?'Olá! Gostaria de renovar o plano do meu site de agendamento antes que ele vença.':r?'Olá! Gostaria de renovar o plano do meu site de agendamento.':'Olá! Gostaria de assinar o plano do meu site de agendamento.',
 fecho=vence?'Fico no aguardo para manter o meu acesso ativo. Obrigado!':r?'Fico no aguardo para reativar o meu acesso. Obrigado!':'Pode me passar os próximos passos? Obrigado!',
 extra=(r&&!vence)?['⛔ O acesso está *suspenso* até a renovação.']:[],
 txt=[tit,'━━━━━━━━━━━━━━━','',abre,'',...dados,...(extra.length?['',...extra]:[]),'','_'+fecho+'_ 🙏'].join('\n');
 return e.devwa?'https://wa.me/'+D.wa(e.devwa)+'?text='+encodeURIComponent(txt):''},
abrePlanos=modo=>{const vencido=modo=='venceu',vence=modo=='vence'||vencido;modo=(modo=='renovar'||vence)?'renovar':'';const h=D.esc,prc=s=>h(s).replace(/R\$/g,'<span class="cs">R$</span>'),B=window.SB||{},fim=!!B.promoAte&&new Date(B.promoAte+'T23:59:59')<new Date();
 const L=planosLoja().filter(x=>x&&x.nome&&x.preco&&!x.teste).map(x=>fim&&x.promo?{...x,de:'',selo:''}:x).map(x=>modo?{...x,entrada:''}:x); // renovação: a entrada (implantação) não se repete
 if(!L.length){const k=assinar(modo);if(k)window.open(k,'_blank','noopener');return}
 const itens=(B.planoItens||[]).map(t=>'<span>'+h(t)+'</span>').join(''),
  ate=!fim&&B.promoAte?new Date(B.promoAte+'T12:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}):'';
 let d=document.getElementById('dpl');if(!d){d=document.createElement('dialog');d.id='dpl';d.className='pln';document.body.appendChild(d)}
 d.innerHTML='<form method="dialog"><button class="x" value="cancel" aria-label="Fechar">&times;</button>'
  +'<header class="hd2"><img class="lg" src="icon-192.png?v=3" alt="">'+(modo?'<span class="stp"><i></i>'+(vence?(vencido?'Plano vencido':'Plano vencendo'):'Acesso suspenso')+'</span>':testeFim()?'<span class="stp"><i></i>Teste encerrado</span>':'')+'<h2>'+(modo?'Renove seu plano':'Escolha seu plano')+'</h2><p class="sub">'+(modo?(vence?(vencido?'Escolha um plano e fale direto comigo no WhatsApp para renovar o seu plano.':'Escolha um plano e fale direto comigo no WhatsApp para renovar antes de vencer.'):'Escolha um plano e fale direto comigo no WhatsApp para reativar o seu acesso.'):'Toque no plano e fale direto comigo no WhatsApp. Eu libero o seu acesso.')+'</p>'
  +(ate?'<p class="pr">Promoção de lançamento até '+ate+'</p>':'')+(itens?'<div class="inc">'+itens+'</div>':'')+'</header>'
  +'<div class="gr">'+L.map(pl=>'<a class="pl'+(pl.destaque?' dst':'')+(pl.teste?' tst':'')+'" target="_blank" rel="noopener" href="'+h(zapPlano(pl,vence?(vencido?'venceu':'vence'):modo))+'">'
   +(pl.selo?'<em>'+h(pl.selo)+'</em>':'')+'<span class="nm">'+h(pl.nome)+'</span>'
   +'<div class="vl">'+(pl.de?'<s>'+prc(pl.de)+'</s>':'')+'<strong>'+prc(pl.preco)+'</strong></div>'
   +'<span class="pe">'+h(pl.per||'')+'</span>'+(pl.parc?'<span class="pc">'+h(pl.parc)+'</span>':'')+(pl.entrada?'<div class="rw t"><span>Entrada única</span><b>'+h(pl.entrada)+'</b></div>':'')+(pl.obs?'<p class="ob">'+String(pl.obs).split('|').map(t=>'<span>'+h(t.trim())+'</span>').join('')+'</p>':'')
   +'<span class="go">Escolher este plano</span></a>').join('')+'</div>'
  +'<p class="ft">'+(modo?'':h(B.entradaNota||'')+(B.entradaNota?'<br>':''))+'Atendimento direto pelo WhatsApp. Nenhum pagamento é feito aqui no site.</p></form>';
 d.showModal();try{document.activeElement.blur()}catch(e){}};
const renova=!!ses&&!ses.outraLoja&&!ses.loja.ativa,
bloqueio=!ses?'':ses.outraLoja?'Esta conta não é desta loja. Saia e entre com a conta certa.':!ses.loja.ativa?(testeFim()?'Seu teste grátis terminou. Escolha um plano para continuar.':'Seu plano está suspenso. Renove para voltar a usar o painel e o site de agendamento.'):(ses.tipo!='dono'&&!D.load().barbeiros.some(b=>b.id==ses.b))?'Seu acesso não está ligado a um barbeiro. Fale com o suporte.':'';
if(!ses||bloqueio)return login(bloqueio,renova);
const s=D.load(),main=$('#main'),c=s.cfg,E=s.empresa,dono=ses.tipo=='dono',me=ses.b;document.title=(E.nome?E.nome+' · ':'')+'Painel';
document.body.classList.remove('sem');
// Vencimento do plano (assinante): avisa 5 dias antes, no dia e se já passou (a suspensão é você quem faz, na Central DEV)
if(dono&&E.venc&&!E.teste){const dd=Math.round((new Date(E.venc+'T12:00')-new Date(D.iso(new Date())+'T12:00'))/864e5);
 if(dd<=5&&assinar('renovar')){const b=document.createElement('div');b.id='tst';b.className='vnc'+(dd<=0?' urg':'');$('.side .emp').after(b);
  const dt=new Date(E.venc+'T12:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}),
   tx=dd>1?'Seu plano vence em '+dd+' dias, dia '+dt+'.':dd==1?'Seu plano vence amanhã, dia '+dt+'.':dd==0?'Seu plano vence hoje.':'Seu plano venceu em '+dt+'. Renove para não perder o acesso.';
  b.innerHTML='<b><svg class="ic"><use href="#i-clock"/></svg>'+(dd<0?'Plano vencido':'Renovação do plano')+'</b><span>'+tx+'</span><button class="btn gold sm" type="button">Renovar plano</button>';
  b.querySelector('button').onclick=()=>abrePlanos(dd<0?'venceu':'vence')}}
// Teste grátis: avisa quanto tempo falta e leva para o WhatsApp de quem vende o plano
if(dono&&E.teste){const b=document.createElement('div');b.id='tst';$('.side .emp').after(b);const lk=assinar();
 const pinta=()=>{const ms=new Date(E.teste)-Date.now(),h=Math.floor(ms/36e5),dd=Math.floor(h/24),f=ms<=0?'':dd>=1?dd+(dd>1?' dias':' dia')+(h%24?' e '+h%24+'h':''):h>=1?h+'h '+Math.floor(ms%36e5/6e4)+'min':Math.max(1,Math.ceil(ms/6e4))+' min';
  b.innerHTML='<b><svg class="ic"><use href="#i-clock"/></svg>Teste grátis</b><span>'+(f?'Restam '+f+'.':'O teste terminou. Assine para continuar.')+'</span>'+(lk?'<button class="btn gold sm" type="button" data-pl>Escolher plano</button>':'')};
 b.addEventListener('click',e=>{if(e.target.closest('[data-pl]'))abrePlanos()});
 pinta();setInterval(pinta,30000)}
// Aviso curto para o dono, só quando ELE precisa agir (o erro técnico vai para a Central DEV, não para cá)
if(dono){D.zap('status').then(r=>{const st=r&&r.status;if(!st||!st.conectado||!st.erro)return;
 const tk=/token|oauth|expir|venc|190/i.test(st.erro),b=document.createElement('a');b.id='avs';b.href='#site';
 b.innerHTML='<b><svg class="ic"><use href="#i-bell"/></svg>WhatsApp automático</b><span>'+(tk?'Os lembretes pararam porque a conexão venceu. Toque aqui para reconectar.':'Os lembretes pararam de ser enviados. Toque aqui para conferir a conexão.')+'</span>';
 ($('#tst')||$('.side .emp')).after(b)}).catch(()=>{})}
const DL=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],ML=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
let dia=D.iso(new Date()),fb=dono?s.barbeiros[0].id:me,view='agenda';
// Atualização automática (novo agendamento etc.) espera o dedo sair da tela: redesenhar no meio do toque fazia o botão "sumir" e o toque se perdia.
let dedo=0;addEventListener('pointerdown',()=>{dedo=1},{capture:true,passive:true});['pointerup','pointercancel','touchend','touchcancel'].forEach(e=>addEventListener(e,()=>setTimeout(()=>{dedo=0},80),{capture:true,passive:true}));
const quieto=f=>{dedo?setTimeout(()=>quieto(f),150):f()};
const ABERTAS=new Set();let rb=null;const RUIM=/^(Informe|WhatsApp inv|Instagram inv|N[ãa]o consegui|Foto grande|Muitas)|recusado|cancelado|desfeito|exclu[ií]do/i,
toast=m=>{try{if(window.S&&!/\.\.\.$|^(Abra|No iPhone|Segure)/.test(m))RUIM.test(m)?S.erro():S.ok()}catch(e){}const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)};
const sv=id=>s.servicos.find(x=>x.id==id)||{nome:'Serviço removido',min:40,valor:0},svA=a=>s.servicos.find(x=>x.id==a.s)||{nome:a.sn||'Serviço removido',min:a.min||40,valor:a.valor||0};
const zapMsg=a=>{const b=s.barbeiros.find(x=>x.id==a.b)||{nome:''},d=new Date(a.data+'T12:00'),v={cliente:(a.nome||'').trim(),loja:E.nome,servico:svA(a).nome,barbeiro:b.nome,valor:brl(val(a)),
  data:DL[d.getDay()]+', '+d.getDate()+'/'+(d.getMonth()+1),hora:a.hora,status:a.status=='confirmado'?'confirmado':'aguardando confirmação',
  link:a.tk?location.origin+location.pathname.replace(/[^/]*$/,'')+'cancelar.html#'+a.tk:''};
 return D.zapFill((E.bmsg||'').trim()||D.zapModeloBarbeiro(),v)};
const brl=v=>'R$ '+Number(v).toFixed(2).replace('.',',');
const fd=i=>i.split('-').reverse().join('/');
const val=a=>a.valor!=null?+a.valor:(svA(a).valor||0);
// Conta como faturado: avulso, ou confirmado cujo atendimento já terminou
const feito=a=>{if(a.status!='confirmado')return false;if(a.avulso)return true;const n=new Date(),h=D.iso(n);return a.data<h||(a.data==h&&D.m(a.hora)+svA(a).min<=n.getHours()*60+n.getMinutes())};
const REP=()=>c.repasse!=null?+c.repasse:50,com=v=>Math.round(v*REP())/100;
const soma=(b,de,ate)=>s.ag.filter(a=>(b==null||a.b==b)&&feito(a)&&(!de||a.data>=de)&&(!ate||a.data<=ate)).reduce((t,a)=>({n:t.n+1,v:t.v+val(a)}),{n:0,v:0});
const pago=b=>s.repasses.filter(r=>r.b==b).reduce((t,r)=>t+r.valor,0);
const pre=()=>{const h=new Date(),i=D.iso(h),w=new Date(h);w.setDate(w.getDate()-6);return{hoje:[i,i],sete:[D.iso(w),i],mes:[D.iso(new Date(h.getFullYear(),h.getMonth(),1)),i]}};
let per={de:pre().hoje[0],ate:pre().hoje[1]},pgB=null;
$('#en').textContent=E.nome;document.title=E.nome;
// menu por tipo de acesso (o afiliado nunca recebe as telas do dono)
const NAV=dono?[['agenda','cal','Agenda'],['financeiro','cash','Financeiro'],['clientes','bell','Clientes','e lembretes'],['servicos','tag','Serviços','e valores'],['horarios','clock','Horários','de atendimento'],['enfeites','spark','Enfeites'],['site','home','Meu site']]:[['cortes','cut',Seg.nome=='barbearia'?'Meus cortes':'Meus atendimentos']];
const V={agenda,financeiro,clientes,servicos,horarios,enfeites,site,cortes},PERM=Object.fromEntries(NAV.map(n=>[n[0],V[n[0]]]));
$('#nav').innerHTML=NAV.map(([v,i,t,e])=>`<a href="#${v}" data-v="${v}" aria-label="${t}${e?' '+e:''}" title="${t}"><svg class="ic"><use href="#i-${i}"/></svg><span>${t}${e?`<em> ${e}</em>`:''}</span></a>`).join('');
$('#nav').hidden=NAV.length<2;$('#eu').textContent=ses.mail+' · '+(dono?'Dono':'Afiliado');$('#ldev').hidden=!dono;Tema.liga($('#tema'),()=>{try{S.tema()}catch(e){}});$('#sair').onclick=()=>{Promise.resolve(D.sair()).then(()=>location.reload())};
function go(){const h=location.hash.slice(1);view=PERM[h]?h:NAV[0][0];document.querySelectorAll('[data-v]').forEach(a=>a.classList.toggle('on',a.dataset.v==view));menu(0);const nv=NAV.find(x=>x[0]==view);if(nv){$('#mbn').textContent=nv[2];$('#mb .mbi use').setAttribute('href','#i-'+nv[1])}PERM[view]();scrollTo(0,0)}

// ---- Celular: menu recolhido (abre só quando toca em "Menu") ----
const menu=on=>{const b=document.body,a=on==null?!b.classList.contains('mo'):!!on;b.classList.toggle('mo',a);$('#mb').setAttribute('aria-expanded',a);$('#mbk').hidden=!a;$('#mbar .mbc use').setAttribute('href',a?'#i-down':'#i-up')};
$('#mbar').hidden=NAV.length<2;
$('#mb').onclick=()=>{try{S.painel()}catch(e){}menu()};$('#mbk').onclick=()=>menu(0);$('#nav').addEventListener('click',e=>{if(e.target.closest('a'))menu(0)});
addEventListener('keydown',e=>{if(e.key=='Escape')menu(0)});
// ---- Sons do painel (toque no menu, trocar dia/profissional, escolher serviço) + botão para ligar/desligar ----
{
 document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('button,a');if(!el)return;const g=el.dataset||{};
  try{if(el.closest('#nav'))S.painel();else if(g.n!=null)S.dia();else if(g.fb||g.rb)S.barbeiro();else if(g.reg||g.pr)S.servico();else if(g.pg)S.hora()}catch(x){}},true);
 document.addEventListener('change',e=>{const t=e.target;try{if(t.type=='checkbox'||t.tagName=='SELECT')S.dia()}catch(x){}},true)}
// ---- Aviso do sistema (celular/computador) quando chega agendamento e o painel está em segundo plano ----
let pushOk=false  // vira true quando este aparelho está registrado nos avisos do servidor
const NT='Notification' in window,avisoSis=(tit,txt,tag)=>{if(!NT||Notification.permission!='granted')return;const f=x=>String(x).padStart(2,'0'),n0=new Date(),am=new Date(n0.getFullYear(),n0.getMonth(),n0.getDate()+1),hj=f(n0.getDate())+'/'+f(n0.getMonth()+1),amh=f(am.getDate())+'/'+f(am.getMonth()+1),
  corpo0=String(txt).split('\n').length==1&&String(txt).split(' \u00b7 ').length>=3?String(txt).split(' \u00b7 ').slice(0,2).join(' \u00b7 ')+'\n'+String(txt).split(' \u00b7 ').slice(2).join(' \u00b7 '):String(txt),
  corpo=corpo0.replace(/(\d{2})\/(\d{2}) às (\d{1,2}:\d{2})/,(m,dd,mm,h)=>{const k=dd+'/'+mm;return(k==hj?'Hoje':k==amh?'Amanhã':k)+', '+h}),
  o={body:corpo,icon:'icon-192.png?v=3',badge:'icon-192.png?v=3',vibrate:[150,80,150],tag:tag||'agenda',renotify:!tag,timestamp:Date.now()};
 try{navigator.serviceWorker&&navigator.serviceWorker.ready?navigator.serviceWorker.ready.then(r=>r.showNotification(tit,o)).catch(()=>{try{new Notification(tit,o)}catch(x){}}):new Notification(tit,o)}catch(e){}};
// ---- Avisos push: chegam mesmo com o painel fechado. A assinatura deste aparelho vai para o banco; o servidor envia quando entra agendamento. ----
const b64u=k=>{const q=atob((k+'='.repeat((4-k.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(q,c=>c.charCodeAt(0))},
 PUSH=NT&&'serviceWorker' in navigator&&'PushManager' in window&&!!(window.SB&&SB.vapid),
 pushLiga=async()=>{if(!PUSH||Notification.permission!='granted')return false;
  try{const r=await navigator.serviceWorker.ready;let s=await r.pushManager.getSubscription();
   if(s){const at=s.options&&s.options.applicationServerKey;if(at&&at.byteLength&&String(new Uint8Array(at))!=String(b64u(SB.vapid))){await s.unsubscribe();s=null}}  // chave mudou: refaz
   if(!s)s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(SB.vapid)});
   await D.pushSalva(s);pushOk=true;return true}catch(e){console.warn('Avisos push:',e&&e.message||e);return false}};
{const n=$('#ntf');
 if(NT&&Notification.permission=='default'){n.hidden=false;n.onclick=()=>{Notification.requestPermission().then(async p=>{n.hidden=p!='default';
  if(p=='granted'){const ok=await pushLiga();toast(ok?'Avisos ligados. Você será avisado mesmo com o painel fechado.':'Avisos ligados, mas só com o painel aberto.');avisoSis('Avisos ligados','Você será avisado a cada novo agendamento.')}
  else toast('Avisos bloqueados. Libere nas configurações do navegador.');if(view=='site')site()})}}
 else if(NT&&Notification.permission=='granted')pushLiga()}
addEventListener('hashchange',go);
if(location.hash=='#renovar'){history.replaceState(null,'',location.pathname+location.search);if(dono)setTimeout(()=>abrePlanos('vence'),400)}

function agenda(){if(rb==null||!s.barbeiros.some(b=>b.id==rb))rb=fb;const d=new Date(dia+'T12:00'),hoje=D.iso(new Date()),n=new Date(),am=n.getHours()*60+n.getMinutes();
 const mine=s.ag.filter(a=>a.b==fb&&a.data==dia&&(a.status=='pendente'||a.status=='confirmado')).sort((a,b)=>a.hora<b.hora?-1:1),
 prox=mine.find(a=>dia>hoje||(dia==hoje&&D.m(a.hora)>=am)),fat=mine.filter(feito).reduce((t,a)=>t+val(a),0);
 const row=a=>`<div class="ag"><time>${a.hora}</time><div><b>${esc(a.nome)}</b><small>${esc(svA(a).nome)} · ${brl(val(a))}</small></div><span class="tag ${a.avulso?'avulso':a.status}">${a.avulso?'Avulso':a.status=='confirmado'?'Confirmado':'Pendente'}</span><div class="acts">${a.tel?`<a class="btn sm wa" target="_blank" rel="noopener" href="https://wa.me/${D.wa(a.tel)}?text=${encodeURIComponent(zapMsg(a))}"><svg class="ic"><use href="#i-wa"/></svg>Mandar mensagem</a>`:''}${a.status=='pendente'?`<button class="btn sm" data-ac="confirmado" data-id="${a.id}">Confirmar</button><button class="btn sm" data-ac="recusado" data-id="${a.id}">Recusar</button>`:`<button class="btn sm" data-ac="cancelado" data-id="${a.id}">Cancelar</button>`}</div></div>`;
 main.innerHTML=`<div class="hd"><div><h1>${dia==hoje?'Agenda de hoje':'Agenda'}</h1><p class="mut">${DL[d.getDay()]}, ${d.getDate()} de ${ML[d.getMonth()]}</p></div><div class="ctl"><button class="btn sm" data-n="-1" aria-label="Dia anterior">‹</button><button class="btn sm" data-n="0">Hoje</button><button class="btn sm" data-n="1" aria-label="Próximo dia">›</button><input class="dp" type="date" id="pd" value="${dia}" aria-label="Escolher o dia"></div></div>
  <div class="tabs">${s.barbeiros.map(b=>`<button class="chip ${b.id==fb?'on':''}" data-fb="${b.id}">${D.av(b,'pf')}${esc(b.nome)}</button>`).join('')}</div>
 <div class="stats"><div class="card"><span>Agendados</span><b>${mine.length}</b></div><div class="card"><span>Próximo</span><b>${prox?prox.hora:'—'}</b></div><div class="card"><span>Faturado</span><b>${brl(fat)}</b></div></div>
 <div class="card"><h2>Agendamentos</h2>${mine.map(row).join('')||'<p class="vz">Nada agendado para este dia.</p>'}</div>
 <div class="card form"><h2>Registrar serviço</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Para atendimento fora do agendamento: escolha quem fez e toque no serviço.</span></p><div class="rbq"><small>Quem fez o serviço?</small><div class="tabs">${s.barbeiros.map(b=>`<button class="chip ${b.id==rb?'on':''}" data-rb="${b.id}">${D.av(b,'pf')}${esc(b.nome)}</button>`).join('')}</div></div><div class="svg">${s.servicos.filter(x=>x.ativo).map(x=>`<button class="svb" data-reg="${x.id}"><b>${esc(x.nome)}</b><span>${brl(x.valor)}</span></button>`).join('')||'<p class="vz">Nenhum serviço ativo. Cadastre em <b>Serviços e valores</b>.</p>'}</div></div>
 ${bloqueioCard()}`}

function financeiro(){setTimeout(mpAtualiza,0);const P=pre(),at=k=>P[k][0]==per.de&&P[k][1]==per.ate,hoje=D.iso(new Date());
 const rows=s.barbeiros.map(b=>({b,...soma(b.id,per.de,per.ate)})),tot=rows.reduce((t,r)=>({n:t.n+r.n,v:t.v+r.v}),{n:0,v:0});
 const pg=[...s.repasses].sort((a,b)=>a.data<b.data?1:a.data>b.data?-1:b.id-a.id).slice(0,10),nb=id=>(s.barbeiros.find(x=>x.id==id)||{nome:'Barbeiro removido'}).nome;
 main.innerHTML=`<div class="hd"><div><h1>Financeiro</h1></div></div>
 <div class="card" id="mpCard" style="display:grid;gap:10px"><h3 style="margin:0">Mercado Pago</h3><p class="mut sm" id="mpTxt" style="margin:0">Verificando a conta…</p></div><div class="card form"><div class="tabs" style="margin:0">${[['hoje','Hoje'],['sete','Últimos 7 dias'],['mes','Este mês']].map(([k,l])=>`<button class="chip ${at(k)?'on':''}" data-pr="${k}">${l}</button>`).join('')}</div>
 <div class="f2"><label>De<input type="date" id="fde" value="${per.de}" max="${hoje}"></label><label>Até<input type="date" id="fate" value="${per.ate}" max="${hoje}"></label></div></div>
 <div class="stats"><div class="card"><span>Faturamento</span><b>${brl(tot.v)}</b></div><div class="card"><span>Atendimentos</span><b>${tot.n}</b></div><div class="card"><span>Ticket médio</span><b>${tot.n?brl(tot.v/tot.n):'—'}</b></div></div>
 ${cmp()}<div class="card" style="margin-bottom:16px"><h2>Por ${Seg.atual.pro}</h2>${rows.map(r=>`<div class="rp"><div class="rpn">${D.av(r.b,'pf')}<div><b>${esc(r.b.nome)}</b><small>${r.n} atendimento${r.n==1?'':'s'}</small></div></div><div class="sd"><span>Faturou</span><b>${brl(r.v)}</b></div>${r.b.dono?'<div class="sd"><span>Dono</span><b>—</b></div>':`<div class="sd"><span>${REP()}%</span><b>${brl(com(r.v))}</b></div>`}</div>`).join('')}</div>
 <div class="card" style="margin-bottom:16px"><h2>Repasse de ${REP()}%</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>O que cada afiliado ainda tem a receber, já descontado o que foi pago.</span></p>${s.barbeiros.filter(b=>!b.dono).map(b=>{const g=soma(b.id),dev=com(g.v),pj=pago(b.id),sd=Math.round((dev-pj)*100)/100;return`<div class="rp"><div><b>${esc(b.nome)}</b><small>Devido ${brl(dev)} · Já pago ${brl(pj)}</small></div><div class="sd"><span>${sd<0?'Pago a mais':'A pagar'}</span><b>${brl(Math.abs(sd))}</b></div><button class="btn sm gold" data-pg="${b.id}">Registrar pagamento</button></div>`}).join('')||'<p class="vz">Nenhum afiliado cadastrado ainda.</p>'}</div>
 <div class="card"><h2>Pagamentos registrados</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Mostra os 10 mais recentes. Use <b>Desfazer</b> se registrou algo errado.</span></p>${pg.map(r=>`<div class="pgr"><span>${fd(r.data)}</span><span>${esc(nb(r.b))}</span><b>${brl(r.valor)}</b><button class="btn sm" data-undo="${r.id}">Desfazer</button></div>`).join('')||'<p class="vz">Nenhum pagamento registrado ainda.</p>'}</div>`}

function servicos(){main.innerHTML=`<div class="hd"><div><h1>Serviços e valores</h1></div></div>
 <div class="card form"><h2>Adicionar serviço</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Informe o nome, quanto tempo leva e o valor.</span></p>
 <label class="dl">Nome do serviço<input id="nn" autocomplete="off" maxlength="40" placeholder="Como o cliente vai ver"></label>
 <div class="f2"><label class="dl">Tempo do serviço (minutos)<input id="nm" type="number" inputmode="numeric" min="5" step="5" value="40"></label><label class="dl">Valor (R$)<input id="nv" type="number" inputmode="decimal" min="0" step="0.01"></label></div>
 
 <button class="btn gold" id="na">+ Adicionar serviço</button></div>
 <div class="card svl"><h2>Meus serviços</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Use as setas para definir a ordem no site. Tudo é salvo na hora. <b>Ativo</b> desligado esconde o serviço sem apagar.</span></p>${s.servicos.map((x,i)=>`<div class="sv" data-id="${x.id}"><div class="sho"><span class="sn" title="Posição na lista">${i+1}</span><div class="sar"><button type="button" class="mvb" data-mv="${x.id}" data-dir="-1" aria-label="Subir ${esc(x.nome)}" ${i==0?'disabled':''}><svg class="ic"><use href="#i-up"/></svg></button><button type="button" class="mvb" data-mv="${x.id}" data-dir="1" aria-label="Descer ${esc(x.nome)}" ${i==s.servicos.length-1?'disabled':''}><svg class="ic"><use href="#i-down"/></svg></button></div></div><label class="sl nm">Serviço<input data-f="nome" value="${esc(x.nome)}" maxlength="40"></label><label class="sl">Min<input data-f="min" type="number" inputmode="numeric" min="5" step="5" value="${x.min}"></label><label class="sl">R$<input data-f="valor" type="number" inputmode="decimal" min="0" step="0.01" value="${x.valor}"></label><label class="sw sl"><span>Ativo</span><input type="checkbox" data-f="ativo" ${x.ativo?'checked':''}><i></i></label><button type="button" class="btn sm sdel" data-delsv="${x.id}" aria-label="Excluir serviço ${esc(x.nome)}">Excluir</button></div>`).join('')||'<p class="vz">Nenhum serviço ainda. Adicione o primeiro acima.</p>'}</div>`}

// Horário digitável (Brasília): "9" -> 09:00, "0900" -> 09:00, "1220" -> 12:20. null = inválido, '' = vazio
const pt=q=>{const d=String(q).replace(/\D/g,'');if(!d)return'';let h,m;
 if(d.length<=2){h=+d;m=0}else if(d.length==3){const um=+d[0]>2;h=um?+d[0]:+d.slice(0,2);m=um?+d.slice(1):+d.slice(2)*10}else{h=+d.slice(0,2);m=+d.slice(2,4)}
 return h<24&&m<60?D.hm(h*60+m):null};
const mk=q=>{const d=String(q).replace(/\D/g,'').slice(0,4);if(d.length<3)return d;const um=d.length==3&&+d[0]>2;return um?d[0]+':'+d.slice(1):d.slice(0,2)+':'+d.slice(2)};
function horarios(){const sp=c.pausaIni=='00:00'&&c.pausaFim=='00:00',ti=(id,v,ph)=>`<input class="th" id="${id}" type="text" inputmode="numeric" maxlength="5" autocomplete="off" value="${v}">`;
 main.innerHTML=`<div class="hd"><div><h1>Horários de atendimento</h1></div></div><div class="card form"><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Marque os dias que a loja abre e digite o horário só com números (0900 vira 09:00). Sem pausa? Deixe o almoço em branco.</span></p><div class="dsem">${DL.map((n,i)=>`<label class="chip ${c.dias[i]?'on':''}"><input type="checkbox" data-d="${i}" ${c.dias[i]?'checked':''} hidden>${n.slice(0,3)}</label>`).join('')}</div>
 <h3 class="hsec">Horário padrão (vale para todos os dias marcados)</h3><div class="f2"><label>Abre às${ti('hab',c.abre,'')}</label><label>Fecha às${ti('hfe',c.fecha,'')}</label><label>Sai para o almoço às${ti('hpi',sp?'':c.pausaIni,'')}</label><label>Volta do almoço às${ti('hpf',sp?'':c.pausaFim,'')}</label></div>
 <h3 class="hsec">Algum dia com horário diferente?</h3><p class="mut sm">Marque só os dias com horário diferente do padrão.</p><div class="dsem hdif">${DL.map((n,d)=>`<label class="chip ${c.dias[d]&&c.horas&&c.horas[d]?'on':''}" data-xl="${d}" ${c.dias[d]?'':'hidden'}><input type="checkbox" data-x="${d}" ${c.dias[d]&&c.horas&&c.horas[d]?'checked':''} hidden>${n.slice(0,3)}</label>`).join('')}</div>
 ${DL.map((n,d)=>{const h=D.hDia(c,d);return`<div class="hfs" data-hd="${d}" ${c.dias[d]&&c.horas&&c.horas[d]?'':'hidden'}><h3 class="hsec">${n}</h3><div class="f2"><label>Abre às${ti('hab'+d,h.abre,'')}</label><label>Fecha às${ti('hfe'+d,h.fecha,'')}</label></div></div>`}).join('')}
 <div class="nota"><span class="nic"><svg class="ic"><use href="#i-clock"/></svg></span><div><b>Resumo do atendimento</b><span id="hres"></span></div></div><button class="btn gold" id="hsv">Salvar horários</button></div>`}
function salvaHor(){const v=i=>pt($('#'+i).value),ps=c.passo||40;if(['hab','hfe','hpi','hpf'].some(i=>v(i)===null))return toast('Horário inválido. Digite assim: 0900 ou 12:00');const ab=v('hab'),fe=v('hfe'),pi=v('hpi'),pf=v('hpf');
 if(!ab||!fe||D.m(ab)>=D.m(fe))return toast('"Abre" precisa ser antes de "Fecha"');if(!pi!=!pf)return toast('Preencha os dois horários do almoço ou deixe os dois vazios');if(pi&&pf&&(D.m(pi)>=D.m(pf)||D.m(pi)<D.m(ab)||D.m(pf)>D.m(fe)))return toast('Revise o horário do almoço: precisa estar entre abrir e fechar');
 const ck=d=>{const i=main.querySelector('[data-d="'+d+'"]');return i&&i.checked},xk=d=>{const i=main.querySelector('[data-x="'+d+'"]');return i&&i.checked},hs={};for(const d of [0,1,2,3,4,5,6]){if(!ck(d)||!xk(d))continue;const a=v('hab'+d),f=v('hfe'+d);if(a===null||f===null)return toast(DL[d]+': horário inválido. Digite assim: 0900 ou 12:00');if(!a||!f||D.m(a)>=D.m(f))return toast(DL[d]+': "Abre" precisa ser antes de "Fecha"');hs[d]={abre:a,fecha:f}}
 main.querySelectorAll('[data-d]').forEach(i=>c.dias[i.dataset.d]=+i.checked);c.horas=hs;Object.assign(c,{abre:ab,fecha:fe,pausaIni:pi||'00:00',pausaFim:pf||'00:00',passo:ps});D.save(s);toast('Horários salvos')}

// Card "Este celular" (mesmo visual da Central DEV): botões com ícone, cada um some quando a etapa é feita; o card inteiro some quando tudo estiver pronto.
const jaApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone,
 celCard=()=>{const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),ic=n=>`<svg class="ic"><use href="#i-${n}"/></svg>`,
  fInst=!jaApp(),fNot=false;
  if(!fInst&&!fNot)return '';
  const dica=fInst?(ios?'No iPhone, abra no Safari, toque em Compartilhar e em "Adicionar à Tela de Início".':'Deixe o painel na tela inicial, como um aplicativo.'):'Ative os avisos para saber na hora quando chegar um agendamento.';
  return `<div class="cpan" style="margin:0 0 14px"><h3>Este celular</h3><div class="cdeste">${fInst?`<button class="cbt sm" type="button" data-inst="1"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>Instalar app</button>`:''}${fNot?`<button class="cbt sm" type="button" data-notif="1">${ic('bell')}Ativar notificações</button>`:''}</div><p class="mut sm">${dica}</p></div>`};
addEventListener('appinstalled',()=>{if(view=='site')site()});
function enfeites(){if(window.epocaView)window.epocaView(main)}
function site(){
 main.innerHTML=`<div class="hd"><div><h1>Meu site</h1></div></div>
 <div class="card form"><h2>Dados do site</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Essas informações aparecem no seu site para os clientes.</span></p><div class="f2">${[['nome','Nome da loja','Aparece no topo do site',''],['whatsapp','WhatsApp (DDD + número)','(84) 99999-9999','tel'],['instagram','Instagram (só o @)','@seuperfil',''],['endereco','Endereço (gera o mapa)','Rua, número, bairro e cidade','wide']].map(([k,l,ph,x])=>`<label class="${x=='wide'?'wide':''}">${l}<input data-e="${k}" placeholder="${ph}" ${x=='tel'?'inputmode="tel"':''} ${k=='instagram'?'autocapitalize="none" autocorrect="off" spellcheck="false"':''} value="${esc(k=='instagram'?(D.ig(E.instagram)?'@'+D.ig(E.instagram):''):k=='whatsapp'?D.maskTel(E.whatsapp):E[k]||'')}"></label>`).join('')}</div>
 <button class="btn gold" id="esv">Salvar dados</button></div>
 ${zapCard()}
 ${celCard()}
 <div class="card form"><h2>Fotos da equipe</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>A foto aparece para o cliente na hora de escolher o profissional e na agenda. Sem foto, aparecem as iniciais.</span></p>${fotoAjuda}${s.barbeiros.map(fotoLinha).join('')}<input type="file" id="fin" accept="image/*" hidden></div>
 <div class="card form cz"><h2>Cartaz com QR Code</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Imprima ou poste. Quem aponta a câmera abre seu site. Salve os dados acima antes.</span></p><div class="czw"><div class="czp" id="czp">${Cartaz.svg(E,czLogo||'')}</div><div class="cza"><button class="btn gold" data-cz="png" type="button">Baixar imagem</button><button class="btn" data-cz="print" type="button">Imprimir / salvar PDF</button><small class="mut">O QR abre: ${esc(Cartaz.url())}</small></div></div></div>
 <div class="card form cz"><h2>Arte para Stories</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Imagem pronta para postar no Instagram e no WhatsApp, com os horários livres e o QR Code do seu site. Gere de novo quando a agenda mudar.</span></p><div class="stdia"><button type="button" class="chip on" data-stdia="0">Hoje</button><button type="button" class="chip" data-stdia="1">Amanhã</button></div><div class="czw czs"><div class="czp" id="stp">${Cartaz.storySvg(E,czLogo||'',storyInfo(stOff))}</div><div class="cza"><button class="btn gold" data-cz="story" type="button">Baixar para Stories</button><small class="mut">Os horários mostrados são os livres neste momento.</small></div></div></div>`;
 if(ZS===null)zapCarrega();if(!czLogo&&E.logo)Cartaz.logoData(E.logo).then(l=>{czLogo=l||'';const p=$('#czp'),q=$('#stp');if(l&&view=='site'&&p)p.innerHTML=Cartaz.svg(E,l);if(l&&view=='site'&&q)q.innerHTML=Cartaz.storySvg(E,l,storyInfo(stOff))})}
let czLogo='',stOff=0
// Arte para Stories: horários livres do dia (mesma regra do site: dia aberto, dentro do expediente e sem conflito). off: 0 = hoje, 1 = amanhã
const storyInfo=off=>{const s=D.load(),c=s.cfg,n=new Date(),dt=new Date(n.getFullYear(),n.getMonth(),n.getDate()+off,12),iso=D.iso(dt),dow=dt.getDay(),h=D.hDia(c,dow),
  dia=off==0?'Hoje':'Amanhã',data=DL[dow]+', '+dt.getDate()+' de '+ML[dt.getMonth()],
  durs=(s.servicos||[]).map(x=>+x.min).filter(x=>x>0),dur=durs.length?Math.min(...durs):40;
 if(!c.dias[dow])return{dia,data,slots:[],vazio:off==0?'Fechado hoje':'Fechado amanhã'};
 const ini=D.m(h.abre),fim=D.m(h.fecha),agora=off==0?n.getHours()*60+n.getMinutes()+20:-1,pausa=h.pausaIni!=h.pausaFim,bs=s.barbeiros||[],hs=[];
 for(let t=ini;t+dur<=fim;t+=30){if(t<=agora)continue;if(bs.some(b=>D.livre(s,b.id,iso,t,dur)=='ok'))hs.push(D.hm(t))}
 const sl=hs.length>12?Array.from({length:12},(_,i)=>hs[Math.round(i*(hs.length-1)/11)]):hs;
 return{dia,data,slots:sl,vazio:'Agenda cheia '+(off==0?'hoje':'amanhã')}};
// ---- Lembretes automáticos por WhatsApp (API da Meta): a loja conecta a própria conta; sem ela, o botão manual da agenda continua ----
const ZF={tpl:'lembrete_agendamento',lang:'pt_BR',horas:'3'};let ZS=null,ZW=0;
const ZTXT='Olá, {{1}}! Passando para lembrar do seu horário na {{2}}: {{3}}. Você confirma?';
const zModelo={APPROVED:'aprovado',PENDING:'aguardando aprovação da Meta',REJECTED:'recusado pela Meta',PAUSED:'pausado',DISABLED:'desativado',NAO_ENCONTRADO:'não encontrado (confira o nome e o idioma)'};
const zapCard=()=>{const st=ZS,ok=!!(st&&st.conectado),v=k=>esc(ZF[k]||''),f=(k,l,x='',ph='')=>`<label>${l}<input data-zf="${k}" value="${v(k)}" placeholder="${ph}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" ${x}></label>`;
 let tx='Verificando...';if(ZS===false)tx='Não consegui verificar agora.';else if(st)tx=!ok?'Não conectado. Os lembretes automáticos estão desligados.':'Conectado: '+esc((st.nome||'')+(st.telefone?' · '+st.telefone:''))+' · '+(st.ativo?'Lembretes LIGADOS':'Lembretes desligados')+(st.modelo&&st.modelo!='APPROVED'?' · Modelo '+(zModelo[st.modelo]||st.modelo):'')+(st.erro?' · Último erro: '+esc(st.erro):'');
 return`<div class="card form" id="wcard"><h2>Lembretes automáticos por WhatsApp</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Conecte a <b>API do WhatsApp Business</b> (Meta) da sua loja para o sistema lembrar o cliente do horário sozinho, com botões <b>Confirmar</b> e <b>Cancelar</b>. A Meta cobra as mensagens direto da sua conta. Sem a API, o botão <b>Mandar mensagem</b> da agenda continua funcionando.</span></p>
 <div class="nota"><span class="nic"><svg class="ic"><use href="#i-wa"/></svg></span><div><b>Situação</b><span id="wtx">${tx}</span></div></div>
 <div class="f2">${f('phone','ID do número de telefone','inputmode="numeric"','Ex.: 123456789012345')}${f('waba','ID da conta do WhatsApp Business','inputmode="numeric"','Ex.: 109876543210987')}
 <label class="wide">Token de acesso (permanente)<input data-zf="token" type="password" value="${v('token')}" placeholder="${ok?'Já salvo. Cole outro só para trocar.':'Cole aqui o token'}" autocomplete="new-password" autocapitalize="none" autocorrect="off" spellcheck="false"></label>
 ${f('tpl','Nome do modelo aprovado','','lembrete_agendamento')}${f('lang','Idioma do modelo','','pt_BR')}
 <label>Avisar quantas horas antes<select data-zf="horas">${[1,2,3,4,6,12,24].map(h=>`<option value="${h}" ${String(h)==String(ZF.horas)?'selected':''}>${h} ${h>1?'horas':'hora'} antes</option>`).join('')}</select></label></div>
 <div id="wmsg" class="msg w" hidden></div>
 <div class="ctl"><button class="btn gold" type="button" data-wa="salvar">Conectar e testar</button>${ok?`<button class="btn" type="button" data-wa="${st.ativo?'desligar':'ligar'}">${st.ativo?'Desligar lembretes':'Ligar lembretes'}</button><button class="btn dng" type="button" data-wa="remover">Remover conexão</button>`:''}</div>
 ${ok?`<div class="f2"><label class="wide">Receber uma mensagem de teste neste WhatsApp<input data-zf="teste" type="tel" inputmode="tel" value="${v('teste')}" placeholder="(84) 99999-9999"></label></div><div class="ctl"><button class="btn" type="button" data-wa="teste">Enviar mensagem de teste</button></div>`:''}
 <p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Crie na Meta um modelo da categoria <b>Utilidade</b>, idioma <b>Português (BR)</b>, com 3 variáveis e dois botões de resposta rápida (Confirmar e Cancelar). Texto sugerido:</span></p>
 <div class="nota"><div><span style="display:block;font-weight:600;line-height:1.4">${esc(ZTXT)}</span><small class="mut">{{1}} nome do cliente · {{2}} nome da loja · {{3}} dia, hora e serviço</small></div></div>
 <div class="ctl"><button class="btn sm" type="button" data-wa="copia">Copiar texto do modelo</button></div></div>`};
function zapPinta(){const c=$('#wcard');if(!c||view!='site')return;const a=document.activeElement;if(a&&c.contains(a)&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))return;c.outerHTML=zapCard()}
function zapCarrega(){if(ZW)return;ZW=1;D.zap('status').then(r=>{ZS=r.status;const st=ZS;if(st.conectado){ZF.phone=ZF.phone||st.phone_id;ZF.waba=ZF.waba||st.waba_id;ZF.tpl=st.template||ZF.tpl;ZF.lang=st.lang||ZF.lang;ZF.horas=String(st.horas||ZF.horas)}}).catch(x=>{ZS=false}).finally(()=>{ZW=0;zapPinta()})}
function zapAcao(b,a){const msg=$('#wmsg'),er=t=>{if(msg){msg.textContent=t;msg.hidden=false}try{S.erro()}catch(e){}},limpa=()=>{if(msg)msg.hidden=true};limpa();
 if(a=='copia'){const ok=()=>toast('Texto copiado. Cole no modelo da Meta.');navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(ZTXT).then(ok,()=>toast('Segure sobre o texto e toque em Copiar.')):toast('Segure sobre o texto e toque em Copiar.');return}
 const run=(p,m,fim)=>{b.disabled=true;return p.then(r=>{b.disabled=false;if(r&&r.status)ZS=r.status;if(fim)fim(r);if(m)toast(typeof m=='function'?m(r):m);zapPinta()}).catch(x=>{b.disabled=false;er(x.message||'Não consegui agora. Tente de novo.')})};
 if(a=='salvar'){const ph=(ZF.phone||'').replace(/\D/g,''),wb=(ZF.waba||'').replace(/\D/g,'');
  if(ph.length<8)return er('Informe o ID do número de telefone.');if(wb.length<8)return er('Informe o ID da conta do WhatsApp Business.');if(!(ZF.token||'').trim()&&!(ZS&&ZS.conectado))return er('Cole o token de acesso.');
  return run(D.zap('conectar',{phone_id:ph,waba_id:wb,token:(ZF.token||'').trim(),template:(ZF.tpl||'').trim()||'lembrete_agendamento',lang:(ZF.lang||'').trim()||'pt_BR',horas:+ZF.horas||3}),r=>r.status.ativo?'WhatsApp conectado. Lembretes ligados':'WhatsApp conectado. Falta o modelo ser aprovado',()=>{ZF.token=''})}
 if(a=='teste'){const t=(ZF.teste||'').replace(/\D/g,'');if(t.length<10)return er('Informe seu WhatsApp com DDD para receber o teste.');return run(D.zap('testar',{telefone:t}),'Mensagem de teste enviada')}
 if(a=='ligar')return run(D.zap('ligar'),'Lembretes ligados');
 if(a=='desligar')return run(D.zap('desligar'),'Lembretes desligados');
 if(a=='remover'){if(!confirm('Remover a conexão com o WhatsApp? Os lembretes automáticos serão desligados.'))return;return run(D.zap('remover'),'Conexão removida',()=>{ZF.token='';ZF.phone='';ZF.waba=''})}}
main.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.zf;if(k)ZF[k]=e.target.value});
main.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.zf;if(k)ZF[k]=e.target.value});

// ---- Comparativo do mês e serviços que mais vendem (Financeiro) ----
function cmp(){const h=new Date(),y=h.getFullYear(),mo=h.getMonth(),dd=h.getDate(),a=soma(null,D.iso(new Date(y,mo,1)),D.iso(h)),p=soma(null,D.iso(new Date(y,mo-1,1)),D.iso(new Date(y,mo-1,Math.min(dd,new Date(y,mo,0).getDate())))),
 dl=(x,z)=>z?(x>=z?'+':'')+Math.round((x-z)/z*100)+'%':'—',mp={};
 s.ag.filter(x=>feito(x)&&x.data>=per.de&&x.data<=per.ate).forEach(x=>{const n=svA(x).nome,o=mp[n]||(mp[n]={n:0,v:0});o.n++;o.v+=val(x)});
 const top=Object.entries(mp).sort((x,z)=>z[1].v-x[1].v).slice(0,5);
 return`<div class="card" style="margin-bottom:16px"><h2>Este mês e o mês passado</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Compara os dias 1 a ${dd} deste mês com o mesmo período do mês passado.</span></p>
 <div class="rp"><div><b>Faturamento</b></div><div class="sd"><span>Mês passado</span><b>${brl(p.v)}</b></div><div class="sd"><span>Este mês (${dl(a.v,p.v)})</span><b>${brl(a.v)}</b></div></div>
 <div class="rp"><div><b>Atendimentos</b></div><div class="sd"><span>Mês passado</span><b>${p.n}</b></div><div class="sd"><span>Este mês (${dl(a.n,p.n)})</span><b>${a.n}</b></div></div>
 <h3 class="hsec">Serviços que mais vendem no período escolhido</h3>${top.map(([n,o],i)=>`<div class="rp"><div><b>${i+1}. ${esc(n)}</b><small>${o.n} vez${o.n==1?'':'es'}</small></div><div class="sd"><span>Total</span><b>${brl(o.v)}</b></div></div>`).join('')||'<p class="vz">Nenhum atendimento neste período.</p>'}</div>`}
// ---- Bloquear horário de um profissional (card na Agenda) ----
function bloqueioCard(){const b=s.barbeiros.find(x=>x.id==fb);if(!b)return'';const l=(s.blocos||[]).filter(x=>x.b==fb&&x.data==dia).sort((x,y)=>x.ini<y.ini?-1:1);
 return`<div class="card form"><h2>Bloquear horário de ${esc(b.nome)}</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Folga ou saída mais cedo em ${fd(dia)}: o cliente não consegue marcar nesse período.</span></p>
 <div class="f2"><label>Das<input type="time" id="bi" value="09:00"></label><label>Até<input type="time" id="bf" value="12:00"></label></div>
 <label class="sw sl" style="margin:8px 0"><span>Dia inteiro (ignora os horários)</span><input type="checkbox" id="bd"><i></i></label>
 <label class="dl">Motivo (só você vê)<input id="bm" maxlength="40" autocomplete="off" placeholder="Ex.: consulta médica"></label><button class="btn gold" id="bk" type="button">Bloquear</button>
 ${l.map(x=>`<div class="eqf"><div class="eqn"><b>${x.ini=='00:00'&&x.fim=='23:59'?'Dia inteiro':x.ini+' às '+x.fim}</b><small>${esc(x.mot||'Sem motivo')}</small></div><button type="button" class="btn sm" data-unbl="${x.id}">Remover</button></div>`).join('')}</div>`}
// ---- Clientes: lembrete de amanhã e clientes que sumiram ----
function clientes(){const hoje=D.iso(new Date()),am=new Date();am.setDate(am.getDate()+1);const amI=D.iso(am),lk=location.origin+location.pathname.replace(/[^/]*$/,''),ok=x=>x.status=='confirmado'||x.status=='pendente',
 nb=id=>(s.barbeiros.find(x=>x.id==id)||{nome:''}).nome,wl=(t,m)=>'https://wa.me/'+D.wa(t)+'?text='+encodeURIComponent(m),
 amh=s.ag.filter(a=>a.data==amI&&ok(a)&&a.tel&&!a.avulso).sort((x,y)=>x.hora<y.hora?-1:1),fut=new Set(s.ag.filter(a=>a.data>hoje&&ok(a)&&a.tel).map(a=>D.wa(a.tel))),mp={};
 s.ag.filter(a=>a.status=='confirmado'&&!a.avulso&&a.tel&&a.data<=hoje).forEach(a=>{const k=D.wa(a.tel),o=mp[k]||(mp[k]={nome:'',tel:a.tel,n:0,ult:''});o.n++;if(a.data>o.ult){o.ult=a.data;o.nome=a.nome||o.nome}});
 const lim=new Date();lim.setDate(lim.getDate()-30);const li=D.iso(lim),sum=Object.keys(mp).filter(k=>mp[k].ult<li&&!fut.has(k)).map(k=>mp[k]).sort((x,y)=>y.n-x.n||(x.ult<y.ult?1:-1)).slice(0,50);
 main.innerHTML=`<div class="hd"><div><h1>Clientes</h1><p class="mut">Lembretes e retorno, tudo por WhatsApp</p></div></div>
 <div class="card"><h2>Lembrar clientes de amanhã (${amh.length})</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Quem lembra do horário falta menos. Toque em cada um para abrir o WhatsApp com a mensagem pronta.</span></p>${amh.map(a=>`<div class="eqf"><div class="eqn"><b>${a.hora} · ${esc(a.nome||'Cliente')}</b><small>${esc(svA(a).nome)} · ${esc(nb(a.b))}</small></div><a class="btn sm wa" target="_blank" rel="noopener" href="${wl(a.tel,zapMsg(a))}"><svg class="ic"><use href="#i-wa"/></svg>Lembrar</a></div>`).join('')||'<p class="vz">Ninguém agendado para amanhã.</p>'}</div>
 <div class="card"><h2>Clientes que sumiram (${sum.length})</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Quem veio antes e não volta há mais de 30 dias, nem tem horário marcado. Os que mais vieram aparecem primeiro.</span></p>${sum.map(o=>`<div class="eqf"><div class="eqn"><b>${esc(o.nome||'Cliente')}</b><small>Última visita ${fd(o.ult)} · ${o.n} atendimento${o.n==1?'':'s'}</small></div><a class="btn sm wa" target="_blank" rel="noopener" href="${wl(o.tel,'Oi, '+((o.nome||'').trim().split(/\s+/)[0]||'tudo bem')+'! Faz tempo que não te vejo por aqui na '+E.nome+'. Quer marcar um horário? '+lk)}"><svg class="ic"><use href="#i-wa"/></svg>Chamar</a></div>`).join('')||'<p class="vz">Ninguém sumido por enquanto.</p>'}</div>`}
// Linha de foto de um profissional (dono vê todos; afiliado vê só a própria, na tela "Meus cortes")
const fotoLinha=b=>`<div class="eqf" data-pid="${b.id}"><span class="fav">${D.av(b,'pf gd')}<span class="fcam" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></span></span><div class="eqn"><b>${esc(b.nome)}</b><small>${b.foto?'Foto cadastrada':'Sem foto (aparecem as iniciais)'}</small></div><button type="button" class="btn sm" data-foto="${b.id}">${b.foto?'Trocar foto':'Enviar foto'}</button>${b.foto?`<button type="button" class="btn sm" data-fdel="${b.id}">Remover</button>`:''}</div>`;
let fotoAlvo=null;
// Texto pronto para quem quer ajustar a foto no ChatGPT antes de enviar (o dono copia, cola lá junto com a foto e depois sobe a imagem pronta)
const FOTO_PROMPT='Ajuste esta foto para usar como foto de perfil: recorte em formato quadrado (proporção 1:1), com 512 x 512 pixels, em JPG e com menos de 1 MB. Mude só o tamanho e o recorte, sem alterar a imagem. Me devolva pronta para baixar.';
const fotoAjuda=`<div class="fhelp"><p><b>Como enviar a foto</b></p><ul><li>Pode ser JPG, PNG ou WebP, com até 10 MB.</li><li>Não precisa editar: o sistema corta o meio da foto em formato quadrado e reduz sozinho.</li><li>Se a foto ficar cortada de um jeito ruim (por exemplo, deitada), ajuste o tamanho no ChatGPT, como explicado logo abaixo.</li></ul>
<details class="fdet"><summary>Foto ficou cortada? Ajuste o tamanho no ChatGPT</summary><ol class="fpas"><li>Toque em <b>Copiar texto</b>.</li><li>Abra o ChatGPT, cole o texto e anexe a foto.</li><li>Baixe a foto que ele devolver e envie aqui com <b>Enviar foto</b>.</li></ol><textarea id="ftx" rows="5" readonly>${FOTO_PROMPT}</textarea><button type="button" class="btn sm" data-fcp="1">Copiar texto</button></details></div>`;

main.onclick=e=>{const b=e.target.closest('button');if(!b)return;const g=b.dataset;
 if(g.n!=null){if(g.n=='0')dia=D.iso(new Date());else{const d=new Date(dia+'T12:00');d.setDate(d.getDate()+ +g.n);dia=D.iso(d)}return agenda()}
 if(g.fb){fb=g.fb;return agenda()}
 if(g.ac){const a=s.ag.find(x=>x.id==g.id);a.status=g.ac;if(g.ac=='confirmado'&&a.valor==null)a.valor=svA(a).valor||0;D.save(s);toast({confirmado:'Horário confirmado',recusado:'Horário recusado',cancelado:'Horário cancelado'}[g.ac]);return agenda()}
 if(g.pr){const p=pre()[g.pr];per={de:p[0],ate:p[1]};return view=='cortes'?cortes():financeiro()}
 if(g.rb){const q=s.barbeiros.find(z=>z.id==g.rb);if(q){rb=q.id;agenda()}return}
 if(g.reg){const x=s.servicos.find(z=>z.id==g.reg);if(!x)return;regSv=x.id;$('#dct').textContent='Registrar este serviço?';const bn=(s.barbeiros.find(z=>z.id==rb)||{}).nome;$('#dcp').textContent=x.nome+' · '+brl(x.valor)+(dono&&bn?' · '+bn:'');return $('#dcf').showModal()}
 if(g.des){const a=s.ag.find(x=>x.id==g.des);if(a&&a.avulso&&a.b==me&&a.por==ses.mail&&a.data==D.iso(new Date())){a.status='cancelado';D.save(s);toast('Corte desfeito');cortes()}return}
 if(g.pg)return abrirPg(g.pg);
 if(g.notif){const n=$('#ntf');n&&n.onclick&&n.onclick();return}
 if(g.inst){if(instPrompt){const p=instPrompt;instPrompt=null;p.prompt().then(()=>{}).catch(()=>{})}else toast(/iphone|ipad|ipod/i.test(navigator.userAgent)?'No iPhone: toque em Compartilhar e em "Adicionar à Tela de Início".':'Abra o menu do navegador (⋮) e toque em "Instalar app".');return}
 if(g.unbl){b.disabled=true;D.desbloquear(g.unbl).then(()=>{toast('Bloqueio removido');agenda()}).catch(x=>{b.disabled=false;toast(x.message||'Não consegui remover.')});return}
 if(b.id=='bk'){const full=$('#bd').checked,i=full?'00:00':$('#bi').value,f=full?'23:59':$('#bf').value;if(!i||!f||D.m(i)>=D.m(f))return toast('Informe o início e o fim (o fim precisa ser depois do início).');b.disabled=true;D.bloquear({b:fb,data:dia,ini:i,fim:f,mot:$('#bm').value.trim()}).then(()=>{toast('Horário bloqueado');agenda()}).catch(x=>{b.disabled=false;toast(x.message||'Não consegui bloquear.')});return}
 if(g.fcp){const t=FOTO_PROMPT,ok=()=>toast('Texto copiado. Cole no ChatGPT com a foto.'),velho=()=>{const a=$('#ftx');if(a){a.focus();a.select();try{document.execCommand('copy')?ok():toast('Segure sobre o texto e toque em Copiar.')}catch(x){toast('Segure sobre o texto e toque em Copiar.')}}};
  navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).then(ok,velho):velho();return}
 if(g.foto){const p=s.barbeiros.find(z=>z.id==g.foto);if(!p||(!dono&&p.id!=me))return;fotoAlvo=p.id;const i=$('#fin');if(i){i.value='';i.click()}return}
 if(g.fdel){const p=s.barbeiros.find(z=>z.id==g.fdel);if(!p||(!dono&&p.id!=me))return;b.disabled=true;D.salvaFoto(p.id,'').then(()=>{toast('Foto removida');redesenha()}).catch(x=>{b.disabled=false;toast(x.message||'Não consegui remover a foto.')});return}
 if(g.mv){const i=s.servicos.findIndex(z=>z.id==g.mv),j=i+ +g.dir;if(i<0||j<0||j>=s.servicos.length)return;const tops={};main.querySelectorAll('.sv').forEach(r=>{tops[r.dataset.id]=r.getBoundingClientRect().top});const it=s.servicos.splice(i,1)[0];s.servicos.splice(j,0,it);D.save(s);servicos();const quieto2=matchMedia('(prefers-reduced-motion:reduce)').matches;main.querySelectorAll('.sv').forEach(r=>{const d=tops[r.dataset.id]-r.getBoundingClientRect().top;if(d&&!quieto2&&r.animate)r.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'});if(r.dataset.id==String(it.id)){r.classList.add('mv');if(r.scrollIntoView&&!quieto2)r.scrollIntoView({block:'nearest',behavior:'smooth'})}});const nb2=main.querySelector(`[data-mv="${it.id}"][data-dir="${g.dir}"]:not([disabled])`)||main.querySelector(`[data-mv="${it.id}"]:not([disabled])`);if(nb2)nb2.focus({preventScroll:true});toast('Ordem atualizada');return}
 if(g.stdia!==undefined){stOff=+g.stdia;document.querySelectorAll('[data-stdia]').forEach(x=>x.classList.toggle('on',x.dataset.stdia==g.stdia));const q=$('#stp');if(q)q.innerHTML=Cartaz.storySvg(E,czLogo||'',storyInfo(stOff));return}
 if(g.cz=='story'){const go=l=>{czLogo=l||'';const nm='stories-'+(String(E.nome||'loja').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'loja')+'.png';Cartaz.storyPng(E,czLogo,storyInfo(stOff)).then(b=>{Cartaz.baixa(b,nm);toast('Imagem para Stories baixada')}).catch(()=>toast('Não consegui gerar a imagem. Tente de novo.'))};return czLogo||!E.logo?go(czLogo):Cartaz.logoData(E.logo).then(go)}
 if(g.cz){const go=l=>{czLogo=l||'';if(g.cz=='print')return Cartaz.imprime(E,czLogo);const nm='cartaz-'+(String(E.nome||'loja').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'loja')+'.png';Cartaz.png(E,czLogo).then(b=>{Cartaz.baixa(b,nm);toast('Cartaz baixado')}).catch(()=>toast('Não consegui gerar a imagem. Tente "Imprimir / salvar PDF".'))};return czLogo||!E.logo?go(czLogo):Cartaz.logoData(E.logo).then(go)}
 if(g.delsv){const x=s.servicos.find(z=>z.id==g.delsv);if(!x)return;$('#dsvd').textContent=x.nome+' · '+x.min+' min · '+brl(x.valor);$('#dsvok').onclick=()=>{s.servicos=s.servicos.filter(z=>z.id!=g.delsv);D.save(s);$('#dsv').close();toast('Serviço excluído');servicos()};$('#dsv').showModal();return}
 if(g.undo){const r=s.repasses.find(x=>x.id==g.undo);if(!r)return;$('#dud').textContent=brl(r.valor)+' · '+((s.barbeiros.find(z=>z.id==r.b)||{}).nome||'Barbeiro removido')+' · '+fd(r.data);$('#duok').onclick=()=>{s.repasses=s.repasses.filter(x=>x.id!=g.undo);D.save(s);$('#ddu').close();toast('Pagamento desfeito');financeiro()};$('#ddu').showModal();return}
 if(b.id=='na'){const n=$('#nn').value.trim(),mn=+$('#nm').value,vl=+$('#nv').value;if(!n)return toast('Informe o nome do serviço');if(!(mn>=5))return toast('Informe o tempo em minutos');if($('#nv').value===''||vl<0)return toast('Informe o valor do serviço');s.servicos.push({id:Date.now(),nome:n,min:mn,valor:vl,ativo:1,cat:''});D.save(s);toast('Serviço adicionado');return servicos()}
 if(g.wa)return zapAcao(b,g.wa);
 if(b.id=='hsv')return salvaHor();
 
 if(b.id=='esv'){const v={};main.querySelectorAll('[data-e]').forEach(i=>v[i.dataset.e]=i.value.trim());const ig=D.ig(v.instagram),w=v.whatsapp.replace(/\D/g,'');
  if(v.nome.length<2)return toast('Informe o nome da loja');if(w.length<10)return toast('WhatsApp inválido. Use o DDD + número.');if(ig&&!/^[a-z0-9._]{1,30}$/i.test(ig))return toast('Instagram inválido. Digite só o @ do perfil.');
  v.whatsapp=D.wa(w);v.instagram=ig?'@'+ig:'';Object.assign(E,v);D.save(s);$('#en').textContent=E.nome;return toast('Dados salvos')}
 };
main.onchange=e=>{const t=e.target,r=t.closest('[data-id]');
 if(t.id=='fin'){const f=t.files&&t.files[0],id=fotoAlvo;if(!f||id==null)return;if(f.size>10*1024*1024)return toast('Foto grande demais (máximo 10 MB). Veja a dica acima para reduzir.');toast('Enviando foto...');
  D.reduz(f).then(d=>D.salvaFoto(id,d)).then(()=>{toast('Foto salva');redesenha()}).catch(x=>toast(x.message||'Não consegui salvar a foto.'));return}
 if(t.id=='pd'){if(t.value){dia=t.value;agenda()}return}
 if(t.id=='fde'||t.id=='fate'){const de=$('#fde').value,ate=$('#fate').value;if(!de||!ate)return;if(de>ate)return toast('A data inicial precisa ser antes da final');per={de,ate};return financeiro()}
 if(t.dataset.d!=null){const d=t.dataset.d,lb=main.querySelector('[data-xl="'+d+'"]'),xi=main.querySelector('[data-x="'+d+'"]'),bx=main.querySelector('[data-hd="'+d+'"]');if(lb)lb.hidden=!t.checked;if(!t.checked&&xi){xi.checked=false;if(lb)lb.classList.remove('on');if(bx)bx.hidden=true}return t.parentElement.classList.toggle('on',t.checked)}
 if(t.dataset.x!=null){const bx=main.querySelector('[data-hd="'+t.dataset.x+'"]');if(bx)bx.hidden=!t.checked;return t.parentElement.classList.toggle('on',t.checked)}
 if(r&&t.dataset.f&&view=='servicos'){const x=s.servicos.find(z=>z.id==r.dataset.id);x[t.dataset.f]=t.type=='checkbox'?+t.checked:t.type=='number'?+t.value:t.value.trim();D.save(s);toast('Salvo')}};

// Corte avulso (dono): escolhe quem fez (chips) e toca no corte, igual ao afiliado.
const registra=(b,x)=>{const n=new Date();s.ag.push({id:Date.now(),b,s:x.id,data:D.iso(n),hora:D.hm(n.getHours()*60+n.getMinutes()),nome:'Serviço avulso',tel:'',status:'confirmado',avulso:1,valor:+x.valor||0,sn:x.nome,min:+x.min||40,por:ses.mail});D.save(s)};
// Afiliado: toca no corte, confirma, vai direto para o histórico dele
let regSv=null;
$('#dcok').onclick=()=>{const x=s.servicos.find(z=>z.id==regSv),bb=dono?rb:me;$('#dcf').close();if(!x||bb==null)return;registra(bb,x);toast('Serviço registrado');if(dono){dia=D.iso(new Date());fb=bb;agenda()}else cortes()};
function cortes(){const b=s.barbeiros.find(x=>x.id==me)||{nome:''},P=pre(),at=k=>P[k][0]==per.de&&P[k][1]==per.ate,g=soma(me,per.de,per.ate),tot=soma(me),dev=com(tot.v),pj=pago(me),sd=Math.round((dev-pj)*100)/100,hoje=D.iso(new Date());
 const hist=s.ag.filter(a=>a.b==me&&feito(a)&&a.data>=per.de&&a.data<=per.ate).sort((x,y)=>(y.data+y.hora)>(x.data+x.hora)?1:-1).slice(0,60);
 const row=a=>`<div class="hr2"><div><b>${esc(svA(a).nome)}</b><small>${a.data==hoje?'Hoje':fd(a.data)} · ${a.hora}${a.avulso?'':' · Agendado'}</small></div><b>${brl(val(a))}</b>${a.avulso&&a.data==hoje&&a.por==ses.mail?`<button class="btn sm" data-des="${a.id}">Desfazer</button>`:''}</div>`;
 main.innerHTML=`<div class="hd"><div><h1>Olá, ${esc(b.nome)}</h1></div></div>
 <div class="card form"><h2>Registrar serviço</h2><p class="dica"><svg class="ic"><use href="#i-info"/></svg><span>Toque no serviço feito e confirme. Dá para desfazer no mesmo dia.</span></p><div class="svg">${s.servicos.filter(x=>x.ativo).map(x=>`<button class="svb" data-reg="${x.id}"><b>${esc(x.nome)}</b><span>${brl(x.valor)}</span></button>`).join('')||'<p class="vz">Nenhum serviço disponível. Fale com o dono da loja.</p>'}</div></div>
 <div class="card form"><h2>Minha foto</h2>${fotoAjuda}${fotoLinha(b)}<input type="file" id="fin" accept="image/*" hidden></div>
 <div class="card receb"><div><span class="mut">A receber</span><b>${brl(Math.max(sd,0))}</b></div><small class="mut">Seu lucro total ${brl(dev)} · já recebido ${brl(pj)}</small></div>
 <div class="tabs">${[['hoje','Hoje'],['sete','7 dias'],['mes','Este mês']].map(([k,l])=>`<button class="chip ${at(k)?'on':''}" data-pr="${k}">${l}</button>`).join('')}</div>
 <div class="stats"><div class="card"><span>${Seg.nome=='barbearia'?'Cortes':'Atendimentos'}</span><b>${g.n}</b></div><div class="card"><span>Faturou</span><b>${brl(g.v)}</b></div><div class="card"><span>Seu lucro (${REP()}%)</span><b>${brl(com(g.v))}</b></div></div>
 <div class="card"><h2>Histórico</h2>${hist.map(row).join('')||'<p class="vz">Nenhum '+(Seg.nome=='barbearia'?'corte':'atendimento')+' neste período. Tente outro intervalo.</p>'}</div>`}
function abrirPg(id){const b=s.barbeiros.find(x=>x.id==id);if(!b)return;pgB=b.id;
 const sd=Math.round((com(soma(b.id).v)-pago(b.id))*100)/100;
 $('#dpt').textContent='Pagamento · '+b.nome;$('#dpi').textContent='Saldo a pagar: '+brl(Math.max(sd,0));
 $('#dpv').value=sd>0?sd.toFixed(2):'';$('#dpd').value=D.iso(new Date());$('#dpe').hidden=true;$('#dpg').showModal()}
$('#dpok').onclick=()=>{const er=m=>{$('#dpe').textContent=m;$('#dpe').hidden=false},v=+$('#dpv').value,d=$('#dpd').value;
 if(!(v>0))return er('Informe um valor maior que zero.');if(!d)return er('Escolha a data do pagamento.');
 s.repasses.push({id:Date.now(),b:pgB,data:d,valor:Math.round(v*100)/100});D.save(s);$('#dpg').close();toast('Pagamento registrado');financeiro()};
D.onerr=m=>{toast('Não foi possível salvar: '+m);setTimeout(()=>location.reload(),2600)};D.onsync=()=>quieto(()=>PERM[view]());
go()
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
// resumo ao vivo na tela de horários
const hres=()=>{const e=$('#hres');if(!e)return;const v=i=>pt($('#'+i).value)||'',f=h=>h.replace(/^0/,'').replace(':00','h').replace(':','h'),ab=v('hab'),fe=v('hfe'),pi=v('hpi'),pf=v('hpf');
 const ex=[1,2,3,4,5,6,0].filter(d=>{const i=main.querySelector('[data-d="'+d+'"]'),x=main.querySelector('[data-x="'+d+'"]');return i&&i.checked&&x&&x.checked}).map(d=>{const a=v('hab'+d),z=v('hfe'+d);return DL[d]+': '+(a&&z?'das '+f(a)+' às '+f(z):'informe abre e fecha')});
 e.textContent=(!ab||!fe?'Padrão: informe quando abre e fecha.':pi&&pf?`Padrão: das ${f(ab)} às ${f(pi)} e das ${f(pf)} às ${f(fe)}.`:`Padrão: das ${f(ab)} às ${f(fe)}, sem pausa.`)+(ex.length?' '+ex.join('. ')+'.':'')};
main.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.e=='whatsapp')e.target.value=D.maskTel(e.target.value);if(e.target.classList&&e.target.classList.contains('th'))e.target.value=mk(e.target.value);hres()});
// Seções que se recolhem (toque no título). O estado fica salvo no aparelho.
// Seções começam FECHADAS toda vez que abre o painel. A pessoa toca no título para abrir. O que ela abriu fica aberto enquanto usa (mesmo quando a tela atualiza sozinha).
{try{localStorage.removeItem('pn_fecha')}catch(e){}
 const chave=h=>view+':'+h.textContent.trim();
 const SEC_IC=[[/Agendamentos/,'cal'],[/Dados do site/,'info'],[/Este mês|Pagamentos|Repasse/,'cash'],[/Fotos|Minha foto/,'eye'],[/Histórico/,'clock'],[/Lembr/,'bell'],[/erviço/,'cut'],[/Por /,'key'],[/Cartaz/,'tag'],[/Arte/,'spark'],[/Bloquear/,'shield'],[/sumiram/,'bell'],[/plano/,'tag'],[/Efeitos/,'spark'],[/Pix/,'cash']];
const secIc=t=>{const x=SEC_IC.find(([r])=>r.test(t));return '<svg class="ic sec-ic" aria-hidden="true"><use href="#i-'+(x?x[1]:'info')+'"/></svg>'};
const marca=()=>main.querySelectorAll('.card:not(.stats .card)>h2:first-child').forEach(h=>{const c=h.parentElement;if(c.dataset.cl)return;c.dataset.cl=1;c.classList.add('cl');if(!h.querySelector('.sec-ic'))h.insertAdjacentHTML('afterbegin',secIc(h.textContent));if(!ABERTAS.has(chave(h)))c.classList.add('fech');h.setAttribute('role','button');h.tabIndex=0;h.setAttribute('aria-expanded',!c.classList.contains('fech'))});
 const alterna=h=>{const c=h.parentElement,f=c.classList.toggle('fech');f?ABERTAS.delete(chave(h)):ABERTAS.add(chave(h));h.setAttribute('aria-expanded',!f);try{f?S.dia():S.servico()}catch(e){}};
 new MutationObserver(marca).observe(main,{childList:true});marca();
 main.addEventListener('click',e=>{const h=e.target.closest('.card.cl>h2');if(h)alterna(h)});
 main.addEventListener('keydown',e=>{const h=e.target.closest&&e.target.closest('.card.cl>h2');if(h&&(e.key=='Enter'||e.key==' ')){e.preventDefault();alterna(h)}})}
// Aviso em tempo real: novo agendamento, corte registrado, pagamento. O painel recebe do Realtime e confere o banco a cada poucos segundos
{const t0=document.title,box=document.createElement('div');box.id='notif';box.setAttribute('role','status');box.setAttribute('aria-live','polite');document.body.append(box);let tm;
 const esconde=()=>{clearTimeout(tm);box.classList.remove('on')},agenda_=()=>{clearTimeout(tm);tm=setTimeout(esconde,7000)};
 const mostra=(tit,txt,a,cx,dest)=>{box.dataset.v=dest||'';box.className=cx?'cx':'';let[l1,l2]=String(txt).split('\n');if(!l2){const p=String(l1).split(' \u00b7 ');l1=p.shift();l2=p.join(' \u00b7 ')}
  box.innerHTML='<span class="ni"><svg class="ic"><use href="#i-'+(cx?'x':a?'cal':'cash')+'"/></svg></span><div class="nt"><small></small><b></b><span class="n1"></span><span class="n2"></span><span class="n3"></span></div><button type="button" class="nx" aria-label="Fechar">\u00d7</button><i class="np"></i>';
  box.querySelector('small').textContent=cx?'Atenção':a?'Agenda':'Financeiro';box.querySelector('b').textContent=tit;box.querySelector('.n1').textContent=l1||'';box.querySelector('.n3').textContent=[l1,l2].filter(Boolean).join(' \u00b7 ');
  {const n2=box.querySelector('.n2');(l2||'').split(' \u00b7 ').filter(Boolean).forEach(t=>{const e=document.createElement('em');e.textContent=t;n2.append(e)})}
  box.dataset.d=a?a.data:'';box.dataset.b=a?a.b:'';void box.offsetWidth;box.classList.add('on');agenda_();
  if(document.hidden){document.title='\u{1F514} '+tit;if(a&&!(pushOk&&a.site))avisoSis(tit,txt,a&&a.id?'ag-'+a.id+(cx?'-x':''):'')}/* agendamento do site: se o aviso do servidor está ligado, ele que avisa (evita aviso repetido) */try{window.S&&(cx?S.erro():S.novo)&&(cx?S.erro():S.novo())}catch(e){}};
 const info=a=>{const b=s.barbeiros.find(x=>x.id==a.b)||{nome:''};return(a.nome||'Cliente')+' \u00b7 '+svA(a).nome+'\n'+fd(a.data).slice(0,5)+' às '+a.hora+(b.nome?' \u00b7 '+b.nome:'')};
 box.onclick=e=>{if(e.target.closest('.nx'))return esconde();const d=box.dataset.d,v=box.dataset.v;esconde();if(v){if(location.hash!='#'+v)location.hash=v;else PERM[v]&&PERM[v]();return}if(d){ABERTAS.add('agenda:Agendamentos');dia=d;if(dono&&box.dataset.b)fb=box.dataset.b;if(location.hash!='#agenda')location.hash='agenda';else agenda()}};
 {let y0=null;box.addEventListener('touchstart',e=>{y0=e.touches[0].clientY},{passive:true});box.addEventListener('touchmove',e=>{if(y0==null)return;const dy=e.touches[0].clientY-y0;if(dy<0){box.style.transition='none';box.style.transform='translateY('+dy+'px)'}},{passive:true});box.addEventListener('touchend',e=>{const dy=y0==null?0:e.changedTouches[0].clientY-y0;y0=null;box.style.transition='';box.style.transform='';if(dy<-40)esconde()})}
 box.onmouseenter=()=>clearTimeout(tm);box.onmouseleave=()=>{if(box.classList.contains('on'))tm=setTimeout(esconde,2500)};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)document.title=t0});
 D.escuta(ev=>{const{novos,mud,cortes,pagos,desf}=ev,nb=id=>(s.barbeiros.find(x=>x.id==id)||{nome:''}).nome;
  if(dono&&!s.barbeiros.some(b=>b.id==fb))fb=(s.barbeiros[0]||{}).id;
  if(novos.length){const a=novos[novos.length-1];mostra(novos.length>1?novos.length+' novos agendamentos':'Novo agendamento',novos.length>1?'Último: '+info(a):info(a),a)}
  else if(mud.length){const a=mud[mud.length-1];mostra('Agendamento cancelado',info(a),a,1)}
  else if(!dono&&pagos.some(p=>p.b==me)){const ps=pagos.filter(p=>p.b==me),t=ps.reduce((x,p)=>x+p.valor,0);mostra('Pagamento recebido',brl(t)+(ps.length>1?' · '+ps.length+' pagamentos':' · '+fd(ps[0].data).slice(0,5)),null,0,'cortes')}
  else if(!dono&&desf.some(p=>p.b==me)){const p=desf.filter(p=>p.b==me).pop();mostra('Pagamento desfeito',brl(p.valor)+' · '+fd(p.data).slice(0,5),null,1,'cortes')}
  else if(dono&&cortes.length){const a=cortes[cortes.length-1];mostra(cortes.length>1?cortes.length+' serviços registrados':'Serviço registrado',(cortes.length>1?'Último: ':'')+nb(a.b)+' · '+svA(a).nome+' · '+brl(val(a)),null,0,'financeiro')}
  else if(!dono&&cortes.some(a=>a.b==me)){const a=cortes.filter(a=>a.b==me).pop();mostra('Serviço registrado',svA(a).nome+' · '+brl(val(a)),null,0,'cortes')}
  if(ev.cfg){$('#en').textContent=E.nome;document.title=E.nome}
  redesenha()})}
// Redesenha a tela aberta com o que chegou do banco. Em Serviços/Horários/Meu site não mexe enquanto a pessoa está digitando num campo.
function redesenha(){quieto(()=>{const a=document.activeElement;if(a&&main.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!='file'&&['servicos','horarios','site'].includes(view))return;if(PERM[view])PERM[view]()})}
// Corte que "termina" com o passar do tempo também entra no financeiro sozinho (sem precisar sair e voltar)
{let fs=s.ag.filter(feito).length;setInterval(()=>{const n=s.ag.filter(feito).length;if(n!=fs){fs=n;if(['agenda','financeiro','cortes'].includes(view))redesenha()}},15000)}
main.addEventListener('focusout',e=>{if(e.target.classList&&e.target.classList.contains('th')){const p=pt(e.target.value);if(p)e.target.value=p;hres()}});new MutationObserver(hres).observe(main,{childList:true});

// Tela de login (e bloqueios)
function login(msg,renova){const lg=$('#lg');lg.hidden=false;
 if(msg){const box=$('#lgb'),tf=testeFim();box.classList.add('bq');
  $('#lgt').textContent=renova?(tf?'Seu teste terminou':'Renove seu plano'):'Acesso bloqueado';$('#lgp').textContent=msg;$('#lf').hidden=true;
  if(renova){const pl=document.createElement('span');pl.className='bqp';pl.innerHTML='<i></i>'+(tf?'Teste encerrado':'Acesso suspenso');box.insertBefore(pl,$('#lgt'));const u=box.querySelector('.dvi use');if(u)u.setAttribute('href','#i-clock')}
  const x=document.createElement('button');x.type='button';x.className='btn';x.textContent='Sair';x.onclick=()=>{Promise.resolve(D.sair()).then(()=>location.reload())};
  const volta=box.querySelector('a.btn'),r=document.createElement('div');r.className='bqs';box.insertBefore(r,volta);r.appendChild(x);r.appendChild(volta);  // Sair e Voltar ao site na mesma linha, discretos
  if(renova&&assinar()){const g=document.createElement('button');g.type='button';g.className='btn gold';g.textContent=tf?'Escolher plano':'Ver planos e renovar';g.onclick=()=>abrePlanos(tf?'':'renovar');box.insertBefore(g,r);
   const w=document.createElement('a');w.className='bqw';w.href=assinar(tf?'':'renovar');w.target='_blank';w.rel='noopener';w.textContent='Prefere falar direto? Chamar no WhatsApp';box.insertBefore(w,r)}
  return}
 let tent=0,bloq=0;
 $('#leye').onclick=()=>{const i=$('#lp');i.type=i.type=='password'?'text':'password';i.focus()};
 $('#lf').onsubmit=async e=>{e.preventDefault();const m=$('#lm'),box=$('#lgb'),fail=t=>{m.textContent=t;m.hidden=false;box.classList.remove('shake');void box.offsetWidth;box.classList.add('shake');window.S&&S.erro()};
  if(Date.now()<bloq)return fail('Muitas tentativas. Aguarde '+Math.ceil((bloq-Date.now())/1000)+'s.');
  let r;try{r=await D.entrar($('#le').value,$('#lp').value)}catch(x){return fail(x.message)}
  if(!r){if(++tent>=5){bloq=Date.now()+30000;tent=0}return fail('E-mail ou senha incorretos.')}
  location.reload()}}
});

// No Android, tenta abrir o app do Mercado Pago; se não existir, abre a página normal (fallback).
const abreMP=u=>{if(!/Android/i.test(navigator.userAgent))return u;
 return 'intent://'+u.replace(/^https:\/\//,'')+'#Intent;scheme=https;package=com.mercadopago.wallet;S.browser_fallback_url='+encodeURIComponent(u)+';end'};
// (o "$" e o "toast" do painel ficam dentro de outro bloco; este trecho roda fora dele, então tem os próprios)
const mpToast=m=>{const t=document.getElementById('toast');if(!t||!t.classList)return;t.textContent=m;t.classList.add('on');clearTimeout(mpToast.t);mpToast.t=setTimeout(()=>t.classList.remove('on'),3000)};
// ---- Mercado Pago: vincular a conta da barbearia (taxa de cancelamento) ----
const mpEsc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let mpCache=null; // último estado conhecido: o cartão já nasce certo quando você volta ao Financeiro (sem piscar "Vincular")
const mpTitulo='<h3 style="margin:0">Mercado Pago</h3>';
const mpDesenha0=(c,e)=>{
 if(!e){c.innerHTML=mpTitulo+'<p class="mut sm" id="mpTxt" style="margin:0">Verificando a conta…</p>';return}
 if(e.v){c.innerHTML=mpTitulo+'<div style="display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--ln);border-radius:12px"><span style="width:10px;height:10px;border-radius:50%;background:#0fa84a;flex:none"></span><div style="min-width:0"><div class="mut sm" style="margin:0">Conta vinculada</div><div style="font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+mpEsc(e.nome)+'</div>'+(e.mail?'<div class="mut sm" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+mpEsc(e.mail)+'</div>':'')+'</div></div><p class="mut sm" style="margin:0">As taxas de cancelamento entram direto nessa conta.</p><div class="acoes"><button class="btn ghost" data-mp="desvincular" type="button">Excluir conta</button></div>'}
 else c.innerHTML=mpTitulo+'<p class="mut sm" id="mpTxt" style="margin:0">Vincule sua conta para receber as taxas de cancelamento.</p><div class="acoes"><button class="btn gold" data-mp="vincular" type="button">Vincular Mercado Pago</button></div>'};
const mpPoeTaxa=c=>{
 if(!c||c.querySelector('#mpTaxaBox'))return;
 c.insertAdjacentHTML('beforeend','<div id="mpTaxaBox" style="display:grid;gap:8px;padding-top:12px;border-top:1px solid var(--ln)"><label class="sl">Taxa de cancelamento (R$)<input id="mpTaxa" inputmode="decimal" placeholder="0,00"></label><p class="mut sm" id="mpTaxaMsg" style="margin:0">Valor cobrado via Pix quando o cliente cancela. Deixe 0 para não cobrar. A cobrança só vale com o Mercado Pago vinculado.</p><div class="acoes"><button class="btn gold" data-mp="taxa" type="button">Salvar taxa</button></div></div>');
 if(window.D&&D.siteGet)D.siteGet().then(j=>{const v=j&&j[0]&&j[0].taxa_cancelamento;const i=c.querySelector('#mpTaxa');if(i&&v!=null)i.value=String(v).replace('.',',')}).catch(()=>{});
};
const mpDesenha=(c,e)=>{mpDesenha0(c,e);mpPoeTaxa(c)};
// e-mail mascarado (garantia extra: mesmo que o servidor mande inteiro, só aparece a prévia)
const mpMascara=m=>{m=String(m||'');const i=m.indexOf('@');if(i<1)return '';return m.slice(0,Math.min(2,i))+'•••'+m.slice(i)};
const mpAtualiza=async()=>{const c=document.querySelector('#mpCard');if(!c)return;
 mpDesenha(c,mpCache);
 try{const j=await D.mp('status')||{};
  const v=j.vinculado===false?false:!!(j.vinculado||j.vinculada||j.linked||j.conectado||j.connected||j.ativo||j.mp_user_id||j.user_id||j.conta||j.nome||j.nome_conta);
  if(!v&&(j.error||j.erro||j.message||j.mensagem)&&j.vinculado===undefined){const t=c.querySelector('#mpTxt');if(t)t.textContent='Erro ao verificar: '+(j.error||j.erro||j.message||j.mensagem);return}
  mpCache=v?{v:1,nome:j.nome||j.conta||j.nome_conta||j.apelido||j.nickname||'Conta do Mercado Pago',mail:mpMascara(j.email_mascarado||j.email)}:{v:0};
  const c2=document.querySelector('#mpCard');if(c2)mpDesenha(c2,mpCache)}
 catch(e){const t=c.querySelector('#mpTxt');if(t)t.textContent='Erro ao verificar: '+(e&&e.message||e)}};
// Confirmação própria (no estilo do painel) no lugar do alerta do navegador
const mpConfirma=()=>new Promise(res=>{
 const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:24px';
 o.innerHTML='<div role="dialog" aria-modal="true" style="width:100%;max-width:360px;background:var(--c1);color:var(--tx);border:1px solid var(--ln);border-radius:20px;padding:22px;display:grid;gap:14px;box-shadow:0 20px 60px rgba(0,0,0,.5)"><h3 style="margin:0;font-size:1.15rem">Excluir conta do Mercado Pago?</h3><p class="mut" style="margin:0;line-height:1.5">As taxas de cancelamento ficam paradas até você vincular uma conta de novo.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="btn ghost" type="button" data-r="0">Cancelar</button><button class="btn" type="button" data-r="1" style="background:#e5484d;border-color:#e5484d;color:#fff">Excluir</button></div></div>';
 const fim=r=>{o.remove();res(r)};
 o.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b){fim(b.dataset.r=='1')}else if(e.target===o)fim(false)});
 document.body.appendChild(o)});
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-mp]');if(!b)return;
 if(b.dataset.mp=='vincular'){window.S&&S.link&&S.link();try{const j=await D.mp('iniciar');if(j.url)location.href=abreMP(j.url);else mpToast('Não consegui iniciar a vinculação.')}catch(x){mpToast(x.message||'Erro ao vincular.')}return}
 if(b.dataset.mp=='taxa'){const msg=document.querySelector('#mpTaxaMsg');const raw=(document.querySelector('#mpTaxa')||{}).value||'';const v=Number(String(raw).replace(/\./g,'').replace(',','.'));
  if(isNaN(v)||v<0){if(msg)msg.textContent='Digite um valor válido (0 ou mais).';return}
  try{await D.siteSet({taxa_cancelamento:v});if(msg)msg.textContent='Taxa salva: '+(v>0?'R$ '+v.toFixed(2).replace('.',','):'sem cobrança')+'.';mpToast('Taxa de cancelamento salva.')}catch(x){if(msg)msg.textContent='Não foi possível salvar: '+(x.message||'erro')}
  return}
 if(b.dataset.mp=='desvincular'){window.S&&S.remove&&S.remove();if(!(await mpConfirma()))return;
  try{await D.mp('desvincular');mpCache={v:0};window.S&&S.remove&&S.remove();mpToast('Conta do Mercado Pago removida.');mpAtualiza()}catch(x){mpToast(x.message||'Erro ao desvincular.')}}});
// Verifica o status sempre que o cartão do Mercado Pago aparecer na tela (não depende do horário de renderização)
new MutationObserver(()=>{const c=document.querySelector('#mpCard');if(c&&!c.dataset.ok){c.dataset.ok='1';mpAtualiza()}}).observe(document.body,{childList:true,subtree:true});
// Volta da autorização do Mercado Pago: mostra o resultado em qualquer tela do painel (não só no Financeiro)
(()=>{const q=new URLSearchParams(location.search).get('mp');if(!q)return;history.replaceState(null,'',location.pathname);
 setTimeout(()=>{window.S&&S[q=='ok'?'ok':'erro']&&S[q=='ok'?'ok':'erro']();mpToast(q=='ok'?'Mercado Pago vinculado com sucesso. Abra o Financeiro para conferir.':'Não consegui vincular o Mercado Pago. Tente de novo.')},1200)})();
