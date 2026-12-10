/* SEGMENTO DO NEGÓCIO (barbearia, manicure, geral...) + COR DO MODO CLARO
   Os textos que mudam de um tipo de loja para outro ficam todos AQUI. O resto do site é igual para todos.
   Como escolher o segmento de uma loja (o 1º que existir vale):
     1) campo "segment" que o banco devolver (Central DEV > loja > Tipo de negócio);
     2) window.SEGMENTO_POR_DOMINIO no config.js:  {'unhasdamaria.com.br':'manicure'}
     3) window.SB.segmento no config.js (padrão do projeto inteiro);
     4) 'barbearia'.
   COR DO MODO CLARO (o modo escuro é sempre preto e branco):
     - cada segmento tem a sua cor padrão (campos cor e cor2 = início e fim do degradê);
     - na Central DEV o dev pode escolher OUTRA cor para uma loja (campo "accent" no banco). Ela vale no lugar da padrão.
     - qualquer cor escolhida é escurecida sozinha se ficar clara demais para ler texto branco em cima (contraste mínimo 4,5).
   Para criar um segmento novo (ex.: sobrancelha), copie um bloco abaixo e troque os textos e as cores. */
(function(){
var SEGS={
 barbearia:{Pro:'Barbeiro',pro:'barbeiro',art:'o',ocup:'ocupado',escolha:'Escolha o barbeiro',dica:'com quem você quer cortar',emoji:'✂️',emoji2:'💈',cor:'#2563eb',cor2:'#1e3a8a'},
 manicure:{Pro:'Manicure',pro:'manicure',art:'a',ocup:'ocupada',escolha:'Escolha a manicure',dica:'com quem você quer fazer',emoji:'💅',emoji2:'✨',cor:'#e0197d',cor2:'#c026d3'},
 geral:{Pro:'Profissional',pro:'profissional',art:'o',ocup:'ocupado',escolha:'Escolha o profissional',dica:'quem vai te atender',emoji:'📅',emoji2:'✨',cor:'#0f9d8f',cor2:'#0b6e8a'}
};
var HEX=/^#[0-9a-f]{6}$/i,CK='ag_cor:'+location.hostname;
function nome(x){x=String(x||'').toLowerCase().trim();return SEGS[x]?x:''}
function porConfig(){var m=window.SEGMENTO_POR_DOMINIO||{},h=location.hostname;return nome(m[h])||nome((window.SB||{}).segmento)||'barbearia'}
function rgb(h){return[1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})}
function hex(a){return'#'+a.map(function(v){v=Math.max(0,Math.min(255,Math.round(v)));return(v<16?'0':'')+v.toString(16)}).join('')}
function mix(a,b,p){var x=rgb(a),y=rgb(b);return hex(x.map(function(v,i){return v*(1-p)+y[i]*p}))}
function lum(h){var c=rgb(h).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function contraste(h){return 1.05/(lum(h)+.05)}   // contraste do branco sobre a cor
function legivel(h){var n=0;while(contraste(h)<4.5&&n++<30)h=mix(h,'#000000',.08);return h}
function salvaCor(c){try{if(c)localStorage.setItem(CK,c);else localStorage.removeItem(CK)}catch(e){}}
function lerCor(){try{var c=localStorage.getItem(CK);return HEX.test(c||'')?c:''}catch(e){return''}}
function pinta(){if(window.SEG_SEM_PINTAR)return;var a=Seg.atual,c=Seg.custom?legivel(Seg.custom):a.cor,c2=Seg.custom?mix(c,'#0b1020',.38):a.cor2,R=document.documentElement.style;
 Seg.cor=c;R.setProperty('--seg',c);R.setProperty('--seg2',c2)}
var Seg={lista:SEGS,nome:porConfig(),atual:SEGS[porConfig()],custom:lerCor(),cor:'',
 /* chamada pelo site com o que o banco devolveu (pode vir vazio). cor = cor escolhida na Central DEV (ex.: '#2563eb') */
 usa:function(x,cor){var n=nome(x)||porConfig();Seg.nome=n;Seg.atual=SEGS[n];
  if(cor!==undefined){cor=String(cor||'').trim();Seg.custom=HEX.test(cor)?cor.toLowerCase():'';salvaCor(Seg.custom)}
  pinta();return Seg.atual},
 /* usada pela Central DEV para mostrar a cor padrão e a prévia */
 padrao:function(x){return(SEGS[nome(x)]||SEGS.barbearia).cor},
 /* [início, fim] do degradê para um tipo + cor (usada na prévia da Central DEV) */
 paleta:function(x,cor){var a=SEGS[nome(x)]||SEGS.barbearia;if(HEX.test(cor||'')){var c=legivel(cor);return[c,mix(c,'#0b1020',.38)]}return[a.cor,a.cor2]},
 legivel:legivel};
pinta();
window.Seg=Seg;
})();
