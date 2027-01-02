// Camada de dados ligada ao Supabase (REST, sem biblioteca).
// - Site do cliente: usa só as funções públicas public_store, public_busy e book_appointment.
// - Painel: login do Supabase Auth; o que cada pessoa vê/grava é limitado pelo RLS do banco.
// - Central DEV: fala com a Edge Function "rapid-service" (ver dev.js).
(()=>{const z=n=>String(n).padStart(2,'0'),SB=window.SB,UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-/i,SK='sb_sess';
const iso=d=>d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());
const m=h=>{const[a,b]=h.split(':');return+a*60+ +b},hm=n=>z(n/60|0)+':'+z(n%60),t5=h=>h?String(h).slice(0,5):'';
async function req(path,{method='GET',body,tok,prefer,ms=20000}={}){
 const h={apikey:SB.key,'Content-Type':'application/json'};if(tok)h.Authorization='Bearer '+tok;if(prefer)h.Prefer=prefer;
 let r,ac=window.AbortController?new AbortController():null,to=ac&&setTimeout(()=>ac.abort(),ms);
 try{r=await fetch(SB.url+path,{method,headers:h,body:body!=null?JSON.stringify(body):undefined,signal:ac?ac.signal:undefined})}catch(e){throw new Error(e&&e.name=='AbortError'?'A conexão demorou demais. Tente de novo.':'Sem conexão com o servidor.')}finally{to&&clearTimeout(to)}
 const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
 if(!r.ok){if(r.status>=500&&window.ERR)ERR.log('servidor','HTTP '+r.status+' '+String(path).split('?')[0],1);const e=new Error((j&&(j.message||j.msg||j.error_description||j.error))||'Erro '+r.status);e.status=r.status;throw e}
 return j}
let sess=null;try{sess=JSON.parse(localStorage.getItem(SK))}catch(e){}
const setSess=j=>{sess={at:j.access_token,rt:j.refresh_token,exp:j.expires_at||Math.floor(Date.now()/1000)+j.expires_in,uid:j.user.id,mail:j.user.email};localStorage.setItem(SK,JSON.stringify(sess))};
const limpa=()=>{sess=null;try{localStorage.removeItem(SK)}catch(e){}};
async function token(){if(!sess)return null;if(sess.exp-60>Date.now()/1000)return sess.at;
 try{setSess(await req('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:sess.rt}}));return sess.at}catch(e){limpa();return null}}
const rest=async(p,o={})=>req('/rest/v1/'+p,{...o,tok:await token()});
async function todos(p){let r=[],o=0;for(;;){const a=await rest(p+(p.includes('?')?'&':'?')+'limit=1000&offset='+o);r=r.concat(a);if(a.length<1000)return r;o+=1000}}
const vazio=()=>({empresa:{nome:'',whatsapp:'',instagram:'',endereco:''},cfg:{dias:{},horas:{},abre:'09:00',fecha:'20:00',pausaIni:'00:00',pausaFim:'00:00',passo:40},barbeiros:[],servicos:[],ag:[],repasses:[]});
// Horário diferente em algum dia fica dentro de open_days.horas (ex.: {"6":{abre,fecha}}): não precisa mexer na estrutura do banco
const cfgDe=ss=>{const od=Object.assign({},ss.open_days||{}),hs=od.horas&&typeof od.horas=='object'?od.horas:{};delete od.horas;return{dias:od,horas:hs,abre:t5(ss.opens)||'09:00',fecha:t5(ss.closes)||'20:00',pausaIni:t5(ss.lunch_start)||'00:00',pausaFim:t5(ss.lunch_end)||'00:00',passo:40}};
// Horário de um dia da semana (0=dom ... 6=sáb): usa o horário padrão da loja; só os dias com horário diferente (c.horas) usam o próprio (sem pausa)
const aparelho=()=>{const u=navigator.userAgent||'',tp=navigator.maxTouchPoints||0;return /iPhone|iPod/.test(u)?'iphone':(/iPad/.test(u)||(/Macintosh/.test(u)&&tp>1))?'ipad':/Android/.test(u)?'android':/Windows/.test(u)?'windows':/Mac/.test(u)?'mac':/Linux/.test(u)?'linux':'outro'};
const hDia=(c,dow)=>{const h=(c.horas||{})[dow];return h&&h.abre&&h.fecha?{abre:h.abre,fecha:h.fecha,pausaIni:'00:00',pausaFim:'00:00'}:{abre:c.abre,fecha:c.fecha,pausaIni:c.pausaIni,pausaFim:c.pausaFim}};
const mapA=a=>({id:a.id,b:a.barber_id,s:a.service_id,sn:a.service_name,min:a.minutes,data:a.date,hora:t5(a.time),nome:a.client_name||(a.source=='avulso'?'Serviço avulso':''),tel:a.client_phone||'',status:a.status=='pendente'?'confirmado':a.status,avulso:a.source=='avulso'?1:0,site:a.source=='site'?1:0,valor:+a.price,por:sess&&a.created_by==sess.uid?sess.mail:'',tk:a.cancel_token});
const mapBl=x=>({id:x.id,b:x.barber_id,data:x.date,ini:t5(x.starts),fim:t5(x.ends),mot:x.reason||''});
const ordn=v=>v.sort_order==null?null:+v.sort_order,mapS=v=>({id:v.id,nome:v.name,min:v.minutes,valor:+v.price,ativo:v.active?1:0,cat:v.category||'',ord:ordn(v)}),ordena=l=>l.map((x,i)=>[x,i]).sort((a,b)=>((a[0].ord==null)-(b[0].ord==null))||((a[0].ord-b[0].ord)||0)||a[1]-b[1]).map(a=>a[0]),mapP=p=>({id:p.id,b:p.barber_id,data:p.paid_on,valor:+p.amount}),mapB=b=>({id:b.id,nome:b.name,dono:b.is_owner?1:0}),cl=o=>JSON.parse(JSON.stringify(o));
let S=vazio(),base=null,ctx={},fila=Promise.resolve(),pend=0;
window.D={aparelho,iso,m,hm,hDia,lojaId:()=>ctx.loja,
 siteGet:()=>rest('site_settings?loja_id=eq.'+ctx.loja+'&select=epoca,pix_tipo,pix_chave,taxa_cancelamento'),
 siteSet:(o)=>rest('site_settings?loja_id=eq.'+ctx.loja,{method:'PATCH',body:o}),
 mpPix:(acao,o={})=>fetch(window.SB.url+'/functions/v1/mp-pix',{method:'POST',headers:{apikey:window.SB.key,'Content-Type':'application/json'},body:JSON.stringify(Object.assign({acao:acao,dominio:location.hostname},o))}).then(r=>r.json()),
 // WhatsApp automático: fala com a Edge Function "whatsapp" (o token da Meta nunca passa pelo navegador depois de salvo)
 async mp(acao){const tk=await token();if(!tk)throw new Error('Entre de novo no painel.');const r=await fetch(SB.url+'/functions/v1/mp-vinculo',{method:'POST',headers:{'Content-Type':'application/json',apikey:SB.key,Authorization:'Bearer '+tk},body:JSON.stringify({acao,loja_id:ctx.loja})});return r.json()},
 async zap(action,body={}){const tk=await token();if(!tk)throw new Error('Entre de novo no painel.');let r;
  try{r=await fetch(SB.url+'/functions/v1/whatsapp',{method:'POST',headers:{'Content-Type':'application/json',apikey:SB.key,Authorization:'Bearer '+tk},body:JSON.stringify({action,...body}),signal:AbortSignal.timeout?AbortSignal.timeout(30000):undefined})}catch(e){throw new Error('Sem conexão com o servidor.')}
  const j=await r.json().catch(()=>null);if(!r.ok||!j||j.erro){if(window.ERR&&r.status!=404)ERR.log('whatsapp',(j&&j.erro)||'HTTP '+r.status,1);const e=new Error((j&&j.erro)||(r.status==404?'O serviço de WhatsApp ainda não foi instalado no Supabase (veja o LEIA-ME).':'Erro '+r.status));e.status=r.status;throw e}return j},

 // Avisos push: guarda/remove a assinatura deste aparelho (o banco liga ela ao usuário logado).
 // O tipo de aparelho (iphone, android, windows...) faz o banco manter 1 registro por celular: reinstalar o app não duplica mais o aviso.
 async pushSalva(sub){const j=sub.toJSON?sub.toJSON():sub,k=j.keys||{};
  try{await rest('rpc/push_salvar',{method:'POST',body:{p_endpoint:j.endpoint,p_p256dh:k.p256dh,p_auth:k.auth,p_device:aparelho()}})}
  catch(e){throw new Error(e.status==404||/push_salvar|schema cache/i.test(e.message)?'Falta rodar o SQL 10-avisos-push.sql no Supabase.':e.message)}},

 // ---- FOTO DO PROFISSIONAL ----
 // Iniciais (até 2) usadas quando o profissional não tem foto. Ex.: "Marcos Silva" -> MS
 ini:n=>String(n||'').trim().split(/\s+/).filter(w=>w&&!/^(de|da|do|dos|das|e)$/i.test(w)).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'•',
 // HTML do avatar: foto (se tiver) ou as iniciais. Só aceita foto no formato que o próprio sistema gera (data:image/jpeg;base64).
 av(b,cls){const c=cls||'av',f=b&&b.foto;
  return f&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(f)?`<img class="${c} ft" src="${f}" alt="" decoding="async">`:`<span class="${c}" aria-hidden="true">${D.esc(D.ini(b&&b.nome))}</span>`},
 // Recorta o centro (um pouco para cima, onde fica o rosto), reduz para 256x256 e converte em JPEG leve (menos de ~45 KB).
 reduz(file,lado=256){return new Promise((ok,no)=>{
  if(!file||!(/^image\//.test(file.type)||/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name||'')))return no(new Error('Escolha uma imagem (JPG ou PNG).'));
  const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{URL.revokeObjectURL(u);const w=im.naturalWidth,h=im.naturalHeight,s=Math.min(w,h);if(!s)return no(new Error('Imagem inválida.'));
   const c=document.createElement('canvas');c.width=c.height=lado;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,lado,lado);
   x.drawImage(im,(w-s)/2,(h-s)*.25,s,s,0,0,lado,lado);
   let q=.85,d=c.toDataURL('image/jpeg',q);while(d.length>60000&&q>.4){q-=.1;d=c.toDataURL('image/jpeg',q)}
   d.length>70000||d.indexOf('data:image/jpeg')!=0?no(new Error('Não consegui reduzir essa imagem. Tente outra foto.')):ok(d)};
  im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('Não consegui ler essa imagem. Tente uma foto JPG ou PNG.'))};im.src=u})},
 // Painel: grava (ou remove, com '') a foto de um profissional. O banco confere se a pessoa pode (dono: qualquer um; afiliado: só a própria).
 async salvaFoto(id,foto){try{await rest('rpc/set_barber_photo',{method:'POST',body:{p_barber:String(id),p_photo:foto||''}})}
  catch(e){throw new Error(e.status==404||/set_barber_photo|schema cache/i.test(e.message)?'Falta rodar o SQL 09-foto-profissional.sql no Supabase.':e.message)}
  const b=S.barbeiros.find(x=>x.id==id);if(b)b.foto=foto||'';if(base){const o=base.barbeiros.find(x=>x.id==id);if(o)o.foto=foto||''}},
 // Painel: bloquear horário de um profissional (folga, saída mais cedo). O site do cliente passa a tratar como ocupado.
 async bloquear(o){let r;try{r=await rest('blocks',{method:'POST',prefer:'return=representation',body:{loja_id:String(ctx.loja),barber_id:String(o.b),date:o.data,starts:o.ini,ends:o.fim,reason:o.mot||null}})}
  catch(e){throw new Error(e.status==404||/blocks|schema cache/i.test(e.message)?'Falta rodar o SQL 10-bloqueios.sql no Supabase.':e.message)}
  const x=mapBl(r[0]);(S.blocos=S.blocos||[]).push(x);return x},
 async desbloquear(id){await rest(`blocks?id=eq.${id}`,{method:'DELETE'});S.blocos=(S.blocos||[]).filter(x=>x.id!=id)},
 // Site do cliente: busca as fotos em segundo plano (função própria no banco, não mexe na public_store). Devolve true se algo mudou.
 async fotos(){if(this.painel||!ctx.loja)return false;let r;
  try{r=await req('/rest/v1/rpc/public_barber_photos',{method:'POST',body:{p_loja:String(ctx.loja)},ms:8000})}catch(e){return false}
  if(!Array.isArray(r))return false;const m={};r.forEach(x=>{if(x&&x.photo_url)m[x.id]=x.photo_url});let mud=false;
  S.barbeiros.forEach(b=>{const f=m[b.id]||'';if((b.foto||'')!==f){b.foto=f;mud=true}});
  try{localStorage.setItem('ag_fotos:'+location.hostname,JSON.stringify(m))}catch(e){}return mud},
 esc:s=>String(s).replace(/[&<>\"']/g,c=>'&#'+c.charCodeAt(0)+';'),
 wa:t=>{t=t.replace(/\D/g,'');return t.length<=11?'55'+t:t},
 load:()=>S,
 // 'ok' | 'fora' (fora do expediente/pausa) | 'ocupado'
 livre(s,b,data,ini,dur){const c=hDia(s.cfg,new Date(data+'T12:00').getDay()),e=ini+dur;
  if(ini<m(c.abre)||e>m(c.fecha)||(c.pausaIni!=c.pausaFim&&ini<m(c.pausaFim)&&e>m(c.pausaIni)))return'fora';
  return s.ag.some(x=>x.b==b&&x.data==data&&(x.status=='pendente'||x.status=='confirmado')&&ini<m(x.hora)+(x.min||(s.servicos.find(v=>v.id==x.s)||{min:40}).min)&&e>m(x.hora))?'ocupado':'ok'},
 ig:v=>String(v||'').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/[\/?#].*$/,'').replace(/^@+/,''),
 igUrl:h=>'https://instagram.com/'+h,
 mapa:e=>e.endereco&&e.endereco.trim()?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(e.endereco.trim()):(e.mapa||''),
 // Máscara de telefone: (84) 99999-9999. O +55 é acrescentado sozinho ao salvar/abrir o WhatsApp.
 maskTel(v){let d=String(v||'').replace(/\D/g,'');if(d.length>11&&d.startsWith('55'))d=d.slice(2);d=d.slice(0,11);
  if(d.length<3)return d.length?'('+d:'';const k=d.length>10?7:6;return'('+d.slice(0,2)+') '+d.slice(2,k)+(d.length>k?'-'+d.slice(k):'')},
 // Mensagem que o barbeiro manda ao cliente. Variáveis: {loja} {cliente} {barbeiro} {servico} {valor} {data} {hora} {status} {link}
 ZV:[['cliente','Cliente'],['loja','Loja'],['servico','Serviço'],['barbeiro','Barbeiro'],['valor','Valor'],['data','Data'],['hora','Hora'],['status','Situação'],['link','Link do pedido']],
 zapModelo:()=>'✂️ *NOVO AGENDAMENTO*\n━━━━━━━━━━━━━━━\n\nOlá! Acabei de agendar pelo site. 🙌\n\n👤 *Cliente:* {cliente}\n✂️ *Serviço:* {servico}\n💰 *Valor:* {valor}\n💈 *'+((window.Seg&&Seg.atual.Pro)||'Barbeiro')+':* {barbeiro}\n📅 *Data:* {data}\n🕒 *Horário:* {hora}\n\n━━━━━━━━━━━━━━━\n⚠️ _Precisa cancelar?_\nAcesse o link e libere o horário para outra pessoa:\n👉 {link}\n\n_Obrigado pela preferência!_ 💈',
 // Mensagem que o BARBEIRO manda ao cliente (iniciativa dele). Editável no painel > Meu site.
 zapModeloBarbeiro:()=>'👋 Oi, *{cliente}*!\nAqui é o *{barbeiro}*, da *{loja}*.\n\n⏰ Seu horário está chegando:\n*{data} às {hora}* · _{servico}_\n\nPor favor, chegue no horário. 🙏\n\nNão pode vir? Cancele por aqui para liberar a vaga:\n👉 {link}\n\n_Te espero!_ ✂️',
 zapFill:(t,v)=>String(t).replace(/\{(\w+)\}/g,(x,k)=>k in v?v[k]:x),
 ses:null,
 sessao(){return this.ses},
 async entrar(mail,pw){try{setSess(await req('/auth/v1/token?grant_type=password',{method:'POST',body:{email:String(mail||'').trim(),password:pw}}));return true}catch(e){if(e.status==400||e.status==401)return null;throw e}},
 async sair(){ // tira este aparelho dos avisos push da conta que está saindo (não trava a saída se falhar)
  try{const tk=sess&&sess.at,sw=navigator.serviceWorker;if(tk&&sw&&sw.ready){const r=await Promise.race([sw.ready,new Promise((_,no)=>setTimeout(no,1500))]),s=await r.pushManager.getSubscription();if(s)await req('/rest/v1/rpc/push_remover',{method:'POST',tok:tk,body:{p_endpoint:s.endpoint},ms:4000})}}catch(e){}
  limpa()},
 async init(tipo){
  if(tipo=='dev'||tipo=='cancelar')return true;
  if(tipo=='cliente'){
   // Abre NA HORA com os dados da última visita (guardados neste aparelho) e atualiza em segundo plano.
   // Sem cópia guardada: tenta até 3 vezes (8 s cada) antes de avisar.
   const CK='ag_loja2:'+location.hostname;let j=null,vel=0;
   try{const c=JSON.parse(localStorage.getItem(CK));if(c&&c.j&&c.j.barbers&&c.j.barbers.length){j=c.j;vel=1}}catch(e){}
   const busca=async n=>{let f=null;for(let i=0;i<n;i++){try{return await req('/rest/v1/rpc/public_store',{method:'POST',body:{p_domain:location.hostname},ms:8000})}catch(e){f=e;await new Promise(r=>setTimeout(r,400*(i+1)))}}throw f};
   const guarda=x=>{try{if(x&&x.barbers&&x.barbers.length)localStorage.setItem(CK,JSON.stringify({j:x,t:Date.now()}))}catch(e){}};
   // Loja excluída (ou sem profissionais) no servidor: apaga a cópia guardada neste aparelho e recarrega, para o site parar de mostrar os dados antigos.
   // Se for só falta de internet (erro), mantém a cópia e continua abrindo na hora.
   const esquece=()=>{try{['ag_loja2:','ag_seg:','ag_cor:','ag_fotos:'].forEach(k=>localStorage.removeItem(k+location.hostname))}catch(e){}};
   if(vel){busca(2).then(x=>{if(x&&x.barbers&&x.barbers.length)return guarda(x);esquece();location.reload()}).catch(()=>{})}
   else{try{j=await busca(3)}catch(e){const er=new Error(e.message);er.rede=1;throw er}guarda(j)}
   if(!j||!j.barbers||!j.barbers.length){esquece();document.body.innerHTML='<div style="padding:48px 20px;text-align:center;font-family:sans-serif"><p>Este site não está disponível no momento.</p><p style="margin-top:18px;font-size:.9rem"><a href="painel.html" style="color:inherit">Sou o dono da loja</a></p></div>';return false}
   ctx={loja:j.id};S=vazio();S.empresa={nome:j.name,whatsapp:j.whatsapp||'',instagram:j.instagram||'',endereco:j.address||'',logo:j.logo_url||'',banner:j.banner_url||'',intro:j.intro_path?SB.url+'/storage/v1/object/public/store-assets/'+j.intro_path:'',dev:j.developer_name||'',devwa:j.developer_whatsapp||'',msg:j.whatsapp_msg||'',cor:j.accent||undefined,segmento:j.segment||j.segmento||(()=>{try{return localStorage.getItem('ag_seg:'+location.hostname)||''}catch(e){return''}})()};S.cfg=cfgDe(j);
   // mensagem personalizada do WhatsApp: busca em segundo plano (não trava mais a abertura do site)
   const E0=S.empresa;this.msgP=fetch(SB.central,{method:'POST',headers:{'Content-Type':'application/json',apikey:SB.key},body:JSON.stringify({action:'public_msg',domain:location.hostname}),signal:AbortSignal.timeout?AbortSignal.timeout(5000):undefined}).then(r=>r.json()).then(m=>{if(m&&m.msg)E0.msg=m.msg;if(m&&m.accent!==undefined)E0.cor=m.accent||'';if(m&&m.segment){E0.segmento=m.segment;try{localStorage.setItem('ag_seg:'+location.hostname,m.segment)}catch(e){}}}).catch(()=>{});
   let fc={};try{fc=JSON.parse(localStorage.getItem('ag_fotos:'+location.hostname))||{}}catch(e){}
   S.barbeiros=j.barbers.map(b=>({id:b.id,nome:b.name,foto:b.photo_url||fc[b.id]||''}));this.tf=Date.now();S.servicos=ordena(j.services.map(v=>({id:v.id,nome:v.name,min:v.minutes,valor:+v.price,ativo:1,cat:v.category||'',ord:ordn(v)})));return true}
  // painel
  const tok=await token();if(!tok){this.ses=null;return true}
  // A loja do painel é a do ENDEREÇO (domínio) em que o painel está aberto. Antes pegava a primeira loja da conta, e quem tem acesso
  // a mais de uma loja (ex.: dono do modelo e de um cliente) via os dados de outra loja.
  let dom=null;try{const pj=await req('/rest/v1/rpc/public_store',{method:'POST',body:{p_domain:location.hostname},ms:8000});dom=pj&&pj.id||null}catch(e){}
  let so=[];try{so=await rest('store_owners?select=store_id,role,barber_id'+(dom?'&store_id=eq.'+dom:'')+'&limit=1')}catch(e){limpa();this.ses=null;return true}
  if(!so.length){this.ses={mail:sess.mail,tipo:'afiliado',b:null,loja:{ativa:true},outraLoja:dom?1:0};return true}
  const L=so[0].store_id,q=t=>`${t}${t.includes('?')?'&':'?'}`;
  const[st,ss,bs,sv,ap,pg]=await Promise.all([rest(`stores?id=eq.${L}&select=id,name,active`),rest(`site_settings?loja_id=eq.${L}&select=*`),
   rest(`barbers?loja_id=eq.${L}&active=eq.true&select=id,name,is_owner&order=is_owner.desc,name`),todos(`services?loja_id=eq.${L}&select=*&order=created_at`),
   todos(`appointments?loja_id=eq.${L}&select=*&order=date,time`),todos(`payouts?loja_id=eq.${L}&select=*&order=created_at`)]);
  const o=ss[0]||{};S=vazio();S.empresa={nome:o.store_name||(st[0]||{}).name||'',whatsapp:o.whatsapp||'',instagram:o.instagram||'',endereco:o.address||'',msg:o.whatsapp_msg||'',bmsg:o.barber_msg||'',logo:o.logo_url||''};
  // tipo de negócio e cor da loja (o painel também muda de cor conforme a loja). Se as colunas ainda não existem, segue com o padrão.
  {let sg=[];try{sg=await rest(`stores?id=eq.${L}&select=segment,accent`)}catch(e){try{sg=await rest(`stores?id=eq.${L}&select=segment`)}catch(e2){}}const g0=sg[0]||{};S.empresa.segmento=g0.segment||'';S.empresa.cor=g0.accent||undefined}
  try{let tt;try{tt=await rest(`stores?id=eq.${L}&select=trial_until,plan_until`)}catch(e){tt=await rest(`stores?id=eq.${L}&select=trial_until`)}S.empresa.teste=(tt[0]||{}).trial_until||'';S.empresa.venc=(tt[0]||{}).plan_until||''}catch(e){}S.empresa.devwa=o.developer_whatsapp||'';
  S.cfg=cfgDe(o);S.cfg.repasse=o.payout_percent!=null?+o.payout_percent:50;
  S.barbeiros=bs.map(b=>({id:b.id,nome:b.name,dono:b.is_owner?1:0}));
  try{const fp=await rest(`barbers?loja_id=eq.${L}&active=eq.true&select=id,photo_url`);fp.forEach(x=>{const b=S.barbeiros.find(z=>z.id==x.id);if(b)b.foto=x.photo_url||''})}catch(e){}  // sem o SQL 09 a coluna não existe: segue sem foto
  try{S.blocos=(await rest(`blocks?loja_id=eq.${L}&date=gte.${iso(new Date())}&select=*&order=date,starts`)).map(mapBl)}catch(e){S.blocos=[]}  // sem o SQL 10 a tabela não existe: segue sem bloqueios
  S.servicos=ordena(sv.map(mapS));
  S.ag=ap.map(mapA);
  const pend=ap.filter(a=>a.status=='pendente');S.ag.forEach(a=>{if(a.status=='pendente')a.status='confirmado'});
  pend.forEach(a=>rest(`appointments?id=eq.${a.id}`,{method:'PATCH',body:{status:'confirmado'}}).catch(()=>{}));
  S.repasses=pg.map(p=>({id:p.id,b:p.barber_id,data:p.paid_on,valor:+p.amount}));
  const me=so[0];ctx={loja:L,papel:me.role,uid:sess.uid};
  this.ses={mail:sess.mail,tipo:me.role,b:me.barber_id,loja:{ativa:!!(st[0]&&st[0].active)}};
  base=JSON.parse(JSON.stringify(S));this.painel=true;return true},
 // ---- área do cliente (link de cancelamento) ----
 cancelInfo:t=>req('/rest/v1/rpc/public_appointment',{method:'POST',body:{p_token:t}}),
 cancelar:t=>req('/rest/v1/rpc/cancel_appointment',{method:'POST',body:{p_token:t}}),
 // ---- site do cliente ----
 async busy(date){const[j,bl]=await Promise.all([req('/rest/v1/rpc/public_busy',{method:'POST',body:{p_loja:ctx.loja,p_date:date}}),req('/rest/v1/rpc/public_blocks',{method:'POST',body:{p_loja:String(ctx.loja),p_date:date},ms:8000}).catch(()=>[])]);
  // bloqueios do profissional entram como horário ocupado
  S.ag=S.ag.filter(x=>x.data!=date).concat((j||[]).map(x=>({b:x.barber_id,data:date,hora:t5(x.starts),min:x.minutes,status:'confirmado'})),(Array.isArray(bl)?bl:[]).map(x=>({b:x.barber_id,data:date,hora:t5(x.starts),min:Math.max(5,m(t5(x.ends))-m(t5(x.starts))),status:'confirmado'})))},
 async agendar(b,s,data,hora,nome,tel){return req('/rest/v1/rpc/book_appointment',{method:'POST',body:{p_loja:ctx.loja,p_barber:b,p_service:s,p_date:data,p_time:hora,p_name:nome,p_phone:tel}})},
 // ---- painel: grava só o que mudou (o RLS do banco decide o que cada acesso pode) ----
 save(s){if(!this.painel)return;pend++;fila=fila.then(()=>sync(s)).catch(e=>{this.onerr&&this.onerr(e.message)}).then(()=>{pend--})},
 // ---- site do cliente: confere a loja de tempos em tempos (serviços, profissionais e horários novos aparecem sozinhos) ----
 async atualiza(){if(this.painel||!ctx.loja)return 0;let j;
  try{j=await req('/rest/v1/rpc/public_store',{method:'POST',body:{p_domain:location.hostname},ms:8000})}catch(e){return 0}
  if(!j||!j.barbers||!j.barbers.length)return 0;
  try{localStorage.setItem('ag_loja2:'+location.hostname,JSON.stringify({j,t:Date.now()}))}catch(e){}
  const sv=ordena(j.services.map(v=>({id:v.id,nome:v.name,min:v.minutes,valor:+v.price,ativo:1,cat:v.category||'',ord:ordn(v)}))),bb=j.barbers.map(b=>({id:b.id,nome:b.name,foto:(S.barbeiros.find(z=>z.id==b.id)||{}).foto||''})),cf=cfgDe(j);
  const sg=o=>JSON.stringify(o),sc=c=>sg([[0,1,2,3,4,5,6].map(i=>c.dias[i]?1:0),c.abre,c.fecha,c.pausaIni,c.pausaFim,c.horas||{}]);
  let mud=0;
  if(sg(sv.map(x=>[x.id,x.nome,+x.min,x.valor,x.cat||'']))!=sg(S.servicos.map(x=>[x.id,x.nome,+x.min,x.valor,x.cat||'']))){S.servicos=sv;mud=1}
  if(sg(bb.map(b=>({id:b.id,nome:b.nome})))!=sg(S.barbeiros.map(b=>({id:b.id,nome:b.nome})))){S.barbeiros=bb;mud=1}
  if(sc(cf)!=sc(S.cfg)){Object.assign(S.cfg,cf);mud=1}
  // fotos: confere no máximo 1 vez por minuto (são imagens pequenas, mas não precisa a cada tique)
  if(Date.now()-(this.tf||0)>60000){this.tf=Date.now();if(await this.fotos())mud=1}
  return mud},
 // ---- painel: atualiza em TEMPO REAL (agendamentos, cortes, pagamentos, serviços, horários e equipe) ----
 // O Realtime do Supabase avisa na hora; por segurança o painel também confere o banco (5 s, ou 20 s quando o Realtime está todo ligado).
 // fn recebe {novos,mud,cortes,pagos,desf,ag,pg,sv,cfg,bb}: listas do que chegou e marcas do que mudou.
 escuta(fn,ms=5000){if(!this.painel||!ctx.loja)return;const L=ctx.loja;let busy=0,again=0,rtOk=0;
  const sujo=()=>pend||S.ag.some(x=>!UUID.test(x.id))||S.repasses.some(x=>!UUID.test(x.id))||S.servicos.some(x=>!UUID.test(x.id));
  const ok=p=>p.catch(()=>null),sg=o=>JSON.stringify(o);
  const tic=async()=>{if(busy){again=1;return}if(sujo())return;busy=1;
   try{const ont=new Date();ont.setDate(ont.getDate()-1);
    const[rows,pgs,svs,sts,bs]=await Promise.all([ok(todos(`appointments?loja_id=eq.${L}&date=gte.${iso(ont)}&select=*&order=date,time`)),ok(todos(`payouts?loja_id=eq.${L}&select=*&order=created_at`)),
     ok(todos(`services?loja_id=eq.${L}&select=*&order=created_at`)),ok(rest(`site_settings?loja_id=eq.${L}&select=*`)),ok(rest(`barbers?loja_id=eq.${L}&active=eq.true&select=id,name,is_owner&order=is_owner.desc,name`))]);
    if(sujo())return;
    const ev={novos:[],mud:[],cortes:[],pagos:[],desf:[],ag:0,pg:0,sv:0,cfg:0,bb:0};
    // agendamentos e cortes
    if(rows)for(const r of rows){const a=mapA(r),o=S.ag.find(x=>x.id==a.id);
     if(!o){S.ag.push(a);base.ag.push(cl(a));ev.ag=1;
      if(a.site&&a.status!='cancelado')ev.novos.push(a);else if(a.avulso&&a.status=='confirmado'&&!a.por)ev.cortes.push(a)}
     else{const ob=base.ag.find(x=>x.id==a.id);if(!ob)continue;
      if(o.status==ob.status&&o.status!=a.status){o.status=ob.status=a.status;ev.ag=1;if(a.site&&a.status=='cancelado')ev.mud.push(a)}
      else if(o.valor==ob.valor&&o.valor!=a.valor){o.valor=ob.valor=a.valor;ev.ag=1}}}
    // pagamentos (repasses)
    if(pgs){const n=pgs.map(mapP),ids=new Set(n.map(p=>p.id));
     if(n.length!=S.repasses.length||n.some(p=>!S.repasses.some(r=>r.id==p.id))){
      n.filter(p=>!S.repasses.some(r=>r.id==p.id)).forEach(p=>ev.pagos.push(p));S.repasses.filter(r=>!ids.has(r.id)).forEach(r=>ev.desf.push(r));
      S.repasses=n;base.repasses=cl(n);ev.pg=1}}
    // serviços
    if(svs){const n=ordena(svs.map(mapS)),f=l=>sg(l.map(x=>[x.id,x.nome,+x.min,+x.valor,+x.ativo,x.cat||'']));if(f(n)!=f(S.servicos)){S.servicos=n;base.servicos=cl(n);ev.sv=1}}
    // equipe
    if(bs){const n=bs.map(mapB),f=l=>sg(l.map(x=>[x.id,x.nome,+x.dono]));if(f(n)!=f(S.barbeiros)){n.forEach(x=>{const o=S.barbeiros.find(z=>z.id==x.id);if(o&&o.foto)x.foto=o.foto});S.barbeiros=n;base.barbeiros=cl(n);ev.bb=1}}
    // horários (inclui domingo) e dados do site
    if(sts&&sts[0]){const o=sts[0],cf=cfgDe(o);cf.repasse=o.payout_percent!=null?+o.payout_percent:50;
     const dd=c=>sg([[0,1,2,3,4,5,6].map(i=>c.dias[i]?1:0),c.abre,c.fecha,c.pausaIni,c.pausaFim,c.repasse,c.horas||{}]);
     const em={nome:o.store_name||S.empresa.nome,whatsapp:o.whatsapp||'',instagram:o.instagram||'',endereco:o.address||'',msg:o.whatsapp_msg||'',bmsg:o.barber_msg||'',logo:o.logo_url||''};
     const ee=e=>sg([e.nome,e.whatsapp,e.instagram,e.endereco,e.msg,e.bmsg]);
     if(dd(cf)!=dd(S.cfg)||ee(em)!=ee(S.empresa)){Object.assign(S.cfg,cf);Object.assign(S.empresa,em);base.cfg=cl(S.cfg);base.empresa=cl(S.empresa);ev.cfg=1}}
    if(ev.ag||ev.pg||ev.sv||ev.cfg||ev.bb)fn(ev)}catch(e){}finally{busy=0;if(again){again=0;setTimeout(tic,250)}}};
  const laco=()=>{setTimeout(()=>{tic();laco()},rtOk>=5?20000:ms)};laco();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)tic()});addEventListener('focus',tic);addEventListener('online',tic);
  // Tempo real: um canal por tabela (se uma tabela não estiver ligada no Realtime, as outras continuam; a conferência acima cobre o resto)
  const TB=['appointments','payouts','services','site_settings','barbers'];let ws,hb,rec,rf=0;
  const liga=async()=>{try{const tk=await token();if(!tk)return;ws=new WebSocket(SB.url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+SB.key+'&vsn=1.0.0');const w=ws;rtOk=0;
   const env=(t,e,p)=>w.readyState==1&&w.send(JSON.stringify({topic:t,event:e,payload:p,ref:String(++rf)}));
   w.onopen=()=>{TB.forEach(t=>env('realtime:rt-'+t,'phx_join',{config:{postgres_changes:[{event:'*',schema:'public',table:t,filter:'loja_id=eq.'+L}]},access_token:tk}));hb=setInterval(()=>env('phoenix','heartbeat',{}),25000);
    rec=setTimeout(()=>{try{w.close()}catch(x){}},50*60000)};  // renova a conexão com o login novo antes de expirar
   w.onmessage=e=>{try{const m=JSON.parse(e.data);if(m.event=='postgres_changes')tic();else if(m.event=='phx_reply'&&m.payload&&m.payload.status=='ok'&&String(m.topic).startsWith('realtime:rt-'))rtOk++;else if(m.event=='phx_error')rtOk=Math.max(0,rtOk-1)}catch(x){}};
   w.onclose=()=>{clearInterval(hb);clearTimeout(rec);rtOk=0;setTimeout(liga,4000)};w.onerror=()=>{try{w.close()}catch(x){}}}catch(x){setTimeout(liga,8000)}};liga()}};
async function sync(s){const L=ctx.loja,dono=ctx.papel=='dono',ids={};let troca=0;
 const nulo=h=>h&&h!='00:00'?h:null;
 if(dono&&JSON.stringify([s.empresa,s.cfg])!=JSON.stringify([base.empresa,base.cfg])){const E=s.empresa,c=s.cfg,l=nulo(c.pausaIni)&&nulo(c.pausaFim);
  await rest(`site_settings?loja_id=eq.${L}`,{method:'PATCH',body:{store_name:E.nome,whatsapp:E.whatsapp||null,instagram:E.instagram||null,address:E.endereco||null,open_days:Object.assign({},c.dias,{horas:c.horas||{}}),opens:c.abre,closes:c.fecha,lunch_start:l?c.pausaIni:null,lunch_end:l?c.pausaFim:null,payout_percent:c.repasse!=null?c.repasse:50}})}
 // se a coluna "category" ainda não existe no banco (falta o SQL 07), salva o resto e avisa
 const comCat=async(f,body)=>{try{return await f(body)}catch(e){if(body.category===undefined&&body.sort_order===undefined)throw e;const{category,sort_order,...b2}=body;D.onerr&&D.onerr((body.sort_order!==undefined?'A ordem dos serviços não foi salva: rode o SQL 08-ordem-servico.sql no Supabase.':'Categoria não salva: rode o SQL 07-categoria-servico.sql no Supabase.'));return await f(b2)}};
 if(dono)for(const[i,x]of s.servicos.entries()){const body={name:x.nome,minutes:x.min,price:x.valor,active:!!x.ativo,sort_order:i+1},cat=(x.cat||'').trim();x.ord=i+1;
  if(!UUID.test(x.id)){if(cat)body.category=cat;const r=await comCat(b=>rest('services',{method:'POST',body:{loja_id:L,...b},prefer:'return=representation'}),body);ids[x.id]=r[0].id;x.id=r[0].id;troca=1}
  else{const o=base.servicos.find(y=>y.id==x.id);if(o&&JSON.stringify(o)!=JSON.stringify(x)){if((o.cat||'')!=cat)body.category=cat||null;if(o.ord===x.ord)delete body.sort_order;await comCat(b=>rest(`services?id=eq.${x.id}`,{method:'PATCH',body:b}),body)}}}
 if(dono)for(const o of base.servicos.slice())if(UUID.test(o.id)&&!s.servicos.some(x=>x.id==o.id)){
  let apagou=false;try{const r=await rest(`services?id=eq.${o.id}&loja_id=eq.${L}`,{method:'DELETE',prefer:'return=representation'});apagou=Array.isArray(r)&&r.length>0}catch(e){}
  if(!apagou){ // o banco não deixou apagar (ex.: falta rodar o SQL 05): desativa para sair do site e avisa
   try{await rest(`services?id=eq.${o.id}&loja_id=eq.${L}`,{method:'PATCH',body:{active:false}})}catch(e){}
   s.servicos.push({...o,ativo:0});troca=1;D.onerr&&D.onerr('Não consegui apagar "'+o.nome+'" no banco; ele foi desativado. Rode o SQL 05-excluir-servico.sql no Supabase.')}}
 for(const a of s.ag){if(ids[a.s])a.s=ids[a.s];
  if(!UUID.test(a.id)){const v=s.servicos.find(y=>y.id==a.s);
   const r=await rest('appointments',{method:'POST',prefer:'return=representation',body:{loja_id:L,barber_id:a.b,service_id:v?v.id:null,service_name:a.sn||(v?v.nome:'Corte'),minutes:a.min||(v?v.min:40),price:+a.valor||0,date:a.data,time:a.hora,client_name:'',client_phone:'',status:'confirmado',source:'avulso',created_by:ctx.uid}});
   a.id=r[0].id;troca=1}
  else{const o=base.ag.find(y=>y.id==a.id);if(o&&(o.status!=a.status||o.valor!=a.valor))await rest(`appointments?id=eq.${a.id}`,{method:'PATCH',body:{status:a.status,price:+a.valor||0}})}}
 if(dono){for(const r of s.repasses)if(!UUID.test(r.id)){const q=await rest('payouts',{method:'POST',prefer:'return=representation',body:{loja_id:L,barber_id:r.b,paid_on:r.data,amount:r.valor}});r.id=q[0].id;troca=1}
  for(const o of base.repasses)if(!s.repasses.some(r=>r.id==o.id))await rest(`payouts?id=eq.${o.id}`,{method:'DELETE'})}
 if(dono&&(s.empresa.bmsg||'')!=(base.empresa.bmsg||'')){try{await rest(`site_settings?loja_id=eq.${L}`,{method:'PATCH',body:{barber_msg:s.empresa.bmsg||null}})}catch(e){D.onerr&&D.onerr('Mensagem do barbeiro não salva: falta rodar o SQL no Supabase.')}}
 base=JSON.parse(JSON.stringify(s));if(troca&&D.onsync)D.onsync()}
})();
