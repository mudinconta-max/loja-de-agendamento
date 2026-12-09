/* PAINEL - exige login (e-mail + senha criados na Central DEV).
   Dono: agenda, financeiro, serviços, horários e site da loja.
   Afiliado: só "Meus cortes" (registra o próprio corte e vê o próprio lucro). */
D.init('painel').then(()=>{const $=q=>document.querySelector(q),esc=D.esc,ses=D.sessao();
const bloqueio=!ses?'':!ses.loja.ativa?'Esta loja está suspensa. Fale com o suporte.':(ses.tipo!='dono'&&!D.load().barbeiros.some(b=>b.id==ses.b))?'Seu acesso não está ligado a um barbeiro. Fale com o suporte.':'';
if(!ses||bloqueio)return login(bloqueio);
const s=D.load(),main=$('#main'),c=s.cfg,E=s.empresa,dono=ses.tipo=='dono',me=ses.b;
document.body.classList.remove('sem');
const DL=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],ML=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
let dia=D.iso(new Date()),fb=dono?s.barbeiros[0].id:me,view='agenda';
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)};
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
const NAV=dono?[['agenda','cal','Agenda'],['financeiro','cash','Financeiro'],['servicos','tag','Serviços','e valores'],['horarios','clock','Horários','de atendimento'],['site','link','Meu site']]:[['cortes','cut','Meus cortes']];
const V={agenda,financeiro,servicos,horarios,site,cortes},PERM=Object.fromEntries(NAV.map(n=>[n[0],V[n[0]]]));
$('#nav').innerHTML=NAV.map(([v,i,t,e])=>`<a href="#${v}" data-v="${v}"><svg class="ic"><use href="#i-${i}"/></svg><span>${t}${e?`<em> ${e}</em>`:''}</span></a>`).join('');
$('#nav').hidden=NAV.length<2;$('#eu').textContent=ses.mail+' · '+(dono?'Dono':'Afiliado');$('#ldev').hidden=!dono;$('#sair').onclick=()=>{D.sair();location.reload()};
function go(){const h=location.hash.slice(1);view=PERM[h]?h:NAV[0][0];document.querySelectorAll('[data-v]').forEach(a=>a.classList.toggle('on',a.dataset.v==view));PERM[view]();scrollTo(0,0)}
addEventListener('hashchange',go);

function agenda(){const d=new Date(dia+'T12:00'),hoje=D.iso(new Date()),n=new Date(),am=n.getHours()*60+n.getMinutes();
 const mine=s.ag.filter(a=>a.b==fb&&a.data==dia&&(a.status=='pendente'||a.status=='confirmado')).sort((a,b)=>a.hora<b.hora?-1:1),
 prox=mine.find(a=>dia>hoje||(dia==hoje&&D.m(a.hora)>=am)),fat=mine.filter(feito).reduce((t,a)=>t+val(a),0);
 const row=a=>`<div class="ag"><time>${a.hora}</time><div><b>${esc(a.nome)}</b><small>${esc(svA(a).nome)} · ${brl(val(a))}</small></div><span class="tag ${a.avulso?'avulso':a.status}">${a.avulso?'Avulso':a.status=='confirmado'?'Confirmado':'Pendente'}</span><div class="acts">${a.tel?`<a class="btn sm wa" target="_blank" rel="noopener" href="https://wa.me/${D.wa(a.tel)}?text=${encodeURIComponent(zapMsg(a))}"><svg class="ic"><use href="#i-wa"/></svg>Mandar mensagem</a>`:''}${a.status=='pendente'?`<button class="btn sm" data-ac="confirmado" data-id="${a.id}">Confirmar</button><button class="btn sm" data-ac="recusado" data-id="${a.id}">Recusar</button>`:`<button class="btn sm" data-ac="cancelado" data-id="${a.id}">Cancelar</button>`}</div></div>`;
 main.innerHTML=`<div class="hd"><div><h1>${dia==hoje?'Agenda de hoje':'Agenda'}</h1><p class="mut">${DL[d.getDay()]}, ${d.getDate()} de ${ML[d.getMonth()]}</p></div><div class="ctl"><button class="btn sm" data-n="-1" aria-label="Dia anterior">‹</button><button class="btn sm" data-n="0">Hoje</button><button class="btn sm" data-n="1" aria-label="Próximo dia">›</button><input class="dp" type="date" id="pd" value="${dia}" aria-label="Escolher o dia"></div></div>
 <div class="ctl acn"><button class="btn gold" id="avulso">+ Corte avulso</button></div>
 <div class="tabs">${s.barbeiros.map(b=>`<button class="chip ${b.id==fb?'on':''}" data-fb="${b.id}">${esc(b.nome)}</button>`).join('')}</div>
 <div class="stats"><div class="card"><span>Agendados</span><b>${mine.length}</b></div><div class="card"><span>Próximo</span><b>${prox?prox.hora:'—'}</b></div><div class="card"><span>Faturado</span><b>${brl(fat)}</b></div></div>
 <div class="card"><h2>Agendamentos</h2>${mine.map(row).join('')||'<p class="mut">Sem atendimento neste dia.</p>'}</div>`}

