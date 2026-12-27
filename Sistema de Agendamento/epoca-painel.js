/* ENFEITES DE ÉPOCA + PIX (página "Enfeites e Pix" do painel do dono)
   O painel chama window.epocaView(main) quando o dono abre a página.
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
var VERDE='#2e9e62',VERMELHO='#d64c4c';
function estiloChave(on){return 'flex:none;position:relative;width:42px;height:24px;padding:0;border:0;border-radius:999px;cursor:pointer;background:'+(on?VERDE:VERMELHO)+';transition:background .2s ease;outline-offset:2px'}
function estiloBolinha(on){return 'position:absolute;top:4px;left:'+(on?'22px':'4px')+';width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:left .2s ease'}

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
 return '<button type="button" role="switch" aria-checked="'+(on?'true':'false')+'" data-epoca="'+k+'" aria-label="'+esc(k)+'" style="'+estiloChave(on)+'">'
 +'<span style="'+estiloBolinha(on)+'"></span></button>';}

function linhaEpoca(e){var on=(atual.epoca||'')==e.k;
 return '<div style="display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--ln);border-radius:12px">'
 +'<span style="width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:'+e.cor+'22;flex:none"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="'+e.cor+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+e.svg+'</svg></span>'
 +'<span style="flex:1;min-width:0"><b style="display:block;font-size:.9rem">'+esc(e.nome)+'</b><small style="color:var(--mu);font-size:.78rem">'+esc(e.desc)+'</small></span>'
 +chave(on,e.k)+'</div>';}

function pagina(){
 var pix=PIX.map(function(p){return '<option value="'+p[0]+'"'+(atual.pix_tipo==p[0]?' selected':'')+'>'+p[1]+'</option>'}).join('');
 return '<div class="hd"><div><h1>Enfeites e Pix</h1><p class="mut">Efeitos de época no site e recebimento por Pix</p></div></div>'
 +'<div class="card form"><h2>Efeitos de época</h2>'
 +'<p class="dica"><span>Só uma época fica ativa por vez. Depois de ligar ou desligar, atualize o site para ver a mudança.</span></p>'
 +'<div style="display:grid;gap:10px">'+EP.map(linhaEpoca).join('')+'</div>'
 +'<p id="epocaMsg" class="dica" style="min-height:1em"></p></div>'
 +'<div class="card form"><h2>Pix para receber</h2>'
 +'<p class="dica"><span>Quando o cliente tocar na caixinha de presente, ele digita o valor e copia o código Pix já com o valor. A confirmação é feita por você, no seu banco.</span></p>'
 +'<div class="f2"><label>Tipo da chave<select id="pixT">'+pix+'</select></label>'
 +'<label>Chave Pix<input id="pixK" value="'+esc(atual.pix_chave)+'" placeholder="Digite a chave" autocomplete="off"></label>'
 +'<label>Nome que aparece para o cliente<input id="pixN" value="'+esc(atual.pix_nome)+'" placeholder="Ex.: Matias Gomes" maxlength="25"></label>'
 +'<label>Cidade<input id="pixC" value="'+esc(atual.pix_cidade)+'" placeholder="Ex.: Parnamirim" maxlength="15"></label></div>'
 +'<p id="pixMsg" class="dica" style="min-height:1em"></p>'
 +'<button type="button" class="btn gold" id="pixS">Salvar Pix</button></div>';}

function valida(tipo,chave){var c=String(chave||'').trim();
 if(!c)return 'Digite a chave Pix.';
 if(tipo=='cpf'&&c.replace(/\D/g,'').length!==11)return 'CPF deve ter 11 números.';
 if(tipo=='cnpj'&&c.replace(/\D/g,'').length!==14)return 'CNPJ deve ter 14 números.';
 if(tipo=='telefone'&&c.replace(/\D/g,'').replace(/^55/,'').length<10)return 'Telefone com DDD, ex.: 84 99999-9999.';
 if(tipo=='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c))return 'E-mail inválido.';
 if(tipo=='aleatoria'&&!/^[0-9a-f-]{32,36}$/i.test(c))return 'Chave aleatória: cole a chave completa do banco.';
 return ''}

function marcaSwitches(){document.querySelectorAll('[data-epoca]').forEach(function(b){
 var k=b.getAttribute('data-epoca'),on=(atual.epoca||'')==k;
 b.setAttribute('aria-checked',on?'true':'false');
 b.style.cssText=estiloChave(on);var bol=b.querySelector('span');if(bol)bol.style.left=on?'22px':'4px';});}

// Chamada pelo painel ao abrir a página "Enfeites e Pix"
window.epocaView=function(main){
 main.innerHTML=pagina();
 carrega().then(function(){ if(document.getElementById('pixS')) main.innerHTML=pagina(); });
};

document.addEventListener('click',function(e){
 var sw=e.target.closest&&e.target.closest('[data-epoca]');
 if(sw){var k=sw.getAttribute('data-epoca');var novo=(atual.epoca||'')==k?null:k;var msg=document.getElementById('epocaMsg');
  salva({epoca:novo},msg,'').then(function(ok){if(ok){marcaSwitches();if(msg)msg.textContent=novo?'Enfeite ativado. Atualize o site para ver.':'Enfeite desativado. Atualize o site para ver.'}});
  return;}
 if(e.target.id=='pixS'){var msg2=document.getElementById('pixMsg');
  var t=document.getElementById('pixT').value,k2=document.getElementById('pixK').value,n=document.getElementById('pixN').value.trim(),c=document.getElementById('pixC').value.trim();
  var err=valida(t,k2);if(!n)err='Informe o nome que aparece para o cliente.';if(!c)err='Informe a cidade.';
  if(err){msg2.textContent=err;return}
  salva({pix_tipo:t,pix_chave:k2.trim(),pix_nome:n,pix_cidade:c},msg2,'Pix salvo.');}
});
})();
