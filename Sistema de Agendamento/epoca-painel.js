/* ENFEITES DE ÉPOCA + PIX (painel do dono)
   Uma área clicável logo abaixo de "Dados do site", com:
   - Efeitos de época: chaves verdes (ativo) ou vermelhas (desativado). Só uma época fica ativa por vez.
   - Pix para receber: chave, nome e cidade usados pela caixinha de presente do site.
   Salva direto em site_settings (o RLS do banco garante que só o dono da loja grava). */
(function(){
var SB=window.SB;
var EP=[
 {k:'natal',nome:'Caixinha de Natal',desc:'Neve caindo e caixinha de presente com Pix',cor:'#b8261a',svg:'<rect x="3" y="9" width="18" height="4" rx="1"/><path d="M5 13v7h14v-7M12 9v11"/><path d="M12 9c-2-3-6-3-6-1s4 1 6 1zm0 0c2-3 6-3 6-1s-4 1-6 1z"/>'},
 {k:'anonovo',nome:'Ano Novo',desc:'Fogos de artifício no site',cor:'#3b4bb5',svg:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'},
 {k:'pascoa',nome:'Páscoa',desc:'Coelho espiando pelas bordas da tela',cor:'#c98a14',svg:'<ellipse cx="12" cy="13" rx="6" ry="8"/><path d="M7 11h10M8 15h8"/>'}
];
var PIX=[['cpf','CPF'],['cnpj','CNPJ'],['telefone','Telefone'],['email','E-mail'],['aleatoria','Chave aleatória']];
var atual={epoca:'',pix_tipo:'cpf',pix_chave:'',pix_nome:'',pix_cidade:''};
var aberto=false;
var VERDE='#22a25a',VERMELHO='#d9463c';

function tok(){try{var s=JSON.parse(localStorage.getItem('sb_sess')||'null');return s&&s.access_token||null}catch(e){return null}}
function cab(){var t=tok();return {apikey:SB.key,'Content-Type':'application/json',Authorization:'Bearer '+(t||SB.key)}}
function esc(v){return String(v==null?'':v).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function lojaId(){return window.D&&D.lojaId&&D.lojaId()}

function carrega(){var L=lojaId();if(!L)return Promise.resolve();
 return fetch(SB.url+'/rest/v1/site_settings?loja_id=eq.'+L+'&select=epoca,pix_tipo,pix_chave,pix_nome,pix_cidade',{headers:cab()})
 .then(function(r){return r.json()}).then(function(j){if(j&&j[0]){for(var k in j[0])if(j[0][k]!=null)atual[k]=j[0][k]}}).catch(function(){});}

function salva(obj,onde,msg){var L=lojaId();
 return fetch(SB.url+'/rest/v1/site_settings?loja_id=eq.'+L,{method:'PATCH',headers:Object.assign(cab(),{Prefer:'return=minimal'}),body:JSON.stringify(obj)})
 .then(function(r){if(!r.ok)throw new Error('falhou');Object.assign(atual,obj);if(onde)onde.textContent=msg;return true})
 .catch(function(){if(onde)onde.textContent='Não foi possível salvar. Atualize a página e tente de novo.';return false})}

function chave(on,k){
 return '<button type="button" role="switch" aria-checked="'+(on?'true':'false')+'" data-epoca="'+k+'" aria-label="Ativar '+esc(k)+'" style="flex:none;position:relative;width:46px;height:26px;border:0;border-radius:8px;cursor:pointer;background:'+(on?VERDE:VERMELHO)+';transition:background .2s">'
 +'<span style="position:absolute;top:3px;left:'+(on?'23px':'3px')+';width:20px;height:20px;border-radius:6px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:left .2s"></span></button>';}

function linhaEpoca(e){var on=(atual.epoca||'')==e.k;
 return '<div style="display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--ln);border-radius:12px">'
 +'<span style="width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:'+e.cor+'22;flex:none"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="'+e.cor+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+e.svg+'</svg></span>'
 +'<span style="flex:1;min-width:0"><b style="display:block;font-size:.9rem">'+esc(e.nome)+'</b><small style="color:var(--mu);font-size:.78rem">'+esc(e.desc)+'</small></span>'
 +chave(on,e.k)+'</div>';}

function html(){
 var pix=PIX.map(function(p){return '<option value="'+p[0]+'"'+(atual.pix_tipo==p[0]?' selected':'')+'>'+p[1]+'</option>'}).join('');
 return '<section class="card form" id="epocaBox" style="padding:0;overflow:hidden">'
 +'<button type="button" id="ebHead" aria-expanded="'+(aberto?'true':'false')+'" style="all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;padding:16px 18px;cursor:pointer">'
 +'<span style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(135deg,#f5d78e,#e8a83a);flex:none"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#3a2a06" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/></svg></span>'
 +'<span style="flex:1;min-width:0"><b style="display:block;font-size:1rem">Enfeites e recebimento por Pix</b><small style="color:var(--mu);font-size:.8rem">Efeitos de época e caixinha de presente</small></span>'
 +'<svg id="ebChev" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transition:transform .2s;transform:rotate('+(aberto?'180deg':'0deg')+')"><path d="M6 9l6 6 6-6"/></svg></button>'
 +'<div id="ebBody" style="padding:0 18px 18px;display:'+(aberto?'grid':'none')+';gap:18px">'
 +'<div style="display:grid;gap:10px"><h3 style="margin:0;font-size:.8rem;text-transform:uppercase;letter-spacing:.06em;color:var(--mu)">Efeitos de época</h3>'
 +EP.map(linhaEpoca).join('')+'</div>'
 +'<div style="display:grid;gap:10px"><h3 style="margin:0;font-size:.8rem;text-transform:uppercase;letter-spacing:.06em;color:var(--mu)">Pix para receber</h3>'
 +'<p class="dica" style="margin:0"><span>Quando o cliente tocar na caixinha de presente, ele digita o valor e copia o código Pix já com o valor. A confirmação é feita por você, no seu banco.</span></p>'
 +'<div class="f2"><label>Tipo da chave<select id="pixT">'+pix+'</select></label>'
 +'<label>Chave Pix<input id="pixK" value="'+esc(atual.pix_chave)+'" placeholder="Digite a chave" autocomplete="off"></label>'
 +'<label>Nome que aparece para o cliente<input id="pixN" value="'+esc(atual.pix_nome)+'" placeholder="Ex.: Matias Gomes" maxlength="25"></label>'
 +'<label>Cidade<input id="pixC" value="'+esc(atual.pix_cidade)+'" placeholder="Ex.: Parnamirim" maxlength="15"></label></div>'
 +'<p id="pixMsg" class="dica" style="margin:0;min-height:1em"></p>'
 +'<button type="button" class="btn gold" id="pixS">Salvar Pix</button></div>'
 +'</div>'
 +'<div style="padding:10px 18px;border-top:1px solid var(--ln);font-size:.76rem;color:var(--mu)">Só uma época fica ativa por vez. Depois de salvar, atualize o site para ver a mudança.</div>'
 +'</section>';}

function monta(){
 var nav=document.getElementById('nav');
 if(nav&&!nav.querySelector('[data-enf]')){
  var site=nav.querySelector('a[data-v="site"]');
  if(site){
   var a=document.createElement('a');a.setAttribute('role','button');a.setAttribute('tabindex','0');a.setAttribute('data-enf','');
   a.setAttribute('aria-label','Enfeites e Pix');a.setAttribute('title','Enfeites e Pix');
   a.innerHTML='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/></svg><span>Enfeites e Pix</span>';
   nav.insertBefore(a,site);
  }
 }
 if(!document.getElementById('enfDlg')){
  var d=document.createElement('dialog');d.id='enfDlg';
  d.style.cssText='border:0;border-radius:18px;padding:0;width:min(94vw,560px);max-height:88vh;overflow:auto;background:var(--c1);color:var(--tx);box-shadow:0 20px 50px rgba(0,0,0,.35)';
  document.body.appendChild(d);
 }
}

function abreJanela(){
 carrega().then(function(){
  var d=document.getElementById('enfDlg');if(!d)return;aberto=true;
  d.innerHTML='<div style="display:flex;justify-content:flex-end;padding:10px 12px 0"><button type="button" id="enfX" aria-label="Fechar" style="border:0;background:none;color:var(--mu);font-size:1.4rem;line-height:1;cursor:pointer;padding:4px 8px">×</button></div>'+html();
  d.showModal();
 });
}

function valida(tipo,chave){var c=String(chave||'').trim();
 if(!c)return 'Digite a chave Pix.';
 if(tipo=='cpf'&&c.replace(/\D/g,'').length!==11)return 'CPF deve ter 11 números.';
 if(tipo=='cnpj'&&c.replace(/\D/g,'').length!==14)return 'CNPJ deve ter 14 números.';
 if(tipo=='telefone'&&c.replace(/\D/g,'').replace(/^55/,'').length<10)return 'Telefone com DDD, ex.: 84 99999-9999.';
 if(tipo=='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c))return 'E-mail inválido.';
 if(tipo=='aleatoria'&&!/^[0-9a-f-]{32,36}$/i.test(c))return 'Chave aleatória: cole a chave completa do banco.';
 return ''}

function marcaSwitches(){document.querySelectorAll('#epocaBox [data-epoca]').forEach(function(b){
 var k=b.getAttribute('data-epoca'),on=(atual.epoca||'')==k;
 b.setAttribute('aria-checked',on?'true':'false');b.style.background=on?VERDE:VERMELHO;
 var s=b.querySelector('span');if(s)s.style.left=on?'23px':'3px';});}

document.addEventListener('click',function(e){
 if(e.target.closest&&e.target.closest('[data-enf]')){e.preventDefault();abreJanela();return}
 if(e.target.closest&&e.target.closest('#enfX')){var dd=document.getElementById('enfDlg');if(dd)dd.close();return}
 var head=e.target.closest&&e.target.closest('#ebHead');
 if(head){aberto=!aberto;var body=document.getElementById('ebBody'),chev=document.getElementById('ebChev');
  if(body)body.style.display=aberto?'grid':'none';if(chev)chev.style.transform='rotate('+(aberto?'180deg':'0deg')+')';head.setAttribute('aria-expanded',aberto?'true':'false');return}
 var sw=e.target.closest&&e.target.closest('#epocaBox [data-epoca]');
 if(sw){var k=sw.getAttribute('data-epoca');var novo=(atual.epoca||'')==k?null:k;
  salva({epoca:novo},null).then(function(ok){
   if(!ok)return;marcaSwitches();
   var rod=document.querySelector('#epocaBox > div:last-child');
   if(rod)rod.textContent=novo?'Enfeite ativado. Atualize o site para ver.':'Enfeite desativado. Atualize o site para ver.';
  });
  return;
 }
 if(e.target.id=='pixS'){var msg2=document.getElementById('pixMsg');
  var t=document.getElementById('pixT').value,k2=document.getElementById('pixK').value,n=document.getElementById('pixN').value.trim(),c=document.getElementById('pixC').value.trim();
  var err=valida(t,k2);if(!n)err='Informe o nome que aparece para o cliente.';if(!c)err='Informe a cidade.';
  if(err){msg2.textContent=err;return}
  salva({pix_tipo:t,pix_chave:k2.trim(),pix_nome:n,pix_cidade:c},msg2,'Pix salvo.');}
});

document.addEventListener('keydown',function(e){if((e.key=='Enter'||e.key==' ')&&e.target.matches&&e.target.matches('[data-enf]')){e.preventDefault();abreJanela()}});
function inicia(){carrega().then(monta);setInterval(monta,1000)}
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',inicia);else inicia();
})();