function financeiro(){const P=pre(),at=k=>P[k][0]==per.de&&P[k][1]==per.ate,hoje=D.iso(new Date());
 const rows=s.barbeiros.map(b=>({b,...soma(b.id,per.de,per.ate)})),tot=rows.reduce((t,r)=>({n:t.n+r.n,v:t.v+r.v}),{n:0,v:0});
 const pg=[...s.repasses].sort((a,b)=>a.data<b.data?1:a.data>b.data?-1:b.id-a.id).slice(0,10),nb=id=>(s.barbeiros.find(x=>x.id==id)||{nome:'Barbeiro removido'}).nome;
 main.innerHTML=`<div class="hd"><div><h1>Financeiro</h1><p class="mut">Conta atendimentos confirmados que já terminaram e cortes avulsos.</p></div></div>
 <div class="card form"><div class="tabs" style="margin:0">${[['hoje','Hoje'],['sete','Últimos 7 dias'],['mes','Este mês']].map(([k,l])=>`<button class="chip ${at(k)?'on':''}" data-pr="${k}">${l}</button>`).join('')}</div>
 <div class="f2"><label>De<input type="date" id="fde" value="${per.de}" max="${hoje}"></label><label>Até<input type="date" id="fate" value="${per.ate}" max="${hoje}"></label></div></div>
 <div class="stats"><div class="card"><span>Faturamento</span><b>${brl(tot.v)}</b></div><div class="card"><span>Atendimentos</span><b>${tot.n}</b></div><div class="card"><span>Ticket médio</span><b>${tot.n?brl(tot.v/tot.n):'—'}</b></div></div>
 <div class="card" style="margin-bottom:16px"><h2>Por barbeiro</h2>${rows.map(r=>`<div class="rp"><div><b>${esc(r.b.nome)}</b><small>${r.n} atendimento${r.n==1?'':'s'}</small></div><div class="sd"><span>Faturou</span><b>${brl(r.v)}</b></div>${r.b.dono?'<div class="sd"><span>Dono</span><b>—</b></div>':`<div class="sd"><span>${REP()}%</span><b>${brl(com(r.v))}</b></div>`}</div>`).join('')}</div>
 <div class="card" style="margin-bottom:16px"><h2>Repasse de ${REP()}%</h2><p class="mut sm" style="margin-bottom:8px">Soma tudo o que cada barbeiro já faturou, menos o que você já pagou. Não depende do período acima.</p>${s.barbeiros.filter(b=>!b.dono).map(b=>{const g=soma(b.id),dev=com(g.v),pj=pago(b.id),sd=Math.round((dev-pj)*100)/100;return`<div class="rp"><div><b>${esc(b.nome)}</b><small>Devido ${brl(dev)} · Já pago ${brl(pj)}</small></div><div class="sd"><span>${sd<0?'Pago a mais':'A pagar'}</span><b>${brl(Math.abs(sd))}</b></div><button class="btn sm gold" data-pg="${b.id}">Registrar pagamento</button></div>`}).join('')||'<p class="mut">Nenhum afiliado cadastrado.</p>'}</div>
 <div class="card"><h2>Pagamentos registrados</h2>${pg.map(r=>`<div class="pgr"><span>${fd(r.data)}</span><span>${esc(nb(r.b))}</span><b>${brl(r.valor)}</b><button class="btn sm" data-undo="${r.id}">Desfazer</button></div>`).join('')||'<p class="mut">Nenhum pagamento registrado.</p>'}</div>`}

