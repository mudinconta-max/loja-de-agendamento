/* CENTRAL DEV - ligada ao Supabase pela Edge Function "rapid-service".
   A senha DEV nunca fica neste arquivo: ela é conferida no servidor. Depois de entrar, a função devolve um passe de 30 minutos. */
(()=>{const $=q=>document.querySelector(q),esc=D.esc,SB=window.SB,API=SB.central;
let d={lojas:[]},rs=0,sel=null,ed=0,edl=0,novo=0,tk=(()=>{try{return sessionStorage.getItem('dev_tk')||localStorage.getItem('dev_tkl')||''}catch(e){return''}})();const L=()=>d.lojas.find(x=>x.id==sel);
// Loja cujo domínio é o endereço aberto agora. Se existir, só ela mostra Gerenciar/Editar (e já abre selecionada).
const dirty=new Set();
const HOST=location.hostname.toLowerCase(),meu=()=>d.lojas.find(x=>x.dom.some(h=>String(h).toLowerCase()==HOST)),pode=x=>true;
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2600)};
const tkOk=()=>tk&&Number(tk.replace(/^L/,'').split('.')[0])>Date.now(),limpaTk=()=>{tk='';try{sessionStorage.removeItem('dev_tk');localStorage.removeItem('dev_tkl')}catch(e){}};
async function api(action,body={},pw){
 if(pw==null&&!tkOk()){limpaTk();throw Object.assign(new Error('Sessão expirada. Entre de novo.'),{expirou:1})}
 let r;try{r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json',apikey:SB.key},body:JSON.stringify({action,...body,...(pw!=null?{password:pw}:{token:tk})})})}catch(e){throw new Error('Sem conexão com a Central. Confira o config.js e se a função "'+SB.funcao+'" foi publicada.')}
 let j={};try{j=await r.json()}catch(e){}
 if(j.token&&action!='upload_url'){tk=j.token;try{sessionStorage.setItem('dev_tk',tk);if(tk[0]=='L')localStorage.setItem('dev_tkl',tk)}catch(e){}}
 if(!r.ok){const e=new Error(j.error||('Erro '+r.status));e.status=r.status;e.data=j;if(r.status==401&&pw==null){e.expirou=1;limpaTk()}throw e}
 return j}
const pub=p=>SB.url+'/storage/v1/object/public/store-assets/'+p;
async function carrega(){const{stores}=await api('stores_list'),old=d.lojas;
 d.lojas=stores.map(s=>({logo:'',banner:'',entrada:'',dev:'',devwa:'',zap:'',zapb:'',...(old.find(z=>z.id==s.id)||{}),id:s.id,nome:(s.name||"").trim()||(s.domains||[])[0]||"Loja sem nome",dom:s.domains||[],mail:s.owner_email||'',ativa:!!s.active,seg:s.segment||'barbearia',cor:s.accent||'',teste:s.trial_until||'',venc:s.plan_until||''}));
 const m=sel?null:meu();if(m)sel=m.id;else if(!d.lojas.some(z=>z.id==sel))sel=d.lojas[0]&&d.lojas[0].id}
async function carregaSel(){const l=L();if(!l)return;
 try{const r=await fetch(SB.url+'/rest/v1/rpc/public_store',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({p_domain:l.dom[0]})}),j=await r.json();l.entrada=j&&j.intro_path?pub(j.intro_path):''}catch(e){}
 const[{owners},{identity:i}]=await Promise.all([api('owners_list',{loja_id:l.id}),api('identity_get',{loja_id:l.id})]);
 l.acessos=owners.map(o=>({id:o.user_id,mail:o.email,tipo:o.role,bn:o.barber_name}));Object.assign(l,{logo:i.logo_url||'',banner:i.banner_url||'',dev:i.developer_name||'',devwa:i.developer_whatsapp||'',zap:i.whatsapp_msg||'',zapb:i.barber_msg||''})}
const gate=()=>{$('#app').hidden=true;$('#gtop').hidden=false;$('#gate').hidden=false};
const falha=e=>{if(e.expirou){gate();const m=$('#gmsg');m.textContent=e.message;m.hidden=false}else{S.erro();toast(e.message)}};
const run=async(fn,ok)=>{try{await fn();if(ok){S.ok();toast(ok)}return true}catch(e){falha(e);return false}};
async function entra(){$('#gate').hidden=true;$('#gtop').hidden=true;$('#app').hidden=false;await run(async()=>{await carrega();await carregaSel()});render();saudeChk()}
const reduz=f=>new Promise((ok,no)=>{const u=URL.createObjectURL(f),im=new Image();im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('Não consegui ler essa imagem. Use PNG, JPG ou WebP.'))};
 im.onload=()=>{URL.revokeObjectURL(u);const s=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  c.toBlob(b=>b&&b.size<=1.5e6?ok(b):c.toBlob(w=>w?ok(w):no(new Error('Não consegui reduzir a imagem.')),'image/webp',.85),'image/png')};im.src=u});
const ic=n=>`<svg class="ic"><use href="#i-${n}"/></svg>`,bt=(n,t,c,a)=>`<button type="button" class="btn sm ${c}" ${a}>${ic(n)}${t}</button>`;
// Seções que se ocultam/mostram (o estado fica salvo no navegador). Padrão: só "Lojas" aberta, para a tela ficar limpa.
const oc=(()=>{try{return JSON.parse(localStorage.getItem('dv_oc')||'{}')||{}}catch(e){return{}}})(),ocs=()=>{try{localStorage.setItem('dv_oc',JSON.stringify(oc))}catch(e){}};
const head=(n,t,s,k)=>`<div class="dvh${k?' tg':''}"${k?` data-tg="${k}" role="button" tabindex="0" aria-expanded="${!oc[k]}"`:''}><span class="dvi">${ic(n)}</span><div><h2>${t}</h2></div>${k?`<span class="tgl">${oc[k]?'Mostrar':'Ocultar'}</span>`:''}</div>`;
const sb=(k,h)=>`<div class="sb" ${oc[k]?'hidden':''}>${h}</div>`,cc=k=>' s-'+k+(oc[k]?' fechado':'');
const ask=(t,p,ok,need)=>new Promise(r=>{const g=$('#dc'),i=$('#dci');$('#dct').textContent=t;$('#dcp').textContent=p;i.hidden=!need;i.value='';i.placeholder=need?'Digite: '+need:'';$('#dcok').textContent=ok;g.returnValue='';g.onclose=()=>r(g.returnValue=='ok'&&(!need||i.value.trim().toLowerCase()==need.toLowerCase()));g.showModal()});
const tms=[...document.querySelectorAll('.tm')],ti=()=>tms.forEach(b=>b.querySelector('use').setAttribute('href',document.documentElement.dataset.tema=='light'?'#i-moon':'#i-sun'));
tms.forEach(b=>b.onclick=()=>{Tema.alterna();ti();S.toque()});ti();S.liga();
$('#geye').onclick=()=>{const i=$('#gpw');i.type=i.type=='password'?'text':'password';i.focus();S.toque()};

