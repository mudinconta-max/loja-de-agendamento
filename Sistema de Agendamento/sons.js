/* Sons do site (Web Audio, sem arquivos). Cada tipo de toque tem um som diferente.
   Sempre ligados (o botão de silenciar foi removido). Se o navegador bloquear o áudio, ele libera no primeiro toque na tela. */
(()=>{let C,vivo=0;
// Cria/retoma o áudio. Só mexe quando precisa (antes rodava 3x a cada toque e travava o 1º toque no iPhone).
const ctx=()=>{try{if(!C){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;C=new A({latencyHint:'interactive'});C.onstatechange=()=>{vivo=C.state=='running'}}
 if(C.state!='running'){vivo=0;const p=C.resume();p&&p.then&&p.then(()=>{vivo=C.state=='running'},()=>{})}else vivo=1}catch(e){}return C};
try{localStorage.removeItem('ag_som');localStorage.removeItem('ag_mudo')}catch(e){}  // limpa o "mudo" que o botão antigo deixou salvo
// Destrava no 1º toque (touchend/click é o que o iPhone aceita) e depois só retoma se o sistema parar o áudio (ligação, tela bloqueada, etc.)
const dest=()=>{ctx()};
['touchend','click','keydown'].forEach(e=>addEventListener(e,dest,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&C)ctx()});
const mudo=false; // som sempre ligado
const toca=(c,f,d,l,ty,v)=>{const o=c.createOscillator(),g=c.createGain(),a=c.currentTime+d;o.type=ty;o.frequency.setValueAtTime(f,a);g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+.015);g.gain.exponentialRampToValueAtTime(.0001,a+l);o.connect(g);g.connect(c.destination);o.start(a);o.stop(a+l+.03)};
// Se o áudio ainda não está rodando, o som NÃO fica na fila (antes tocava atrasado, junto com o próximo toque).
const t=(f,d=0,l=.12,ty='sine',v=.2)=>{if(mudo)return;const c=ctx();if(!c||c.state!='running')return;try{toca(c,f,d,l,ty,v)}catch(e){}};
window.S={
 toque:()=>t(660,0,.07,'triangle',.14),
 barbeiro:()=>{t(523,0,.09,'triangle');t(784,.07,.15,'triangle')},
 servico:()=>{t(587,0,.09,'triangle');t(740,.07,.15,'triangle')},
 dia:()=>{t(880,0,.09)},
 hora:()=>{t(784,0,.08);t(1047,.08,.22)},
 sugestao:()=>{t(880,0,.08);t(1175,.08,.08);t(1397,.16,.18)},
 campo:()=>t(500,0,.06,'sine',.16),
 tema:()=>{t(400,0,.08);t(600,.07,.08);t(900,.14,.14)},
 link:()=>{t(784,0,.07,'triangle');t(988,.07,.07,'triangle');t(1319,.14,.2,'triangle')},
 insta:()=>{t(1046,0,.06);t(1568,.06,.16)},
 mapa:()=>{t(392,0,.1,'triangle');t(523,.09,.1,'triangle');t(392,.18,.16,'triangle')},
 painel:()=>{t(784,0,.05,'sine',.11);t(1175,.045,.13,'sine',.075)},  // toque suave no menu de baixo (antes era onda serra, que soava áspera)
 novo:()=>{[784,988,1319].forEach((f,i)=>t(f,i*.13,i==2?.38:.11,'triangle',.24));t(1319,.52,.3,'sine',.12)},
 erro:()=>{t(233,0,.14,'square',.09);t(175,.13,.24,'square',.09)},
 quero:()=>{t(988,0,.07,'triangle',.18);t(1319,.07,.1,'triangle',.2);t(1760,.15,.34,'sine',.2)},  // "Quero um site assim" / "Escolher plano": plim brilhante subindo
 ok:()=>{[523,659,784,1047].forEach((f,i)=>t(f,i*.09,i==3?.32:.1,'triangle',.2))},
 avisoLiga:()=>{t(659,0,.08,'triangle',.16);t(988,.08,.08,'triangle',.16);t(1319,.16,.24,'sine',.18)},
 avisoDesliga:()=>{t(988,0,.08,'triangle',.14);t(659,.08,.1,'triangle',.14);t(392,.17,.2,'sine',.12)},
 teste:()=>{t(1046,0,.06,'sine',.18);t(1046,.12,.06,'sine',.18);t(1568,.24,.2,'sine',.16)},
 remove:()=>{t(330,0,.07,'square',.07);t(196,.06,.2,'square',.07)},
 liga(){},mudo:()=>false}})();

// Anti-barulho: toque comum e digitação ficam em silêncio; cada som só toca 1 vez a cada 0,16 s
// (apertar várias vezes seguidas no mesmo botão não faz mais uma sequência de barulhos).
(()=>{const mud={toque:1,campo:1},fora={liga:1,mudo:1,alterna:1},ult={};
 Object.keys(S).forEach(k=>{if(fora[k]||typeof S[k]!='function')return;const f=S[k];
  S[k]=(...a)=>{if(mud[k])return;const n=performance.now();if(ult[k]&&n-ult[k]<160)return;ult[k]=n;return f(...a)}})})();

// Divulgação: som ao tocar em "Quero um site assim" / "Escolher plano" e ao escolher um plano (abre o WhatsApp).
// Pequeno atraso (70 ms) para o 1º toque: o navegador ainda está liberando o áudio naquele instante.
document.addEventListener('click',e=>{const x=e.target;if(!x||!x.closest)return;
 if(x.closest('[data-dvp],[data-pl]'))setTimeout(()=>S.quero(),70);
 else if(x.closest('#dpl .pl'))setTimeout(()=>S.ok(),70)},true);

// Celular: ao digitar, o topo/menu fixo some para não subir junto com o teclado (volta quando o campo perde o foco)
(()=>{const b=document.body,ed=e=>{const t=e.target;return t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&!/^(checkbox|radio|button|submit|range|file)$/.test(t.type||'')};let t;
 addEventListener('focusin',e=>{if(ed(e)){clearTimeout(t);b.classList.add('tc')}});addEventListener('focusout',e=>{if(ed(e)){clearTimeout(t);t=setTimeout(()=>b.classList.remove('tc'),50)}})})();