const SUG=['Corte','Barba','Corte + barba','Sobrancelha','Pezinho','Manicure','Pedicure','Hidratação'],TEMPOS=[15,20,30,40,60,90];
function servicos(){main.innerHTML=`<div class="hd"><div><h1>Serviços e valores</h1><p class="mut">O site atualiza sozinho. Desligue o botão para esconder um serviço.</p></div></div>
 <div class="card form"><h2>Adicionar serviço</h2>
 <label class="dl">Nome do serviço<input id="nn" placeholder="Ex.: Corte + barba" autocomplete="off" maxlength="40"></label>
 <div class="chips" aria-label="Sugestões de nome">${SUG.map(n=>`<button type="button" class="chip" data-sug="${esc(n)}">${esc(n)}</button>`).join('')}</div>
 <div class="f2"><label class="dl">Tempo do serviço (minutos)<input id="nm" type="number" inputmode="numeric" min="5" step="5" value="40"></label><label class="dl">Valor (R$)<input id="nv" type="number" inputmode="decimal" min="0" step="0.01" placeholder="Ex.: 65"></label></div>
 <div class="chips" aria-label="Tempos mais usados">${TEMPOS.map(x=>`<button type="button" class="chip" data-tm="${x}">${x} min</button>`).join('')}</div>
 <p class="mut sm">Para combinar serviços, escreva o nome junto (ex.: Corte + barba) e some os tempos (40 + 30 = 70 min).</p>
 <button class="btn gold" id="na">+ Adicionar serviço</button></div>
 <div class="card"><h2>Meus serviços</h2>${s.servicos.map(x=>`<div class="sv" data-id="${x.id}"><label class="sl nm">Serviço<input data-f="nome" value="${esc(x.nome)}" maxlength="40"></label><label class="sl">Min<input data-f="min" type="number" inputmode="numeric" min="5" step="5" value="${x.min}"></label><label class="sl">R$<input data-f="valor" type="number" inputmode="decimal" min="0" step="0.01" value="${x.valor}"></label><label class="sw sl"><span>Ativo</span><input type="checkbox" data-f="ativo" ${x.ativo?'checked':''}><i></i></label></div>`).join('')||'<p class="mut">Nenhum serviço ainda. Adicione o primeiro acima.</p>'}</div>`}

// Horário digitável (Brasília): "9" -> 09:00, "0900" -> 09:00, "1220" -> 12:20. null = inválido, '' = vazio
const pt=q=>{const d=String(q).replace(/\D/g,'');if(!d)return'';let h,m;
 if(d.length<=2){h=+d;m=0}else if(d.length==3){const um=+d[0]>2;h=um?+d[0]:+d.slice(0,2);m=um?+d.slice(1):+d.slice(2)*10}else{h=+d.slice(0,2);m=+d.slice(2,4)}
 return h<24&&m<60?D.hm(h*60+m):null};