// ---------- Celular e avisos: a Central DEV como aplicativo (não depende de nenhuma loja) ----------
if('serviceWorker' in navigator)addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})});
let instEv=null,cel={ap:[],aqui:'',erro:'',msg:'',tipo:''},celT=0;
const celAberta=()=>!!($('#app')&&$('#app').dataset.sec=='ce');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;if(celAberta())celDesenha()});
addEventListener('appinstalled',()=>{instEv=null;if(celAberta())celDesenha()});
const PUSHOK='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&!!SB.vapid,
 ehApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,
 ehIos=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&(navigator.maxTouchPoints||0)>1),
 b64u=k=>{const q=atob((k+'='.repeat((4-k.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(q,c=>c.charCodeAt(0))},
 NOMEDISP={iphone:'iPhone',ipad:'iPad',android:'Android',windows:'Computador Windows',mac:'Mac',linux:'Linux',outro:'Aparelho'},
 nomeDe=(a,i)=>NOMEDISP[a.device]||('Aparelho '+(i+1)),
 subAtual=async()=>{try{const r=await navigator.serviceWorker.ready;return await r.pushManager.getSubscription()}catch(e){return null}},
 diasRest=()=>{if(!tk||tk[0]!='L')return 0;const ms=Number(tk.replace(/^L/,'').split('.')[0])-Date.now();return ms>0?Math.ceil(ms/864e5):0},
 celMsg=(t,tipo)=>{cel.msg=t;cel.tipo=tipo||'';clearTimeout(celT);celT=setTimeout(()=>{cel.msg='';if(celAberta())celDesenha()},8000);celDesenha()};
async function celCarrega(){if(!tkOk())return;cel.erro='';try{const j=await api('dev_push_list');cel.ap=j.aparelhos||[];const s=await subAtual();cel.aqui=s?String(s.endpoint).slice(-12):''}catch(x){cel.erro=x.message}celDesenha()}
function celDesenha(){const el=$('#celular');if(!el)return;
 const perm='Notification' in window?Notification.permission:'denied',app=ehApp(),aqui=cel.aqui&&cel.ap.find(a=>a.fim==cel.aqui),dias=diasRest();
 const pronto=app&&!!aqui;
 let inst;
 if(app)inst=`<div class="cst on"><i></i><span>Instalado neste celular como aplicativo</span></div>`;
 else if(instEv)inst=`<p class="cdica">Instala a Central DEV com ícone próprio, sem a barra do navegador.</p><div class="cacoes"><button class="cbt gold" data-ce="inst" type="button">${ic('plus')}Instalar a Central DEV</button></div>`;
 else inst=`<p class="cdica">${ehIos()?'No iPhone: toque em <b>Compartilhar</b> (quadrado com seta) e depois em <b>Adicionar à Tela de Início</b>.':'No Chrome do Android: menu <b>⋮</b> e depois <b>Instalar app</b>.'}</p>`;
 let st,stTxt,acoes='';
 if(!PUSHOK){st='off';stTxt=ehIos()&&!app?'No iPhone, os avisos só funcionam depois de instalar e abrir pelo ícone da tela inicial.':'Este navegador não permite avisos.'}
 else if(perm=='denied'){st='off';stTxt='Bloqueados para este site. Libere nas configurações do navegador.'}
 else if(aqui){st='on';stTxt='Ligados neste celular';acoes=`<button class="cbt" data-ce="teste" data-id="${esc(aqui.id)}" type="button">${ic('send')}Enviar teste</button><button class="cbt ghost danger" data-ce="desliga" type="button">${ic('bellx')}Desligar</button>`}
 else {st='idle';stTxt='Desligados neste celular';acoes=`<button class="cbt gold" data-ce="liga" type="button">${ic('bell')}Ligar avisos</button>`}
 const msg=cel.msg?`<p class="cmsg ${cel.tipo}" role="status">${esc(cel.msg)}</p>`:'';
 const lista=cel.ap.length?cel.ap.map((a,i)=>{const este=cel.aqui&&a.fim==cel.aqui,nm=nomeDe(a,i),dt=a.criado&&!isNaN(new Date(a.criado))?new Date(a.criado).toLocaleDateString('pt-BR'):'';
   return `<li class="cdev${este?' este':''}"><span class="cdi">${ic('phone')}</span><div class="cdt"><b>${esc(nm)}${este?' <em class="ctag">Este</em>':''}</b>${dt?`<small class="mut">Desde ${esc(dt)}</small>`:''}</div><div class="cdb"><button class="cbt sm" data-ce="teste" data-id="${esc(a.id)}" type="button">${ic('send')}Testar</button><button class="cbt sm ghost danger" data-ce="remove" data-id="${esc(a.id)}" data-nm="${esc(nm)}" type="button">${ic('trash')}Remover</button></div></li>`}).join('')
  :`<li class="cvazio">${ic('bell')}<span>Nenhum celular com aviso ligado ainda.</span></li>`;
 const conexao=tk&&tk[0]=='L'?(dias?`Conectado por mais ${dias} ${dias>1?'dias':'dia'}. Renova sempre que você usa.`:'A conexão venceu. Entre de novo.'):'Você entrou sem "manter conectado". Para não pedir a senha toda hora, saia e marque a opção na tela da senha.';
 el.innerHTML=head('phone','Celular e avisos')+`<div class="cg">
  ${pronto?'':`<div class="cpan"><h3>Este celular</h3>
   <div class="cbox">${inst}</div>
   <div class="cbox"><div class="cst ${st}"><i></i><span>${stTxt}</span></div>${cel.erro?`<p class="cmsg bad">${esc(cel.erro)}</p>`:''}${acoes?`<div class="cacoes">${acoes}</div>`:''}</div>
  </div>`}
  <div class="cpan"><h3>Celulares com aviso ligado <span class="cnum">${cel.ap.length}</span></h3><ul class="cdevs">${lista}</ul>${msg}</div>
  <div class="cpan"><h3>O que chega aqui</h3><ul class="cchk"><li>Erro grave no sistema, de qualquer loja</li><li>Loja suspensa por vencimento do plano</li><li>Teste grátis acabando (hoje ou amanhã), todo dia às 9h</li></ul><p class="mut sm">Agendamentos e alterações dos clientes não chegam aqui: ficam nos painéis das lojas.</p></div>
  <div class="cpan"><h3>Conexão</h3><p class="${dias?'ce ok':'mut sm'}">${conexao}</p><div class="cacoes"><button class="cbt ghost" data-ce="sair" type="button">${ic('key')}Sair deste celular</button></div><p class="mut sm">Trocar a senha DEV desconecta todos os celulares.</p></div>
 </div>`}
async function celLiga(){
 if(!PUSHOK)throw new Error('Este navegador não permite avisos.');
 if(Notification.permission!='granted'){const p=await Notification.requestPermission();if(p!='granted')throw new Error('Os avisos foram bloqueados. Libere nas configurações do navegador.')}
 const r=await navigator.serviceWorker.ready;let s=await r.pushManager.getSubscription();
 if(s){const at=s.options&&s.options.applicationServerKey;if(at&&at.byteLength&&String(new Uint8Array(at))!=String(b64u(SB.vapid))){await s.unsubscribe();s=null}}
 if(!s)s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(SB.vapid)});
 const j=s.toJSON(),k=j.keys||{},res=await api('dev_push_save',{endpoint:j.endpoint,p256dh:k.p256dh,auth:k.auth,device:D.aparelho()});
 cel.ap=res.aparelhos||[];cel.aqui=String(j.endpoint).slice(-12);celMsg('Avisos ligados neste celular. Toque em Enviar teste para conferir.','ok')}
async function celDesliga(){const s=await subAtual(),aq=s&&cel.ap.find(a=>a.fim==String(s.endpoint).slice(-12));
 if(aq){const j=await api('dev_push_remove',{id:aq.id});cel.ap=j.aparelhos||[]}
 if(s)await s.unsubscribe().catch(()=>{});cel.aqui='';celMsg('Avisos desligados neste celular.','')}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-ce]');if(!b||b.disabled)return;const g=b.dataset;
 try{
  if(g.ce=='inst'){if(instEv){instEv.prompt();await instEv.userChoice;instEv=null;S.ok();celDesenha()}return}
  if(g.ce=='liga'){b.disabled=true;await celLiga();S.avisoLiga();return}
  if(g.ce=='desliga'){b.disabled=true;await celDesliga();S.avisoDesliga();return}
  if(g.ce=='teste'){b.disabled=true;const j=await api('dev_push_test',{id:g.id}),r=(j.resultados||[])[0]||{};
   if(r.enviado){S.teste();celMsg('Aviso enviado. Confira o celular.','ok')}else{S.erro();celMsg(r.motivo||'Não consegui enviar o aviso.','bad')}
   await celCarrega();return}
  if(g.ce=='remove'){if(!await ask('Remover celular','O aparelho'+(g.nm?' "'+g.nm+'"':'')+' deixa de receber os avisos da Central. Para voltar, ligue os avisos de novo nele.','Remover'))return;
   b.disabled=true;const j=await api('dev_push_remove',{id:g.id});cel.ap=j.aparelhos||[];S.remove();celMsg('Celular removido.','');return}
  if(g.ce=='sair'){S.dia();$('#sair').click();return}
 }catch(x){S.erro();celMsg(x.message||'Algo deu errado.','bad');if(x.expirou)gate()}
 finally{b.disabled=false}
});

