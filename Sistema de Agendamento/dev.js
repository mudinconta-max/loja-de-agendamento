/* CENTRAL DEV - PRÉVIA VISUAL. Os dados ficam no localStorage só para você avaliar o visual.
   Na etapa do banco: lojas/domínios/donos/identidade/senha vão para o Supabase (função DEV + RLS por loja_id).
   INI abaixo é a senha SÓ DA PRÉVIA; no banco ela sai do código. */
(()=>{const $=q=>document.querySelector(q),esc=D.esc,K='ag_dev_v1',INI='dev123';
const sha=async s=>{try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return s}};
let d=D.devLoad(),rs=0;
let sel=d.lojas[0]&&d.lojas[0].id,ed=0,novo=0,tent=0,bloq=0;const L=()=>d.lojas.find(x=>x.id==sel);
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2400)};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(d))}catch(e){toast('Imagem pesada demais para guardar na prévia')}};
const ic=n=>`<svg class="ic"><use href="#i-${n}"/></svg>`,bt=(n,t,c,a)=>`<button type="button" class="btn sm ${c}" ${a}>${ic(n)}${t}</button>`;
// Seções que se ocultam/mostram (o estado fica salvo no navegador). Padrão: só "Lojas" aberta, para a tela ficar limpa.
const oc=(()=>{try{return JSON.parse(localStorage.getItem('ag_dev_oc'))}catch(e){}})()||{lojas:0,id:1,en:1,ac:1,ro:1,se:1},ocs=()=>{try{localStorage.setItem('ag_dev_oc',JSON.stringify(oc))}catch(e){}};
const head=(n,t,s,k)=>`<div class="dvh${k?' tg':''}" ${k?`data-tg="${k}" role="button" tabindex="0" aria-expanded="${!oc[k]}"`:''}><span class="dvi">${ic(n)}</span><div><h2>${t}</h2><p>${s}</p></div>${k?`<span class="tgl">${oc[k]?'Mostrar':'Ocultar'}</span>`:''}</div>`;
const sb=(k,h)=>`<div class="sb" ${oc[k]?'hidden':''}>${h}</div>`,cc=k=>oc[k]?' fechado':'';
const ask=(t,p,ok,need)=>new Promise(r=>{const g=$('#dc'),i=$('#dci');$('#dct').textContent=t;$('#dcp').textContent=p;i.hidden=!need;i.value='';i.placeholder=need?'Digite: '+need:'';$('#dcok').textContent=ok;g.returnValue='';g.onclose=()=>r(g.returnValue=='ok'&&(!need||i.value.trim().toLowerCase()==need.toLowerCase()));g.showModal()});
const tm=$('#tema'),ti=()=>tm.querySelector('use').setAttribute('href',document.documentElement.dataset.tema=='light'?'#i-moon':'#i-sun');
tm.onclick=()=>{const t=document.documentElement.dataset.tema=='light'?'dark':'light';document.documentElement.dataset.tema=t;localStorage.setItem('ag_tema',t);ti();S.toque()};ti();S.liga();
$('#geye').onclick=()=>{const i=$('#gpw');i.type=i.type=='password'?'text':'password';i.focus();S.toque()};
$('#sair').onclick=()=>{S.toque();$('#app').hidden=true;$('#sair').hidden=true;$('#gate').hidden=false};
$('#gform').onsubmit=async e=>{e.preventDefault();const m=$('#gmsg'),b=$('#gbox'),fail=t=>{m.textContent=t;m.hidden=false;b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');S.erro()};
 if(Date.now()<bloq)return fail('Muitas tentativas. Aguarde '+Math.ceil((bloq-Date.now())/1000)+'s.');
 const p=$('#gpw').value,ok=d.pw?await sha(p)==d.pw:p==INI;
 if(!ok){if(++tent>=5){bloq=Date.now()+30000;tent=0}return fail('Senha DEV incorreta.')}
 tent=0;$('#gpw').value='';m.hidden=true;S.ok();$('#gate').hidden=true;$('#app').hidden=false;$('#sair').hidden=false;render()};
const card=x=>`<div class="dvst ${x.id==sel?'sel':''}"><div class="nm"><b>${esc(x.nome)}</b><span class="tag ${x.ativa?'confirmado':'pendente'}">${x.ativa?'Ativa':'Suspensa'}</span></div><div class="cnt">${esc(x.dom.join(' · '))}<br>${esc(x.mail)}</div><div class="dvact">${x.id==sel?'':bt('sli','Gerenciar','',`data-a="sel" data-id="${x.id}"`)}${bt('edit','Editar','',`data-a="ed" data-id="${x.id}"`)}${x.ativa?bt('pause','Suspender','',`data-a="sus" data-id="${x.id}"`):bt('resume','Reativar','',`data-a="rea" data-id="${x.id}"`)}${bt('trash','Excluir','del',`data-a="del" data-id="${x.id}"`)}</div></div>`;
const form=()=>{const x=d.lojas.find(z=>z.id==ed)||{nome:'',dom:[],mail:''};return`<form class="dvfm" id="fl"><label>Nome da loja<input id="fn" value="${esc(x.nome)}" placeholder="Ex.: Barbearia do João" required autocomplete="off"></label><label>Domínios (um por linha)<textarea id="fd" rows="2" placeholder="minhaloja.com.br" spellcheck="false">${esc(x.dom.join('\n'))}</textarea></label><label>E-mail do dono<input id="fm" type="email" value="${esc(x.mail)}" placeholder="dono@email.com" required autocomplete="off"></label>${ed?'':'<label>Senha inicial do dono<input id="fp" type="text" placeholder="Mínimo 6 caracteres" autocomplete="off"></label>'}<div class="msg w" id="fe" hidden></div><div class="dvact"><button class="btn gold" type="submit">${ed?'Salvar alterações':'Criar loja'}</button><button class="btn" type="button" data-a="cx">Cancelar</button></div></form>`};
const up=(k,t,tx)=>{const l=L();return`<div class="upb"><b>${t}</b><div class="prev">${l[k]?`<img src="${l[k]}" alt="">`:tx}</div><div class="dvact"><label class="btn sm">Escolher<input type="file" data-img="${k}" accept="image/png,image/jpeg,image/webp" hidden></label>${l[k]?bt('trash','Remover','del',`data-a="rm" data-k="${k}"`):''}</div></div>`};
// ---- Acessos ao painel (e-mail, senha e tipo: Dono ou Afiliado) ----
const nomeB=id=>{const b=D.load().barbeiros.find(x=>x.id==id);return b?b.nome:'—'};
const accHtml=l=>{const A=l.acessos,temDono=A.some(a=>a.tipo=='dono'),bs=D.load().barbeiros.filter(b=>!b.dono);
 return`<section class="card${cc('ac')}" id="acc">${head('key','Acessos ao painel · '+esc(l.nome),'O primeiro e-mail é o do dono (acesso total). Afiliado só registra os próprios cortes e vê o próprio lucro.','ac')}<div class="sb" ${oc.ac?'hidden':''}>
 <div class="acl">${A.map(a=>`<div class="aci"><div class="ai"><b>${esc(a.mail)}</b><small>${a.tipo=='dono'?'Acesso total à loja':'Barbeiro: '+esc(nomeB(a.b))+' · só os próprios cortes e lucro'}</small></div><span class="tag ${a.tipo=='dono'?'confirmado':'pendente'}">${a.tipo=='dono'?'Dono':'Afiliado'}</span><div class="dvact">${rs==a.id?'':bt('key','Senha','',`data-a="acpw" data-ac="${a.id}"`)}${bt('trash','Excluir','del',`data-a="acdel" data-ac="${a.id}"`)}</div>${rs==a.id?`<form class="dvfm acf" id="fk" data-ac="${a.id}"><label>Nova senha (mínimo 6)<input id="kp" type="text" minlength="6" autocomplete="off" required></label><div class="dvact"><button class="btn gold" type="submit">Salvar senha</button><button class="btn" type="button" data-a="acx">Cancelar</button></div></form>`:''}</div>`).join('')||'<p class="mut">Nenhum acesso.</p>'}</div>
 <form class="dvfm" id="fa"><b>Novo acesso</b><label>E-mail<input id="am" type="email" autocomplete="off" autocapitalize="none" required></label><label>Senha (mínimo 6)<input id="ap" type="text" minlength="6" autocomplete="off" required></label><label>Tipo de acesso<select id="at"><option value="dono" ${temDono?'':'selected'}>Dono · acesso total à loja</option><option value="afiliado" ${temDono?'selected':''}>Afiliado · só os próprios cortes e lucro</option></select></label><label id="alb" ${temDono?'':'hidden'}>Nome do barbeiro<input id="ab" list="abl" autocomplete="off" placeholder="Ex.: Gustavo"><datalist id="abl">${bs.map(b=>`<option value="${esc(b.nome)}">`).join('')}</datalist></label><div class="msg w" id="ae" hidden></div><button class="btn gold" type="submit">Adicionar acesso</button></form></div></section>`};
function render(){const at=d.lojas.filter(x=>x.ativa).length,l=L();
 $('#stats').innerHTML=[['Lojas',d.lojas.length],['Ativas',at],['Suspensas',d.lojas.length-at]].map(([a,b])=>`<div class="card"><span>${a}</span><b>${b}</b></div>`).join('');
 $('#lojas').classList.toggle('fechado',!!oc.lojas);$('#lojas').innerHTML=head('store','Lojas','Cada loja tem domínio, dono e status próprios.','lojas')+sb('lojas',(novo||ed?form():`<div class="dvtool">${bt('plus','Nova loja','gold','data-a="nova"')}</div>`)+(d.lojas.map(card).join('')||'<p class="mut">Nenhuma loja cadastrada.</p>'));
 $('#ident').innerHTML=(l?`<section class="card${cc('id')}">${head('img','Identidade visual · '+esc(l.nome),'Logo do topo e banner da página inicial. Controle exclusivo da Central DEV.','id')}${sb('id',`<div class="up2">${up('logo','Logo','Sem logo')}${up('banner','Banner (1920 x 600)','Sem banner')}</div>`)}</section>
 <section class="card${cc('en')}">${head('play','Logo da animação de entrada','PNG com fundo transparente. Aparece quando o cliente abre o site.','en')}${sb('en',`<div class="up2">${up('entrada','Logo da entrada','Sem logo de entrada')}</div>`)}</section>
 ${accHtml(l)}
 <form class="card${cc('ro')}" id="fr">${head('foot','Rodapé','Nome e WhatsApp do "Desenvolvido por".','ro')}<div class="sb" ${oc.ro?'hidden':''}><div class="dvfm"><label>Nome<input id="rn" value="${esc(l.dev)}" autocomplete="off"></label><label>WhatsApp (só números)<input id="rw" inputmode="numeric" value="${esc(l.devwa)}" autocomplete="off"></label></div><button class="btn gold" type="submit">Salvar rodapé</button></div></form>`:'')+
 `<form class="card${cc('se')}" id="fs">${head('key','Senha DEV','Troque a senha de acesso a esta Central.','se')}<div class="sb" ${oc.se?'hidden':''}><div class="dvfm"><label>Nova senha (mínimo 8 caracteres)<input id="s1" type="password" minlength="8" autocomplete="new-password" required></label><label>Repita a nova senha<input id="s2" type="password" minlength="8" autocomplete="new-password" required></label></div><button class="btn gold" type="submit">Trocar senha DEV</button></div></form>`}
const fix=(r,m)=>{const e=$('#fe');e.textContent=m;e.hidden=false;S.erro()};
const tgl=h=>{const k=h.dataset.tg;oc[k]=oc[k]?0:1;ocs();const c=h.closest('.card'),b=c.querySelector(':scope>.sb');c.classList.toggle('fechado',!!oc[k]);if(b)b.hidden=!!oc[k];h.setAttribute('aria-expanded',!oc[k]);h.querySelector('.tgl').textContent=oc[k]?'Mostrar':'Ocultar';S.toque()};
document.addEventListener('click',e=>{const h=e.target.closest('[data-tg]');if(h)return tgl(h);const a=e.target.closest('[data-tgall]');if(a){const v=+a.dataset.tgall;['lojas','id','en','ac','ro','se'].forEach(k=>oc[k]=v);ocs();render();S.toque()}});
document.addEventListener('keydown',e=>{const h=e.target.dataset&&e.target.dataset.tg?e.target:null;if(h&&(e.key=='Enter'||e.key==' ')){e.preventDefault();tgl(h)}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const g=b.dataset,x=d.lojas.find(z=>z.id==g.id);S.toque();
 if(g.a=='nova'){novo=1;ed=0;render();$('#fn').focus()}else if(g.a=='cx'){novo=ed=0;render()}else if(g.a=='ed'){ed=x.id;novo=0;render();$('#fn').scrollIntoView({block:'center',behavior:'smooth'})}
 else if(g.a=='sel'){sel=x.id;render()}
 else if(g.a=='acpw'){rs=+g.ac;render()}else if(g.a=='acx'){rs=0;render()}
 else if(g.a=='acdel'){const l=L(),a=l.acessos.find(z=>z.id==g.ac);if(!a)return;if(a.tipo=='dono'&&l.acessos.filter(z=>z.tipo=='dono').length<2)return toast('A loja precisa de pelo menos um dono');
  if(await ask('Excluir acesso','Excluir o acesso de "'+a.mail+'"? Essa pessoa não consegue mais entrar no painel. Os cortes dela continuam no histórico.','Excluir')){l.acessos=l.acessos.filter(z=>z!==a);save();render();toast('Acesso excluído')}}
 else if(g.a=='rm'){L()[g.k]='';save();render();toast('Imagem removida')}
 else if(g.a=='sus'){if(await ask('Suspender loja','Suspender "'+x.nome+'"? O site dela deixa de abrir e o painel do dono fica bloqueado até você reativar.','Suspender')){x.ativa=0;save();render();toast('Loja suspensa')}}
 else if(g.a=='rea'){x.ativa=1;save();render();S.ok();toast('Loja reativada')}
 else if(g.a=='del'){if(await ask('Excluir loja','Isso apaga "'+x.nome+'" com produtos, agendamentos e configurações. Não dá para desfazer. Digite o nome da loja para confirmar:','Excluir',x.nome)){d.lojas=d.lojas.filter(z=>z!==x);if(sel==x.id)sel=d.lojas[0]&&d.lojas[0].id;save();render();toast('Loja excluída')}else S.erro()}});
document.addEventListener('change',e=>{if(e.target.id=='at'){$('#alb').hidden=e.target.value!='afiliado';return}const i=e.target,k=i.dataset.img,f=i.files&&i.files[0];if(!k||!f)return;if(f.size>1.5e6){S.erro();return toast('Imagem acima de 1,5 MB')}const r=new FileReader();r.onload=()=>{L()[k]=r.result;save();render();S.ok();toast('Imagem salva')};r.readAsDataURL(f)});
document.addEventListener('submit',async e=>{const f=e.target.id;if(!['fl','fr','fs','fa','fk'].includes(f))return;e.preventDefault();
 if(f=='fl'){const n=$('#fn').value.trim(),dom=[...new Set($('#fd').value.split(/[\s,;]+/).map(z=>z.toLowerCase().replace(/^https?:\/\//,'').replace(/\/.*$/,'')).filter(Boolean))],m=$('#fm').value.trim(),p=$('#fp')?$('#fp').value:'';
  if(n.length<2)return fix(0,'Informe o nome da loja.');if(!dom.length)return fix(0,'Informe ao menos um domínio.');
  const dup=d.lojas.find(z=>z.id!=ed&&z.dom.some(q=>dom.includes(q)));if(dup)return fix(0,'Um domínio já pertence à loja "'+dup.nome+'".');
  if(!ed&&p.length<6)return fix(0,'A senha inicial do dono precisa de 6 ou mais caracteres.');if(!ed&&d.lojas.some(z=>z.acessos.some(a=>a.mail.toLowerCase()==m.toLowerCase())))return fix(0,'Esse e-mail já tem acesso.');
  if(ed){const lj=d.lojas.find(z=>z.id==ed),dn=lj.acessos.find(a=>a.tipo=='dono');if(dn&&dn.mail.toLowerCase()!=m.toLowerCase()&&d.lojas.some(z=>z.acessos.some(a=>a.mail.toLowerCase()==m.toLowerCase())))return fix(0,'Esse e-mail já tem acesso.');if(dn)dn.mail=m;Object.assign(lj,{nome:n,dom,mail:m})}else{const x={id:Date.now(),nome:n,dom,mail:m,ativa:1,logo:'',banner:'',entrada:'',dev:'',devwa:'',acessos:[{id:Date.now()+1,mail:m,pw:await sha(p),tipo:'dono'}]};d.lojas.push(x);sel=x.id}
  novo=ed=0;save();render();S.ok();toast('Loja salva')}
 if(f=='fa'){const l=L(),m=$('#am').value.trim().toLowerCase(),pw=$('#ap').value,t=$('#at').value,nb=$('#ab').value.trim(),er=x=>{$('#ae').textContent=x;$('#ae').hidden=false;S.erro()};
  if(!/^\S+@\S+\.\S+$/.test(m))return er('E-mail inválido.');
  if(d.lojas.some(z=>z.acessos.some(a=>a.mail.toLowerCase()==m)))return er('Esse e-mail já tem acesso.');
  if(pw.length<6)return er('A senha precisa de 6 ou mais caracteres.');
  let b=null;
  if(t=='afiliado'){if(nb.length<2)return er('Informe o nome do barbeiro.');const sd=D.load();let x=sd.barbeiros.find(z=>z.nome.toLowerCase()==nb.toLowerCase());
   if(x&&x.dono)return er('Esse barbeiro é o dono. Use o tipo Dono.');if(x&&l.acessos.some(a=>a.tipo=='afiliado'&&a.b==x.id))return er('Esse barbeiro já tem um acesso.');
   if(!x){x={id:Date.now(),nome:nb};sd.barbeiros.push(x);D.save(sd)}b=x.id}
  l.acessos.push({id:Date.now(),mail:m,pw:await sha(pw),tipo:t,b});save();render();S.ok();toast('Acesso criado')}
 if(f=='fk'){const l=L(),a=l.acessos.find(z=>z.id==e.target.dataset.ac),p=$('#kp').value;if(!a||p.length<6){S.erro();return toast('Mínimo de 6 caracteres')}a.pw=await sha(p);delete a.ini;rs=0;save();render();S.ok();toast('Senha alterada')}
 if(f=='fr'){const l=L();l.dev=$('#rn').value.trim();l.devwa=$('#rw').value.replace(/\D/g,'');save();S.ok();toast('Rodapé salvo')}
 if(f=='fs'){const a=$('#s1').value;if(a.length<8||a!=$('#s2').value){S.erro();return toast(a.length<8?'Mínimo de 8 caracteres':'As senhas não conferem')}d.pw=await sha(a);save();$('#s1').value=$('#s2').value='';S.ok();toast('Senha DEV alterada')}});
})();