const mk=q=>{const d=String(q).replace(/\D/g,'').slice(0,4);if(d.length<3)return d;const um=d.length==3&&+d[0]>2;return um?d[0]+':'+d.slice(1):d.slice(0,2)+':'+d.slice(2)};
function horarios(){const sp=c.pausaIni=='00:00'&&c.pausaFim=='00:00',ti=(id,v,ph)=>`<input class="th" id="${id}" type="text" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="${ph}" value="${v}">`;
 main.innerHTML=`<div class="hd"><div><h1>Horários de atendimento</h1><p class="mut">Define os dias e horas que aparecem no site.</p></div></div><div class="card form"><div class="dsem">${DL.map((n,i)=>`<label class="chip ${c.dias[i]?'on':''}"><input type="checkbox" data-d="${i}" ${c.dias[i]?'checked':''} hidden>${n.slice(0,3)}</label>`).join('')}</div>
 <div class="f2"><label>Abre às${ti('hab',c.abre,'Ex.: 09:00')}</label><label>Fecha às${ti('hfe',c.fecha,'Ex.: 20:00')}</label><label>Sai para o almoço às${ti('hpi',sp?'':c.pausaIni,'Ex.: 12:00')}</label><label>Volta do almoço às${ti('hpf',sp?'':c.pausaFim,'Ex.: 13:00')}</label></div>
 <p class="mut sm">Horário de Brasília, de 0 a 23 horas (8 da noite = 20). Digite só os números: 9 vira 09:00, 1220 vira 12:20. Sem almoço? Deixe os dois campos do almoço vazios.</p><p class="msg n" id="hres"></p><button class="btn gold" id="hsv">Salvar horários</button></div>`}
function salvaHor(){const v=i=>pt($('#'+i).value),ps=c.passo||40;if(['hab','hfe','hpi','hpf'].some(i=>v(i)===null))return toast('Horário inválido. Digite assim: 0900 ou 12:00');const ab=v('hab'),fe=v('hfe'),pi=v('hpi'),pf=v('hpf');
 if(!ab||!fe||D.m(ab)>=D.m(fe))return toast('"Abre" precisa ser antes de "Fecha"');if(!pi!=!pf)return toast('Preencha os dois horários do almoço ou deixe os dois vazios');if(pi&&pf&&(D.m(pi)>=D.m(pf)||D.m(pi)<D.m(ab)||D.m(pf)>D.m(fe)))return toast('Revise o horário do almoço: precisa estar entre abrir e fechar');
 main.querySelectorAll('[data-d]').forEach(i=>c.dias[i.dataset.d]=+i.checked);Object.assign(c,{abre:ab,fecha:fe,pausaIni:pi||'00:00',pausaFim:pf||'00:00',passo:ps});D.save(s);toast('Horários salvos')}