$('#sair').onclick=()=>{S.toque();limpaTk();gate()};
$('#gform').onsubmit=async e=>{e.preventDefault();const m=$('#gmsg'),b=$('#gbox'),fail=t=>{m.textContent=t;m.hidden=false;b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');S.erro()};
 const lembrar=!!($('#glembra')&&$('#glembra').checked);try{await api('ping',{lembrar},$('#gpw').value)}catch(x){return fail(x.message)}
 if(!lembrar)try{localStorage.removeItem('dev_tkl')}catch(e){}
 $('#gpw').value='';m.hidden=true;S.ok();entra()};
if(tkOk())entra();
const testeFalta=iso=>{const ms=new Date(iso)-Date.now();if(!(ms>0))return'';const h=Math.floor(ms/36e5),dd=Math.floor(h/24);return dd>=1?dd+(dd>1?' dias':' dia')+(h%24?' e '+h%24+'h':''):h>=1?h+'h':Math.max(1,Math.floor(ms/6e4))+' min'};
const testeTxt=x=>{const f=testeFalta(x.teste);return f?'Teste · restam '+f:'Teste encerrado'};
const planoCampo=x=>{const t=x.id?!!x.teste:true;return`<label>Plano<select id="fpl"><option value="teste"${t?' selected':''}>Teste grátis</option><option value="assinante"${t?'':' selected'}>Assinante (sem limite)</option></select></label><div id="fdw"${t?'':' hidden'}><label>Dias de teste (contam a partir de agora)<input id="fdi" type="number" min="1" max="90" inputmode="numeric" value="${x.teste?'':1}" placeholder="${x.teste?'Vazio = manter o prazo atual':'1'}"></label>${x.teste?`<small class="mut">${esc(testeTxt(x))}</small>`:''}</div><div id="fvw"${t?' hidden':''}><label>Plano pago até (opcional)<input id="fvc" type="date" value="${esc(x.venc||'')}"></label><div class="vpb"><button type="button" class="btn sm" data-vp="7">+7 dias</button><button type="button" class="btn sm" data-vp="30">+30 dias</button><button type="button" class="btn sm" data-vp="365">+1 ano</button></div><small class="mut">Vazio = sem vencimento controlado. O dono é avisado no celular 5 dias antes e no dia. Se não renovar, a loja é suspensa sozinha na virada do dia seguinte ao vencimento (você reativa em Reativar e define a nova data aqui).</small></div>`};
const planoDe=x=>{if($('#fpl').value!='teste')return{...(x&&x.teste?{trial_days:0}:{}),plan_until:($('#fvc')&&$('#fvc').value)||''};const v=Math.floor(+$('#fdi').value);return{...(v>=1?{trial_days:Math.min(v,90)}:x&&x.teste?{}:{trial_days:1}),plan_until:''}};
// Faixa fixa no topo das abas da loja: mostra QUAL loja está aberta. Ela abre BLOQUEADA; só edita depois de "Editar esta loja".
const faixa=l=>{const dm=(l.dom||[]).join(' · ')||'sem domínio';
 return`<div class="dvedit on" id="dvedit" role="status"><div class="ei"><span class="eic">${ic('edit')}</span><div><small>Editando agora</small><b>${esc(l.nome)}</b><span class="mut">${esc(dm)} · ${l.ativa?'Ativa':'Suspensa'}</span></div></div><div class="dvact">${bt('shield','Concluir edição','',`data-a="edoff"`)}</div></div>`};
const barra=()=>{const l=L(),b=$('#edbar');if(b)b.innerHTML=l&&edl==l.id&&dirty.size?faixa(l):''};
// Aviso pequeno nas abas da loja quando ela está bloqueada (para saber qual loja é e como liberar)
const dica=l=>edl==l.id?'':`<div class="dvlock s-id s-en s-ac s-zp s-ro"><span class="eic">${ic('key')}</span><span>Loja <b>${esc(l.nome)}</b> bloqueada. Em <b>Lojas</b>, toque em <b>Editar</b> nela para liberar.</span></div>`;
// Trava: sem "Editar esta loja", os formulários da loja aberta ficam só para ver (não clica, não digita, não salva).
const trava=()=>{const l=L(),lock=!l||edl!=l.id;document.querySelectorAll('#ident .card:not(#fs)>.sb').forEach(e=>{e.inert=lock;e.classList.toggle('trav',lock)})};
const vencTag=x=>{if(!x.venc)return'';const h=new Date();h.setHours(12,0,0,0);const dd=Math.round((new Date(x.venc+'T12:00')-h)/864e5),dt=new Date(x.venc+'T12:00').toLocaleDateString('pt-BR');return`<span class="tag ${dd<0?'cancelado':dd<=5?'pendente':'confirmado'}">${dd<0?'Venceu em '+dt:dd==0?'Vence hoje':dd<=5?'Vence em '+dd+(dd>1?' dias':' dia'):'Plano até '+dt}</span>`};
const card=x=>`<div class="dvst ${x.id==sel?'sel':''}"><div class="nm"><b>${esc(x.nome||x.dom[0]||"Loja sem nome")}</b><span class="tag ${x.ativa?'confirmado':'pendente'}">${x.ativa?'Ativa':'Suspensa'}</span>${x.id==edl?'<span class="tag cancelado">Em edição</span>':''}${x.teste?`<span class="tag ${testeFalta(x.teste)?'pendente':'cancelado'}">${testeTxt(x)}</span>`:''}${vencTag(x)}</div><div class="cnt">${esc(x.dom.join(' · '))}<br>${esc(x.mail)}</div><div class="dvact">${pode(x)?(x.id==sel?'':bt('sli','Gerenciar','',`data-a="sel" data-id="${x.id}"`))+bt('edit','Editar','',`data-a="ed" data-id="${x.id}"`):''}${x.ativa?bt('pause','Suspender','',`data-a="sus" data-id="${x.id}"`):bt('resume','Reativar','',`data-a="rea" data-id="${x.id}"`)}${bt('trash','Excluir','del',`data-a="del" data-id="${x.id}"`)}</div></div>`;
const CORES=[['#2563eb','Azul'],['#0f766e','Verde petróleo'],['#334155','Grafite'],['#9f1239','Vinho'],['#b45309','Cobre'],['#7c3aed','Roxo'],['#e0197d','Rosa']];
const hsl2hex=(h,s,l)=>{s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return'#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')};
const hex2hsl=h=>{h=h.replace('#','');const r=parseInt(h.slice(0,2),16)/255,g=parseInt(h.slice(2,4),16)/255,b=parseInt(h.slice(4,6),16)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let H=0,S=0;if(d){S=d/(1-Math.abs(2*l-1));H=mx==r?((g-b)/d)%6:mx==g?(b-r)/d+2:(r-g)/d+4;H*=60;if(H<0)H+=360}return[Math.round(H),Math.round(S*100),Math.round(l*100)]};
const corCampo=x=>{const seg=x.seg||'barbearia',cor=x.cor||'',pd=Seg.padrao(seg),fora=cor&&!CORES.some(c=>c[0]==cor);
 return`<div class="cor"><span class="cl">Cor do site no modo claro</span><input type="hidden" id="fcor" value="${cor}">
<div class="cs"><button type="button" class="csw pad${cor?'':' on'}" data-cor="" style="--c:${pd}" title="Cor padrão do tipo de negócio"><i></i>Padrão do tipo</button>${CORES.map(c=>`<button type="button" class="csw${cor==c[0]?' on':''}" data-cor="${c[0]}" style="--c:${c[0]}" title="${c[1]}" aria-label="${c[1]}"><i></i></button>`).join('')}<button type="button" class="csw outra${fora?' on':''}" data-corx="1" ${fora?`style="--c:${cor}"`:''}><i></i>Outra cor</button></div>
<div class="cpn" id="fcxp" hidden>${(()=>{const c0=/^#[0-9a-f]{6}$/i.test(cor||pd)?(cor||pd):'#2563eb',[h,sa,li]=hex2hsl(c0);return`<label>Cor<input type="range" id="fh" min="0" max="359" value="${h}" aria-label="Matiz"></label><label>Intensidade<input type="range" id="fsa" min="35" max="100" value="${sa}"></label><label>Claro / escuro<input type="range" id="fli" min="22" max="62" value="${li}"></label><label>Código da cor<input id="fhex" value="${c0}" maxlength="7" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="#2563eb"></label>`})()}</div>
<div class="cp" id="fprev"></div><small>No modo escuro segue preto e branco. Cor clara demais escurece sozinha.</small></div>`};
// prévia: mostra como o site fica no modo claro com o tipo e a cor escolhidos
const corPrev=()=>{const e=$('#fprev');if(!e)return;const sg=$('#fseg').value,c=$('#fcor').value,[a,b]=Seg.paleta(sg,c),g=`linear-gradient(135deg,${a},${b})`;
 const nm={barbearia:'Lucas',manicure:'Carla',geral:'Ana'}[sg]||'Lucas';
 e.innerHTML=`<span class="pvl">Prévia</span><span class="pv-pill" style="background:${g}"><b>${nm[0]}</b>${nm}<svg class="ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="pv-btn" style="background:${g}">Confirmar</span><span class="pv-txt" style="color:${a}">R$ 40,00</span>`;
 const pad=document.querySelector('.csw.pad');if(pad)pad.style.setProperty('--c',Seg.padrao(sg))};
