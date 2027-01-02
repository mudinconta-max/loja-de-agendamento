// Registro de erros: manda só o TIPO do erro, a tela e a loja. Nunca nome, telefone nem dados de cliente.
// Quem lê isso é só a Central DEV (a tabela do banco não é legível pelo navegador).
(()=>{const SB=window.SB;if(!SB||window.ERR)return;
const tela=/dev\.html/.test(location.pathname)?'dev':/painel/.test(location.pathname)?'painel':/cancelar/.test(location.pathname)?'cancelar':'site';
if(tela=='dev')return;
const vistos={};let n=0;
const IGNORA=/^Script error|ResizeObserver|Sem conex|Failed to fetch|NetworkError|Load failed|AbortError|demorou demais/i;
function log(tipo,msg,grave){
 msg=String(msg||'').slice(0,200);if(IGNORA.test(msg)||n>=5)return;
 const k=tipo+'|'+msg;if(vistos[k])return;
 let loja='';try{loja=String(D.lojaId()||'')}catch(e){}
 if(!loja)return;vistos[k]=1;n++;
 try{fetch(SB.url+'/rest/v1/rpc/log_error',{method:'POST',keepalive:true,headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({p_loja:loja,p_tipo:tipo,p_tela:tela,p_msg:msg,p_grave:!!grave})}).catch(()=>{})}catch(e){}}
window.ERR={log};
addEventListener('error',e=>log('js',e.message||''));
addEventListener('unhandledrejection',e=>{const r=e.reason;log('promessa',(r&&r.message)||r)});
})();