const bmSample=()=>({cliente:'Carlos Silva',loja:E.nome||'Sua loja',servico:'Corte',barbeiro:'Mathias',valor:'R$ 40,00',data:'Quinta, 11/12',hora:'14:30',status:'confirmado',link:location.origin+location.pathname.replace(/[^/]*$/,'')+'cancelar.html#a1b2c3d4'});
const bmPrev=t=>D.zapFill((t||'').trim()||D.zapModeloBarbeiro(),bmSample());
const bmCard=()=>`<div class="card form" id="bmc"><h2>Mensagem do barbeiro para o cliente</h2><p class="mut sm">É o texto que aparece quando o barbeiro toca em "Mandar mensagem" na agenda (ex.: avisar que o horário está perto). Toque em um dado para inserir onde está o cursor. Use *texto* para negrito. Em branco = mensagem padrão.</p><div class="dvchips">${D.ZV.map(([k,t])=>`<button type="button" class="dvchip" data-bv="${k}">${t}</button>`).join('')}</div><label>Mensagem<textarea id="bm" rows="8" maxlength="2000" spellcheck="false" placeholder="Em branco = mensagem padrão">${esc(E.bmsg||'')}</textarea></label><label>Prévia (exemplo)<pre class="dvprev" id="bmv">${esc(bmPrev(E.bmsg))}</pre></label><div class="dvact"><button class="btn gold" type="button" id="bms">Salvar mensagem</button><button class="btn" type="button" id="bmm">Inserir modelo</button><button class="btn" type="button" id="bmd">Usar padrão</button></div></div>`;
function site(){const url=location.href.replace(/painel\.html.*$/,'index.html');
 main.innerHTML=`<div class="hd"><div><h1>Link do meu site</h1><p class="mut">Envie este link aos clientes.</p></div></div><div class="card form"><div class="lk"><input id="lk" readonly value="${esc(url)}" aria-label="Link do site"><button class="btn gold" id="cp">Copiar</button></div><a class="btn" href="index.html" target="_blank">Abrir site</a></div>
 <div class="card form"><h2>Dados do site</h2><div class="f2">${[['nome','Nome da barbearia','Ex.: Barbearia do João',''],['whatsapp','WhatsApp (DDD + número)','Ex.: (84) 99999-9999','tel'],['instagram','Instagram (só o @)','Ex.: @suabarbearia',''],['endereco','Endereço (o mapa é gerado por ele)','Ex.: Rua das Flores, 123, Centro, Parnamirim – RN','wide']].map(([k,l,ph,x])=>`<label class="${x=='wide'?'wide':''}">${l}<input data-e="${k}" placeholder="${ph}" ${x=='tel'?'inputmode="tel"':''} ${k=='instagram'?'autocapitalize="none" autocorrect="off" spellcheck="false"':''} value="${esc(k=='instagram'?(D.ig(E.instagram)?'@'+D.ig(E.instagram):''):k=='whatsapp'?D.maskTel(E.whatsapp):E[k]||'')}"></label>`).join('')}</div>
 <p class="mut sm">Instagram: digite só o @, sem link. O botão "Ver localização" do site abre o Google Maps com o endereço acima, então escreva completo: rua, número, bairro e cidade.</p><button class="btn gold" id="esv">Salvar dados</button></div>${dono?bmCard():''}`}

main.onclick=e=>{const b=e.target.closest('button');if(!b)return;const g=b.dataset;
 if(g.n!=null){if(g.n=='0')dia=D.iso(new Date());else{const d=new Date(dia+'T12:00');d.setDate(d.getDate()+ +g.n);dia=D.iso(d)}return agenda()}
 if(g.fb){fb=g.fb;return agenda()}
 if(g.ac){const a=s.ag.find(x=>x.id==g.id);a.status=g.ac;if(g.ac=='confirmado'&&a.valor==null)a.valor=svA(a).valor||0;D.save(s);toast({confirmado:'Horário confirmado',recusado:'Horário recusado',cancelado:'Horário cancelado'}[g.ac]);return agenda()}
 if(b.id=='avulso')return abrirAv();
 if(g.pr){const p=pre()[g.pr];per={de:p[0],ate:p[1]};return view=='cortes'?cortes():financeiro()}
 if(g.reg){const x=s.servicos.find(z=>z.id==g.reg);if(!x)return;regSv=x.id;$('#dct').textContent='Registrar este corte?';$('#dcp').textContent=x.nome+' · '+brl(x.valor);return $('#dcf').showModal()}
 if(g.des){const a=s.ag.find(x=>x.id==g.des);if(a&&a.avulso&&a.b==me&&a.por==ses.mail&&a.data==D.iso(new Date())){a.status='cancelado';D.save(s);toast('Corte desfeito');cortes()}return}
 if(g.pg)return abrirPg(g.pg);
 if(g.undo){if(confirm('Desfazer este pagamento?')){s.repasses=s.repasses.filter(r=>r.id!=g.undo);D.save(s);toast('Pagamento removido');financeiro()}return}
 if(g.sug!=null){$('#nn').value=g.sug;$('#nv').focus();return}
 if(g.tm!=null){$('#nm').value=g.tm;return}
 if(b.id=='na'){const n=$('#nn').value.trim(),mn=+$('#nm').value,vl=+$('#nv').value;if(!n)return toast('Informe o nome do serviço');if(!(mn>=5))return toast('Informe o tempo em minutos');if($('#nv').value===''||vl<0)return toast('Informe o valor do serviço');s.servicos.push({id:Date.now(),nome:n,min:mn,valor:vl,ativo:1});D.save(s);toast('Serviço adicionado');return servicos()}
 if(b.id=='hsv')return salvaHor();
 if(g.bv){const t=$('#bm'),a=t.selectionStart||0,z=t.selectionEnd||0,x='{'+g.bv+'}';t.value=t.value.slice(0,a)+x+t.value.slice(z);t.focus();t.setSelectionRange(a+x.length,a+x.length);$('#bmv').textContent=bmPrev(t.value);return}
 if(b.id=='bms'){E.bmsg=$('#bm').value.trim();D.save(s);return toast('Mensagem salva')}
 if(b.id=='bmm'){$('#bm').value=D.zapModeloBarbeiro();$('#bmv').textContent=bmPrev($('#bm').value);return}
 if(b.id=='bmd'){E.bmsg='';D.save(s);$('#bm').value='';$('#bmv').textContent=bmPrev('');return toast('Mensagem padrão restaurada')}
 if(b.id=='cp'){$('#lk').select();navigator.clipboard&&navigator.clipboard.writeText($('#lk').value);return toast('Link copiado')}
 if(b.id=='esv'){const v={};main.querySelectorAll('[data-e]').forEach(i=>v[i.dataset.e]=i.value.trim());const ig=D.ig(v.instagram),w=v.whatsapp.replace(/\D/g,'');
  if(v.nome.length<2)return toast('Informe o nome da barbearia');if(w.length<10)return toast('WhatsApp inválido. Ex.: (84) 99999-9999');if(ig&&!/^[a-z0-9._]{1,30}$/i.test(ig))return toast('Instagram inválido. Digite só o @, ex.: @suabarbearia');
  v.whatsapp=D.wa(w);v.instagram=ig?'@'+ig:'';Object.assign(E,v);D.save(s);$('#en').textContent=E.nome;return toast('Dados salvos')}
 };