const corSet=v=>{$('#fcor').value=v;document.querySelectorAll('.csw').forEach(b=>b.classList.remove('on'));const m=v?document.querySelector(`.csw[data-cor="${v}"]`):document.querySelector('.csw.pad');
 if(m)m.classList.add('on');else{const x=document.querySelector('.csw.outra');x.classList.add('on');x.style.setProperty('--c',v)}corPrev()};
const form=()=>{const x=d.lojas.find(z=>z.id==ed)||{nome:'',dom:[],mail:''};return`<form class="dvfm" id="fl"><p class="dvwho">${ed?'Editando os dados da loja <b>'+esc(x.nome)+'</b>':'Cadastrando uma loja nova'}</p><label>Nome da loja<input id="fn" value="${esc(x.nome)}" placeholder="Nome que aparece no site" required autocomplete="off"></label><label>Tipo de negócio<select id=\"fseg\">${[['barbearia','Barbearia'],['manicure','Manicure (unhas)'],['geral','Outro (profissional)']].map(o=>`<option value=\"${o[0]}\"${(x.seg||'barbearia')==o[0]?' selected':''}>${o[1]}</option>`).join('')}</select></label>${corCampo(x)}${planoCampo(x)}<label>Domínios (um por linha)<textarea id="fd" rows="2" placeholder="minhaloja.com.br" spellcheck="false">${esc(x.dom.join('\n'))}</textarea></label><label>E-mail do dono<input id="fm" type="email" value="${esc(x.mail)}" placeholder="dono@email.com" required autocomplete="off"></label><label>Nome do barbeiro dono (opcional)<input id="fo" placeholder="Nome do profissional dono" autocomplete="off"></label><label>Senha inicial do dono<input id="fp" type="text" placeholder="Mínimo 8 caracteres (só se o e-mail for novo)" autocomplete="off"></label><div class="msg w" id="fe" hidden></div><div class="dvact"><button class="btn gold" type="submit">${ed?'Salvar alterações':'Criar loja'}</button><button class="btn" type="button" data-a="cx">Cancelar</button></div></form>`};
const up=(k,t,tx)=>{const l=L();return`<div class="upb"><b>${t}</b><div class="prev">${l[k]?`<img src="${l[k]}" alt="">`:tx}</div><div class="dvact"><label class="btn sm">Escolher<input type="file" data-img="${k}" accept="image/png,image/jpeg,image/webp" hidden></label>${l[k]?bt('trash','Remover','del',`data-a="rm" data-k="${k}"`):''}</div></div>`};
// ---- Acessos ao painel (e-mail, senha e tipo: Dono ou Afiliado) ----

const accHtml=l=>{const A=l.acessos||[],temDono=A.some(a=>a.tipo=='dono'),bs=[];
 return`<section class="card${cc('ac')}" id="acc">${head('key','Acessos ao painel · '+esc(l.nome),'O 1º e-mail é o do dono (acesso total). Afiliado vê só os próprios cortes.','ac')}<div class="sb" ${oc.ac?'hidden':''}>
 <div class="acl">${A.map(a=>`<div class="aci"><div class="ai"><b>${esc(a.mail)}</b><small>${a.tipo=='dono'?'Acesso total à loja':'Barbeiro: '+esc(a.bn||'—')+' · só os próprios cortes e lucro'}</small></div><span class="tag ${a.tipo=='dono'?'confirmado':'pendente'}">${a.tipo=='dono'?'Dono':'Afiliado'}</span><div class="dvact">${rs==a.id?'':bt('key','Senha','',`data-a="acpw" data-ac="${a.id}"`)}${bt('trash','Excluir','del',`data-a="acdel" data-ac="${a.id}"`)}</div>${rs==a.id?`<form class="dvfm acf" id="fk" data-ac="${a.id}"><label>Nova senha (mínimo 8)<input id="kp" type="text" minlength="8" autocomplete="off" required></label><div class="dvact"><button class="btn gold" type="submit">Salvar senha</button><button class="btn" type="button" data-a="acx">Cancelar</button></div></form>`:''}</div>`).join('')||'<p class="mut">Nenhum acesso.</p>'}</div>
 <form class="dvfm" id="fa"><b>Novo acesso</b><label>E-mail<input id="am" type="email" autocomplete="off" autocapitalize="none" required></label><label>Senha (mínimo 8)<input id="ap" type="text" minlength="8" autocomplete="off" required></label><label>Tipo de acesso<select id="at"><option value="dono" ${temDono?'':'selected'}>Dono · acesso total</option><option value="afiliado" ${temDono?'selected':''}>Afiliado · só os próprios cortes</option></select></label><label id="alb" ${temDono?'':'hidden'}>Nome do barbeiro<input id="ab" list="abl" autocomplete="off" placeholder="Como aparece para o cliente"><datalist id="abl">${bs.map(b=>`<option value="${esc(b.nome)}">`).join('')}</datalist></label><div class="msg w" id="ae" hidden></div><button class="btn gold" type="submit">Adicionar acesso</button></form></div></section>`};
const zapSample=l=>({cliente:'Nome do cliente',loja:l.nome,servico:'Corte',barbeiro:'Nome do profissional',valor:'R$ 40,00',data:'Quinta, 11/12',hora:'14:30',status:'confirmado',link:'https://'+(l.dom[0]||'seusite.com.br')+'/cancelar.html#a1b2c3d4e5f6'});
const zapPrev=(t,l,f)=>D.zapFill((t||'').trim()||f(),zapSample(l));
// Duas mensagens separadas: c = o que o CLIENTE manda para a loja ao agendar | b = o que o BARBEIRO manda ao cliente
const ZK={c:{f:'zap',db:'whatsapp_msg',t:'Mensagem do cliente',s:'Mensagem que o cliente envia pelo WhatsApp ao agendar.',def:()=>D.zapModelo()},
 b:{f:'zapb',db:'barber_msg',t:'Mensagem da loja',s:'Texto que a loja envia ao cliente pelo botão "Mandar mensagem" do painel, por iniciativa do profissional (ex.: avisar que o horário está chegando).',def:()=>D.zapModeloBarbeiro()}};
const zapBloco=(k,l)=>{const z=ZK[k];return`<form class="dvfm zf" id="fz${k}"><div class="dvchips">${D.ZV.map(([v,t])=>`<button type="button" class="dvchip" data-zv="${v}" data-zk="${k}">${t}</button>`).join('')}</div><label>Mensagem<textarea id="zt${k}" data-zk="${k}" rows="8" maxlength="2000" spellcheck="false" placeholder="Em branco = mensagem padrão do sistema">${esc(l[z.f]||'')}</textarea></label><label id="zw${k}" hidden>Prévia (exemplo)<pre class="dvprev" id="zv${k}">${esc(zapPrev(l[z.f],l,z.def))}</pre></label><div class="dvact"><button class="btn gold" type="submit" id="zs${k}" hidden>Salvar mensagem</button><button type="button" class="btn" data-zm="${k}">Inserir modelo</button><button type="button" class="btn" data-zd="${k}">Usar padrão</button></div></form>`};
const zapCard=l=>['c','b'].map(k=>{const z=ZK[k],n='z'+k;return`<section class="card${cc(n)} s-zp" id="fz${k}c">${head('chat',z.t+' · '+esc(l.nome),z.s,n)}<div class="sb dvzap" ${oc[n]?'hidden':''}>${zapBloco(k,l)}</div></section>`}).join('');
function render(){const at=d.lojas.filter(x=>x.ativa).length,l=L();
 $('#stats').innerHTML=[['Lojas',d.lojas.length],['Ativas',at],['Suspensas',d.lojas.length-at]].map(([a,b])=>`<div class="card"><span>${a}</span><b>${b}</b></div>`).join('');
 $('#lojas').classList.toggle('fechado',!!oc.lojas);$('#lojas').innerHTML=head('store','Lojas','Cada loja tem domínio, dono e status próprios.','lojas')+sb('lojas',(novo||ed?form():`<div class="dvtool">${bt('plus','Nova loja','gold','data-a="nova"')}</div>`)+(d.lojas.length?'<div class="dvl">'+d.lojas.map(card).join('')+'</div>':'<p class="mut">Nenhuma loja cadastrada.</p>'));
 dirty.clear();barra();
 $('#ident').innerHTML=(l?dica(l)+`<section class="card${cc('id')}">${head('img','Identidade visual · '+esc(l.nome),'A logo aparece na tela de entrada do site.','id')}${sb('id',`<div class="up2">${up('logo','Logo da loja','Sem logo')}</div>`)}</section>

 ${accHtml(l)}
 <form class="card${cc('ro')}" id="fr">${head('foot','Rodapé','Nome e WhatsApp do "Desenvolvido por".','ro')}<div class="sb" ${oc.ro?'hidden':''}><div class="dvfm"><label>Nome<input id="rn" value="${esc(l.dev)}" autocomplete="off"></label><label>WhatsApp (só números)<input id="rw" inputmode="numeric" value="${esc(D.maskTel(l.devwa))}" placeholder="(84) 99999-9999" autocomplete="off"></label></div><button class="btn gold" type="submit">Salvar rodapé</button></div></form>${zapCard(l)}`:'')+
 `<form class="card${cc('se')}" id="fs">${head('key','Senha DEV','Troque a senha de acesso a esta Central.','se')}<div class="sb" ${oc.se?'hidden':''}><div class="dvfm"><label>Nova senha (mínimo 8 caracteres)<input id="s1" type="password" minlength="8" autocomplete="new-password" required></label><label>Repita a nova senha<input id="s2" type="password" minlength="8" autocomplete="new-password" required></label></div><button class="btn gold" type="submit">Trocar senha DEV</button></div></form>`;trava()}
const fix=(r,m)=>{const e=$('#fe');e.textContent=m;e.hidden=false;S.erro()};
const tgl=h=>{const k=h.dataset.tg;oc[k]=oc[k]?0:1;ocs();const c=h.closest('.card'),b=c.querySelector(':scope>.sb');c.classList.toggle('fechado',!!oc[k]);if(b)b.hidden=!!oc[k];h.setAttribute('aria-expanded',!oc[k]);h.querySelector('.tgl').textContent=oc[k]?'Mostrar':'Ocultar';S.toque()};
document.addEventListener('click',e=>{const h=e.target.closest('[data-tg]');if(h)return tgl(h);const a=e.target.closest('[data-tgall]');if(a){const v=+a.dataset.tgall;['lojas','id','en','ac','ro','se','zp'].forEach(k=>oc[k]=v);ocs();render();S.toque()}});
$('#menu').onclick=e=>{const b=e.target.closest('[data-sec]');if(!b)return;e.preventDefault();$('#app').dataset.sec=b.dataset.sec;$('#menu .on').classList.remove('on');b.classList.add('on');window.scrollTo({top:0});S.dia();if(b.dataset.sec=='ce')celCarrega()};
document.addEventListener('keydown',e=>{const h=e.target.dataset&&e.target.dataset.tg?e.target:null;if(h&&(e.key=='Enter'||e.key==' ')){e.preventDefault();tgl(h)}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const g=b.dataset,x=d.lojas.find(z=>z.id==g.id),l=L();S.toque();
 if(g.a=='nova'){novo=1;ed=0;render();$('#fn').focus()}else if(g.a=='cx'){novo=ed=0;render()}else if(g.a=='edoff'){if(dirty.size&&!await ask('Concluir edição','Há alterações que ainda não foram salvas. Se concluir agora, elas serão descartadas.','Descartar e concluir'))return;edl=0;ed=0;render();S.toque();toast('Edição concluída. A loja voltou a ficar bloqueada.')}else if(g.a=='ed'){const troca=sel!=x.id;ed=x.id;novo=0;sel=x.id;edl=x.id;rs=0;if(troca)await run(carregaSel);render();S.ok();toast('Editando: '+x.nome);const f=$('#fn');if(f)f.scrollIntoView({block:'center',behavior:'smooth'})}
 else if(g.a=='sel'){sel=x.id;edl=0;rs=0;await run(carregaSel);render()}
 else if(g.a=='acpw'){rs=g.ac;render()}else if(g.a=='acx'){rs=0;render()}
 else if(g.a=='acdel'){const a=l.acessos.find(z=>z.id==g.ac);if(!a)return;
  if(await ask('Excluir acesso','Excluir o acesso de "'+a.mail+'"? Ela perde o acesso ao painel. Os cortes ficam no histórico.','Excluir')){if(await run(()=>api('owner_remove',{loja_id:l.id,user_id:a.id}),'Acesso excluído')){await run(carregaSel);render()}}}
 else if(g.a=='rm'){const k=g.k||'entrada';if(await ask('Remover imagem','A imagem será removida. Você pode enviar outra depois.','Remover')){if(await run(()=>k=='entrada'?api('intro_clear',{loja_id:l.id}):api('identity_set',{loja_id:l.id,[k+'_path']:''}),'Imagem removida')){l[k]='';render()}}}
 else if(g.a=='sus'){if(await ask('Suspender loja','Suspender "'+x.nome+'"? Site e painel ficam bloqueados até você reativar.','Suspender')){if(await run(()=>api('store_status',{id:x.id,active:false}),'Loja suspensa')){await run(carrega);render()}}}
 else if(g.a=='rea'){if(await run(()=>api('store_status',{id:x.id,active:true}),'Loja reativada')){await run(carrega);render()}}
 else if(g.a=='del'){if(await ask('Excluir loja','Isso apaga "'+x.nome+'" com serviços, agendamentos e configurações. Não dá para desfazer. Digite o nome da loja para confirmar:','Excluir',x.nome)){if(await run(()=>api('store_delete',{id:x.id,confirm_name:x.nome}),'Loja excluída')){await run(async()=>{await carrega();await carregaSel()});render()}}else S.erro()}});
document.addEventListener('change',async e=>{if(e.target.id=='at'){$('#alb').hidden=e.target.value!='afiliado';return}const i=e.target,k=i.dataset.img,l=L();let f=i.files&&i.files[0];if(!k||!f||!l)return;i.value='';toast('Enviando imagem...');
 if(f.size>3e5){try{f=await reduz(f)}catch(x){S.erro();return toast(x.message)}if(f.size>1.5e6){S.erro();return toast('Imagem muito pesada. Use outra menor.')}}
 const ext=(f.type.split('/')[1]||'png').replace('jpeg','jpg');
 await run(async()=>{const up_=await api('upload_url',{loja_id:l.id,kind:k=='entrada'?'intro':k,ext}),path=up_.path,su=up_.signedUrl||up_.signed_url||up_.url||'';
  let token=up_.upload_token||up_.token;if(!token&&su){try{token=new URL(su,SB.url).searchParams.get('token')}catch(x){}}
  if(!path||!token||String(token).split('.').length!==3){console.error('upload_url resposta',up_);throw new Error('Atualize a função '+SB.funcao+' no Supabase (arquivo rapid-service/index.ts): ela ainda devolve o token de envio errado.')}
  const fd=new FormData();fd.append('cacheControl','3600');fd.append('',f);const url=`${SB.url}/storage/v1/object/upload/sign/store-assets/${path}?token=${encodeURIComponent(token)}`;
  let r;const envia=h=>fetch(url,{method:'PUT',headers:h,body:fd});
  try{r=await envia({apikey:SB.key,'x-upsert':'false'});if(r.status==400||r.status==401)r=await envia({apikey:SB.key,Authorization:'Bearer '+token,'x-upsert':'false'})}catch(x){console.error('upload imagem',x);throw new Error('Não consegui enviar a imagem (rede ou bloqueio do navegador).')}
  if(!r.ok){let m='';try{const j=await r.json();m=j.message||j.error||''}catch(x){}console.error('upload imagem',r.status,m,path);throw new Error('Falha ao enviar a imagem ('+r.status+(m?': '+m:'')+').')}
  if(k=='entrada'){await api('intro_finish',{loja_id:l.id,keep_path:path});l.entrada=pub(path)}else{await api('identity_set',{loja_id:l.id,[k+'_path']:path});await carregaSel()}},'Imagem salva');render()});
document.addEventListener('submit',async e=>{const f=e.target.id;if(!['fl','fr','fs','fa','fk','fzc','fzb'].includes(f))return;e.preventDefault();const l=L();
 if(f=='fl'){const n=$('#fn').value.trim(),dom=[...new Set($('#fd').value.split(/[\s,;]+/).map(z=>z.toLowerCase().replace(/^https?:\/\//,'').replace(/\/.*$/,'')).filter(Boolean))],m=$('#fm').value.trim(),p=$('#fp').value,nb=$('#fo').value.trim();
  if(n.length<2)return fix(0,'Informe o nome da loja.');if(!dom.length)return fix(0,'Informe ao menos um domínio.');if(p&&p.length<8)return fix(0,'A senha inicial precisa de 8 ou mais caracteres.');
  const x=d.lojas.find(z=>z.id==ed);let id=null;
  try{const r=await api('store_save',{id:ed||undefined,name:n,owner_email:m,ownerPassword:p,owner_name:nb,domains:dom,segment:$('#fseg').value,accent:$('#fcor').value||'',...planoDe(x),active:x?x.ativa:true});id=r.id}
  catch(er){if(er.expirou)return falha(er);if(er.data&&er.data.id){sel=er.data.id;novo=ed=0;await run(carrega);render();return toast(er.message)}return fix(0,er.message)}
  sel=id;novo=ed=0;await run(async()=>{await carrega();await carregaSel()});render();S.ok();toast('Loja salva')}
 if(f=='fa'){const m=$('#am').value.trim().toLowerCase(),pw=$('#ap').value,t=$('#at').value,nb=$('#ab').value.trim(),er=x=>{$('#ae').textContent=x;$('#ae').hidden=false;S.erro()};
  if(!/^\S+@\S+\.\S+$/.test(m))return er('E-mail inválido.');if(pw&&pw.length<8)return er('A senha precisa de 8 ou mais caracteres.');if(t=='afiliado'&&nb.length<2)return er('Informe o nome do barbeiro.');
  try{await api('owner_add',{loja_id:l.id,email:m,ownerPassword:pw,role:t,barber_name:nb})}catch(x){if(x.expirou)return falha(x);return er(x.message)}
  await run(carregaSel);render();S.ok();toast('Acesso criado')}
 if(f=='fk'){const p=$('#kp').value;if(p.length<8){S.erro();return toast('Mínimo de 8 caracteres')}
  if(await run(()=>api('owner_password',{user_id:e.target.dataset.ac,ownerPassword:p}),'Senha alterada')){rs=0;render()}}
 if(f=='fr'){const w=$('#rw').value.replace(/\D/g,'');if(await run(()=>api('identity_set',{loja_id:l.id,developer_name:$('#rn').value.trim(),developer_whatsapp:w?D.wa(w):''}),'Rodapé salvo')){dirty.delete('fr');barra()}}
 if(f=='fzc'||f=='fzb'){const k=f.slice(2),z=ZK[k],m=$('#zt'+k).value;if(await run(()=>api('identity_set',{loja_id:l.id,[z.db]:m}),'Mensagem salva')){l[z.f]=m;$('#zs'+k).hidden=true;dirty.delete(f);barra()}}
 if(f=='fs'){const a=$('#s1').value;if(a.length<8||a!=$('#s2').value){S.erro();return toast(a.length<8?'Mínimo de 8 caracteres':'As senhas não conferem')}
  if(await run(async()=>{await api('dev_password',{newPassword:a});await api('ping',{},a)},'Senha DEV alterada'))$('#s1').value=$('#s2').value=''}});
// Alterou algo na loja aberta para edição? Então o aviso "Editando agora" aparece.
const marcaSujo=e=>{const l=L();if(novo||!l||edl!=l.id)return;const t=e.target,f=t.closest&&t.closest('#fl,#fr,#fzc,#fzb');if(!f)return;
 if(f.id=='fzc'||f.id=='fzb'){if(!/^zt/.test(t.id))return;const z=ZK[f.id.slice(2)];if(t.value===(l[z.f]||''))dirty.delete(f.id);else dirty.add(f.id)}else dirty.add(f.id);barra()};
document.addEventListener('input',marcaSujo);document.addEventListener('change',marcaSujo);
document.addEventListener('input',e=>{const l=L();if(l&&e.target.dataset&&e.target.dataset.zk&&/^zt/.test(e.target.id)){const k=e.target.dataset.zk,z=ZK[k];$('#zv'+k).textContent=zapPrev(e.target.value,l,z.def);$('#zw'+k).hidden=!($('#zw'+k).dataset.on&&e.target.value.trim());$('#zs'+k).hidden=e.target.value===(l[z.f]||'')}
 if(e.target.id=='rw')e.target.value=D.maskTel(e.target.value)});
document.addEventListener('click',async e=>{const c=e.target.closest('[data-zv],[data-zm],[data-zd]');if(!c)return;const k=c.dataset.zk||c.dataset.zm||c.dataset.zd,z=ZK[k],t=$('#zt'+k),l=L();S.toque();
 if(c.dataset.zv){const a=t.selectionStart==null?t.value.length:t.selectionStart,b=t.selectionEnd==null?a:t.selectionEnd;t.setRangeText('{'+c.dataset.zv+'}',a,b,'end');t.focus()}
 else if(c.dataset.zm){t.value=z.def();$('#zw'+k).dataset.on=1}
 else if(c.dataset.zd){if(await ask('Usar mensagem padrão','A mensagem personalizada será apagada e volta a padrão.','Usar padrão')){if(await run(()=>api('identity_set',{loja_id:l.id,[z.db]:''}),'Mensagem padrão restaurada')){l[z.f]='';render()}}return}
 t.dispatchEvent(new Event('input',{bubbles:true}))});

// cor do site (Central DEV > loja > Cor do site no modo claro)
document.addEventListener('click',e=>{const b=e.target.closest('.csw');if(!b)return;S.toque();if(b.dataset.corx){const p=$('#fcxp');p.hidden=!p.hidden;b.setAttribute('aria-expanded',!p.hidden);return}const v=b.dataset.cor||'';corSet(v);syncCx(v);{const l=L();if(!novo&&l&&edl==l.id){dirty.add('fl');barra()}}});
// painel de cor próprio (o seletor nativo do navegador não abre em vários celulares)
const syncCx=v=>{const x=$('#fhex');if(!x)return;const c=v||Seg.padrao($('#fseg').value);if(!/^#[0-9a-f]{6}$/i.test(c))return;const[h,sa,li]=hex2hsl(c);x.value=c;$('#fh').value=h;$('#fsa').value=sa;$('#fli').value=li};
document.addEventListener('input',e=>{const t=e.target.id;
 if(t=='fh'||t=='fsa'||t=='fli'){const v=hsl2hex(+$('#fh').value,+$('#fsa').value,+$('#fli').value);$('#fhex').value=v;corSet(v)}
 else if(t=='fhex'){const v='#'+e.target.value.trim().replace(/^#/,'').toLowerCase();if(/^#[0-9a-f]{6}$/.test(v)){const[h,sa,li]=hex2hsl(v);$('#fh').value=h;$('#fsa').value=sa;$('#fli').value=li;corSet(v)}}});
document.addEventListener('input',e=>{if(e.target.id=='fcorx')corSet(e.target.value.toLowerCase())});
document.addEventListener('change',e=>{if(e.target.id=='fseg')corPrev();if(e.target.id=='fpl'){$('#fdw').hidden=e.target.value!='teste';$('#fvw').hidden=e.target.value=='teste'}});
// +7 dias / +30 dias / +1 ano: soma a partir de hoje ou da data atual do plano (a que for mais longe)
{const fmt=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');document.addEventListener('click',e=>{const b=e.target.closest('[data-vp]'),i=b&&$('#fvc');if(!i)return;let base=new Date();base.setHours(12,0,0,0);if(/^\d{4}-\d{2}-\d{2}$/.test(i.value)){const c=new Date(i.value+'T12:00');if(c>base)base=c}base.setDate(base.getDate()+(+b.dataset.vp));i.value=fmt(base)})}
new MutationObserver(()=>{if($('#fprev')&&!$('#fprev').childElementCount)corPrev()}).observe(document.body,{childList:true,subtree:true});


// ---------- Saúde do sistema: testa o banco e a função da Central (não usa senha, só lê) ----------
// Se o Supabase estiver fora, a própria Central pode não abrir. Por isso este teste também é feito de fora (monitor externo).
const saudeLinha=(nome,st,txt)=>`<div class="shl"><span class="sdot ${st===null?'':st?'on':'off'}"></span><div><b>${nome}</b><small class="mut">${txt}</small></div></div>`;
let saudeT=0;
async function saudeChk(){const el=$('#saude');if(!el)return;
 el.innerHTML=`<div class="shd"><div><h2>Saúde do sistema</h2><small class="mut">Verificando...</small></div></div>`;
 let banco=null,bms=0,bt='';
 const t0=performance.now();
 try{const r=await fetch(SB.url+'/rest/v1/',{headers:{apikey:SB.key}});banco=r.status<500;bms=Math.round(performance.now()-t0);bt=banco?bms+' ms':'Respondeu com erro '+r.status}catch(e){banco=false;bt='Sem resposta do Supabase'}
 let func=null,ft='';
 try{const r=await fetch(SB.central,{method:'POST',headers:{'Content-Type':'application/json',apikey:SB.key},body:JSON.stringify({action:'ping'})});
  func=r.status==401||r.status<400;ft=func?'Publicada e respondendo':r.status==404?'Não encontrada. Publique a função "'+SB.funcao+'"':'Respondeu com erro '+r.status}
 catch(e){func=false;ft='Sem resposta'}
 const tudo=banco&&func;
 el.innerHTML=`<div class="shd"><div><h2>Saúde do sistema</h2><small class="mut">${tudo?'Tudo no ar':'Algo está fora do ar'} · verificado às ${new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</small></div><button class="btn sm" id="saudeBtn" type="button">Verificar agora</button></div>`
  +`<div class="shls">${saudeLinha('Banco de dados (Supabase)',banco,bt)}${saudeLinha('Central DEV (função)',func,ft)}</div>`
  +(tudo?'':`<p class="mut sm shn">Se algo estiver fora, aguarde alguns minutos e confira a página de status do Supabase. Os sites das lojas continuam dependendo do banco.</p>`);
 saudeT=Date.now()}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#saudeBtn')){S.toque();saudeChk()}});
setInterval(()=>{if(!$('#app').hidden)saudeChk()},5*60000);

// ---- Erros: lista agrupada por loja/tipo/tela (sem dados de cliente) ----
const ERT={js:'Erro na tela',promessa:'Falha numa ação',servidor:'Servidor do banco',whatsapp:'WhatsApp automático',rede:'Conexão',agendar:'Agendamento',sessao:'Sessão',outro:'Outro'};
let erD={erros:[],novos:0},erOk=0,erT=0;
const erBadge=()=>{const b=$('#erbd');if(!b)return;b.hidden=!erD.novos;b.textContent=erD.novos>99?'99+':erD.novos};
const quando=t=>{const m=Math.round((Date.now()-new Date(t))/6e4);return m<1?'agora':m<60?m+' min':m<1440?Math.round(m/60)+' h':Math.round(m/1440)+' d'};
function erDesenha(msg){const el=$('#erros');if(!el)return;
 el.innerHTML=erCfgHtml()+`<div class="dvtool"><div><h2>Erros</h2><p class="mut sm">Erros iguais são agrupados. Não guarda nome nem telefone de cliente.</p></div><div class="dvact"><button class="btn sm" data-er="ler" type="button">Marcar tudo como lido</button><button class="btn sm del" data-er="limpar" type="button">Limpar lista</button></div></div>`
 +(msg?`<p class="mut">${esc(msg)}</p>`:erD.erros.length?`<div class="erl">${erD.erros.map(x=>`<div class="eri${x.novo?' novo':''}"><div><b>${esc(x.loja_nome||'Loja')} · ${esc(ERT[x.tipo]||x.tipo)}${x.grave?' · grave':''}</b><small>Tela: ${esc(x.tela||'—')} · ${esc(x.msg||'')}</small><small>Primeira vez há ${quando(x.primeira)} · última há ${quando(x.ultima)}</small></div><span class="ern">${x.vezes}×</span></div>`).join('')}</div>`:'<p class="mut">Nenhum erro registrado. 🎉</p>')}
async function erLoad(quieto){if(!tkOk())return;
 if(!quieto){try{erC=await api('erros_config_get');erC.msg=''}catch(e){erC.msg=e.message}}
 try{const j=await api('erros_list');erD={erros:j.erros||[],novos:j.novos||0};erOk=1;erBadge();if(!quieto||$('#app').dataset.sec=='er')erDesenha()}
 catch(e){erBadge();if(!quieto)erDesenha(/ação|action|inválid|desconhec/i.test(e.message)||e.status==400?'Falta adicionar as ações de erros na função '+SB.funcao+' (arquivo rapid-service-erros.ts).':e.message)}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-er]');if(b){S.toque();const a=b.dataset.er;
  if(a=='limpar'&&!confirm('Apagar toda a lista de erros?'))return;
  try{await api(a=='ler'?'erros_ler':'erros_limpar',{});await erLoad()}catch(x){toast(x.message)}return}
 if(e.target.closest('#menu [data-sec=er]'))erLoad()});
let erC={emails:'',aparelhos:0,msg:''};
const erCfgHtml=()=>`<form class="card dvfm" id="fec"><h2>Avisos de erro grave no celular</h2><p class="mut sm">Digite o e-mail que você usa para entrar no painel (o aparelho precisa ter os avisos ligados lá). Mais de um: separe por vírgula.</p><label>E-mail dos avisos<input id="fem" type="text" inputmode="email" autocapitalize="none" autocomplete="off" spellcheck="false" value="${esc(erC.emails||'')}" placeholder="voce@email.com"></label>${erC.emails?`<p class="mut sm">${erC.aparelhos?erC.aparelhos+(erC.aparelhos>1?' aparelhos com aviso ligado.':' aparelho com aviso ligado.'):'Nenhum aparelho com aviso ligado ainda. Abra o painel com esse e-mail no celular e ligue os avisos.'}</p>`:''}${erC.msg?`<p class="mut sm">${esc(erC.msg)}</p>`:''}<div class="dvact"><button class="btn gold" type="submit">Salvar e-mail</button></div></form>`;
document.addEventListener('submit',async e=>{if(e.target.id!=='fec')return;e.preventDefault();S.toque();
 try{const j=await api('erros_config_set',{emails:$('#fem').value});erC={emails:j.emails,aparelhos:j.aparelhos,msg:''};toast('E-mail salvo');erDesenha()}catch(x){S.erro();toast(x.message)}});
setInterval(()=>{if(!$('#app').hidden)erLoad(true)},60000);setTimeout(()=>{if(!$('#app').hidden)erLoad(true)},4000);
})();
