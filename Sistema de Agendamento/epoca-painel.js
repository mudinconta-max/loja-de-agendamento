/* ENFEITES DE ÉPOCA + PIX (painel do dono)
   Cria, logo abaixo de "Dados do site", os cartões "Enfeites de época" e "Pix para receber".
   Salva direto em site_settings (o RLS do banco garante que só o dono da loja grava). */
(function(){
var SB=window.SB;
var EP=[['natal','Caixinha de Natal','Neve caindo e caixinha de presente flutuando no site'],
        ['anonovo','Ano Novo','Fogos de artifício no site'],
        ['pascoa','Páscoa','Coelho espiando pelas bordas da tela'],
        ['','Nenhum','Sem enfeite de época']];
var PIX=[['cpf','CPF'],['cnpj','CNPJ'],['telefone','Telefone'],['email','E-mail'],['aleatoria','Chave aleatória']];
var atual={epoca:'',pix_tipo:'cpf',pix_chave:'',pix_nome:'',pix_cidade:''};

function tok(){try{var s=JSON.parse(localStorage.getItem('sb_sess')||'null');return s&&s.access_token||null}catch(e){return null}}
function cab(){var t=tok();return {apikey:SB.key,'Content-Type':'application/json',Authorization:'Bearer '+(t||SB.key)}}
function esc(v){return String(v==null?'':v).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

function carrega(){var L=window.D&&D.lojaId&&D.lojaId();if(!L)return Promise.resolve();
 return fetch(SB.url+'/rest/v1/site_settings?loja_id=eq.'+L+'&select=epoca,pix_tipo,pix_chave,pix_nome,pix_cidade',{headers:cab()})
 .then(function(r){return r.json()}).then(function(j){if(j&&j[0]){for(var k in j[0])if(j[0][k]!=null)atual[k]=j[0][k]}})}

function salva(obj,msg,onde){var L=window.D&&D.lojaId&&D.lojaId();
 return fetch(SB.url+'/rest/v1/site_settings?loja_id=eq.'+L,{method:'PATCH',headers:Object.assign(cab(),{Prefer:'return=minimal'}),body:JSON.stringify(obj)})
 .then(function(r){if(!r.ok)throw new Error('falhou');Object.assign(atual,obj);if(onde)onde.textContent=msg;return true})
 .catch(function(){if(onde)onde.textContent='Não foi possível salvar. Entre de novo no painel e tente outra vez.';return false})}

function html(){
 return '<div class="card form" id="epocaCard"><h2>Enfeites de época</h2>'
 +'<p class="dica"><span>Escolha o enfeite que aparece no seu site. Só uma época fica ativa por vez.</span></p>'
 +'<div style="display:grid;gap:8px">'
 +EP.map(function(e){var on=(atual.epoca||'')==e[0];return '<button type="button" class="btn'+(on?' gold':'')+'" data-epoca="'+e[0]+'" style="justify-content:flex-start;text-align:left">'+(on?'✔ ':'')+esc(e[1])+' <small style="opacity:.75">· '+esc(e[2])+'</small></button>'}).join('')
 +'</div><p id="epocaMsg" class="dica" style="min-height:1em"></p></div>'
 +'<div class="card form" id="pixCard"><h2>Pix para receber</h2>'
 +'<p class="dica"><span>Cadastre sua chave Pix. Quando o cliente tocar na caixinha de presente, ele digita o valor e copia o código já com o valor. A confirmação do pagamento é feita por você, no seu banco.</span></p>'
 +'<div class="f2"><label>Tipo da chave<select id="pixT">'+PIX.map(function(p){return '<option value="'+p[0]+'"'+(atual.pix_tipo==p[0]?' selected':'')+'>'+p[1]+'</option>'}).join('')+'</select></label>'
 +'<label>Chave Pix<input id="pixK" value="'+esc(atual.pix_chave)+'" placeholder="Digite a chave" autocomplete="off"></label>'
 +'<label>Nome que aparece para o cliente<input id="pixN" value="'+esc(atual.pix_nome)+'" placeholder="Ex.: Matias Gomes" maxlength="25"></label>'
 +'<label>Cidade<input id="pixC" value="'+esc(atual.pix_cidade)+'" placeholder="Ex.: Parnamirim" maxlength="15"></label></div>'
 +'<p id="pixMsg" class="dica" style="min-height:1em"></p>'
 +'<button type="button" class="btn gold" id="pixS">Salvar Pix</button></div>';
}

function monta(){
 var ref=document.getElementById('esv');if(!ref)return;
 var card=ref.closest('.card');if(!card)return;
 if(!document.getElementById('epocaCard')||!document.getElementById('pixCard')){
  var box=document.createElement('div');box.innerHTML=html();
  var ec=box.querySelector('#epocaCard'),pc=box.querySelector('#pixCard');
  if(!document.getElementById('epocaCard'))card.parentNode.insertBefore(ec,card.nextSibling);
  if(!document.getElementById('pixCard'))card.parentNode.insertBefore(pc,document.getElementById('epocaCard').nextSibling);
 }
}

function valida(tipo,chave){var c=String(chave||'').trim();
 if(!c)return 'Digite a chave Pix.';
 if(tipo=='cpf'&&c.replace(/\D/g,'').length!==11)return 'CPF deve ter 11 números.';
 if(tipo=='cnpj'&&c.replace(/\D/g,'').length!==14)return 'CNPJ deve ter 14 números.';
 if(tipo=='telefone'&&c.replace(/\D/g,'').replace(/^55/,'').length<10)return 'Telefone com DDD, ex.: 84 99999-9999.';
 if(tipo=='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c))return 'E-mail inválido.';
 if(tipo=='aleatoria'&&!/^[0-9a-f-]{32,36}$/i.test(c))return 'Chave aleatória: cole a chave completa do banco.';
 return ''}

document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-epoca]');
 if(b){
  var v=b.getAttribute('data-epoca');var msg=document.getElementById('epocaMsg');
  salva({epoca:v||null},'Enfeite salvo. Atualize o site para ver.',msg).then(function(ok){
   if(!ok)return;
   ['epocaCard','pixCard'].forEach(function(id){var x=document.getElementById(id);if(x)x.remove()});
   monta();
   var m2=document.getElementById('epocaMsg');if(m2)m2.textContent='Enfeite salvo. Atualize o site para ver.';
  });
  return;
 }
 if(e.target.id=='pixS'){
  var msg2=document.getElementById('pixMsg');
  var t=document.getElementById('pixT').value,k=document.getElementById('pixK').value,n=document.getElementById('pixN').value.trim(),c=document.getElementById('pixC').value.trim();
  var err=valida(t,k);if(!n)err='Informe o nome que aparece para o cliente.';if(!c)err='Informe a cidade.';
  if(err){msg2.textContent=err;return}
  salva({pix_tipo:t,pix_chave:k.trim(),pix_nome:n,pix_cidade:c},'Pix salvo.',msg2);
 }
});

function inicia(){carrega().then(monta);setInterval(monta,1000)}
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',inicia);else inicia();
})();