main.onchange=e=>{const t=e.target,r=t.closest('[data-id]');
 if(t.id=='pd'){if(t.value){dia=t.value;agenda()}return}
 if(t.id=='fde'||t.id=='fate'){const de=$('#fde').value,ate=$('#fate').value;if(!de||!ate)return;if(de>ate)return toast('A data inicial precisa ser antes da final');per={de,ate};return financeiro()}
 if(t.dataset.d!=null)return t.parentElement.classList.toggle('on',t.checked);
 if(r&&t.dataset.f&&view=='servicos'){const x=s.servicos.find(z=>z.id==r.dataset.id);x[t.dataset.f]=t.type=='checkbox'?+t.checked:t.type=='number'?+t.value:t.value.trim();D.save(s);toast('Salvo')}};

// Corte avulso (dono): escolhe barbeiro e corte. Sem nome de cliente, sem valor manual: usa o valor da tabela.
function abrirAv(){const o=(a,f)=>a.map(f).join(''),sa=s.servicos.filter(x=>x.ativo);
 $('#avb').innerHTML=o(s.barbeiros,b=>`<option value="${b.id}" ${b.id==fb?'selected':''}>${esc(b.nome)}</option>`);
 $('#avs').innerHTML=o(sa,x=>`<option value="${x.id}">${esc(x.nome)} · ${brl(x.valor)}</option>`);
 $('#ave').hidden=true;$('#dav').showModal()}
const registra=(b,x)=>{const n=new Date();s.ag.push({id:Date.now(),b,s:x.id,data:D.iso(n),hora:D.hm(n.getHours()*60+n.getMinutes()),nome:'Corte avulso',tel:'',status:'confirmado',avulso:1,valor:+x.valor||0,sn:x.nome,min:+x.min||40,por:ses.mail});D.save(s)};
$('#avok').onclick=()=>{const x=s.servicos.find(z=>z.id==$('#avs').value),e=$('#ave');if(!x){e.textContent='Cadastre um serviço antes.';e.hidden=false;return}
 const b=$('#avb').value;registra(b,x);dia=D.iso(new Date());fb=b;$('#dav').close();toast('Corte registrado');agenda()};
// Afiliado: toca no corte, confirma, vai direto para o histórico dele
let regSv=null;
$('#dcok').onclick=()=>{const x=s.servicos.find(z=>z.id==regSv);$('#dcf').close();if(!x||dono||me==null)return;registra(me,x);toast('Corte registrado');cortes()};
function cortes(){const b=s.barbeiros.find(x=>x.id==me),P=pre(),at=k=>P[k][0]==per.de&&P[k][1]==per.ate,g=soma(me,per.de,per.ate),tot=soma(me),dev=com(tot.v),pj=pago(me),sd=Math.round((dev-pj)*100)/100,hoje=D.iso(new Date());
 const hist=s.ag.filter(a=>a.b==me&&feito(a)&&a.data>=per.de&&a.data<=per.ate).sort((x,y)=>(y.data+y.hora)>(x.data+x.hora)?1:-1).slice(0,60);
 const row=a=>`<div class="hr2"><div><b>${esc(svA(a).nome)}</b><small>${a.data==hoje?'Hoje':fd(a.data)} · ${a.hora}${a.avulso?'':' · Agendado'}</small></div><b>${brl(val(a))}</b>${a.avulso&&a.data==hoje&&a.por==ses.mail?`<button class="btn sm" data-des="${a.id}">Desfazer</button>`:''}</div>`;
 main.innerHTML=`<div class="hd"><div><h1>Olá, ${esc(b.nome)}</h1><p class="mut">Toque no corte que você fez para registrar.</p></div></div>
 <div class="card form"><h2>Registrar corte</h2><div class="svg">${s.servicos.filter(x=>x.ativo).map(x=>`<button class="svb" data-reg="${x.id}"><b>${esc(x.nome)}</b><span>${brl(x.valor)}</span></button>`).join('')||'<p class="mut">Nenhum serviço cadastrado.</p>'}</div></div>
 <div class="card receb"><div><span class="mut">A receber</span><b>${brl(Math.max(sd,0))}</b></div><small class="mut">Seu lucro total ${brl(dev)} · já recebido ${brl(pj)}</small></div>
 <div class="tabs">${[['hoje','Hoje'],['sete','7 dias'],['mes','Este mês']].map(([k,l])=>`<button class="chip ${at(k)?'on':''}" data-pr="${k}">${l}</button>`).join('')}</div>
 <div class="stats"><div class="card"><span>Cortes</span><b>${g.n}</b></div><div class="card"><span>Faturou</span><b>${brl(g.v)}</b></div><div class="card"><span>Seu lucro (${REP()}%)</span><b>${brl(com(g.v))}</b></div></div>
 <div class="card"><h2>Histórico</h2>${hist.map(row).join('')||'<p class="mut">Nenhum corte neste período.</p>'}</div>`}
function abrirPg(id){const b=s.barbeiros.find(x=>x.id==id);if(!b)return;pgB=b.id;
 const sd=Math.round((com(soma(b.id).v)-pago(b.id))*100)/100;
 $('#dpt').textContent='Pagamento · '+b.nome;$('#dpi').textContent='Saldo a pagar: '+brl(Math.max(sd,0));
 $('#dpv').value=sd>0?sd.toFixed(2):'';$('#dpd').value=D.iso(new Date());$('#dpe').hidden=true;$('#dpg').showModal()}
$('#dpok').onclick=()=>{const er=m=>{$('#dpe').textContent=m;$('#dpe').hidden=false},v=+$('#dpv').value,d=$('#dpd').value;
 if(!(v>0))return er('Informe um valor maior que zero.');if(!d)return er('Escolha a data do pagamento.');
 s.repasses.push({id:Date.now(),b:pgB,data:d,valor:Math.round(v*100)/100});D.save(s);$('#dpg').close();toast('Pagamento registrado');financeiro()};
D.onerr=m=>{toast('Não foi possível salvar: '+m);setTimeout(()=>location.reload(),2600)};D.onsync=()=>PERM[view]();
go()
// resumo ao vivo na tela de horários
const hres=()=>{const e=$('#hres');if(!e)return;const v=i=>pt($('#'+i).value)||'',f=h=>h.replace(/^0/,'').replace(':00','h').replace(':','h'),ab=v('hab'),fe=v('hfe'),pi=v('hpi'),pf=v('hpf');
 e.textContent=!ab||!fe?'Informe quando abre e fecha.':pi&&pf?`Atendimento: ${f(ab)} às ${f(pi)} e ${f(pf)} às ${f(fe)}.`:`Atendimento: ${f(ab)} às ${f(fe)}, sem pausa.`};
main.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.e=='whatsapp')e.target.value=D.maskTel(e.target.value);if(e.target.classList&&e.target.classList.contains('th'))e.target.value=mk(e.target.value);hres()});
main.addEventListener('input',e=>{if(e.target.id=='bm')$('#bmv').textContent=bmPrev(e.target.value)});
// Seções que se recolhem (toque no título). O estado fica salvo no aparelho.
{const K='pn_fecha',ler=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}},chave=h=>view+':'+h.textContent.trim();
 const marca=()=>main.querySelectorAll('.card:not(.stats .card)>h2:first-child').forEach(h=>{const c=h.parentElement;if(c.dataset.cl)return;c.dataset.cl=1;c.classList.add('cl');if(ler()[chave(h)])c.classList.add('fech');h.setAttribute('role','button');h.tabIndex=0;h.setAttribute('aria-expanded',!c.classList.contains('fech'))});
 const alterna=h=>{const c=h.parentElement,f=c.classList.toggle('fech'),m=ler();f?m[chave(h)]=1:delete m[chave(h)];try{localStorage.setItem(K,JSON.stringify(m))}catch(e){}h.setAttribute('aria-expanded',!f)};
 new MutationObserver(marca).observe(main,{childList:true});marca();
 main.addEventListener('click',e=>{const h=e.target.closest('.card.cl>h2');if(h)alterna(h)});
 main.addEventListener('keydown',e=>{const h=e.target.closest&&e.target.closest('.card.cl>h2');if(h&&(e.key=='Enter'||e.key==' ')){e.preventDefault();alterna(h)}})}
main.addEventListener('focusout',e=>{if(e.target.classList&&e.target.classList.contains('th')){const p=pt(e.target.value);if(p)e.target.value=p;hres()}});new MutationObserver(hres).observe(main,{childList:true});

// Tela de login (e bloqueios)
function login(msg){const lg=$('#lg');lg.hidden=false;
 if(msg){$('#lgt').textContent='Acesso bloqueado';$('#lgp').textContent=msg;$('#lf').hidden=true;const x=document.createElement('button');x.className='btn';x.textContent='Sair';x.onclick=()=>{D.sair();location.reload()};$('#lgb').insertBefore(x,$('#lgb').querySelector('a'));return}
 let tent=0,bloq=0;
 $('#leye').onclick=()=>{const i=$('#lp');i.type=i.type=='password'?'text':'password';i.focus()};
 $('#lf').onsubmit=async e=>{e.preventDefault();const m=$('#lm'),box=$('#lgb'),fail=t=>{m.textContent=t;m.hidden=false;box.classList.remove('shake');void box.offsetWidth;box.classList.add('shake');window.S&&S.erro()};
  if(Date.now()<bloq)return fail('Muitas tentativas. Aguarde '+Math.ceil((bloq-Date.now())/1000)+'s.');
  let r;try{r=await D.entrar($('#le').value,$('#lp').value)}catch(x){return fail(x.message)}
  if(!r){if(++tent>=5){bloq=Date.now()+30000;tent=0}return fail('E-mail ou senha incorretos.')}
  location.reload()}}
});
