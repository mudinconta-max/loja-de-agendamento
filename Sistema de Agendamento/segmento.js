/* SEGMENTO DO NEGÓCIO (barbearia, manicure, geral...)
   Os textos que mudam de um tipo de loja para outro ficam todos AQUI. O resto do site é igual para todos.
   Como escolher o segmento de uma loja (o 1º que existir vale):
     1) campo "segment" que o banco devolver em public_store (quando você criar a coluna);
     2) window.SEGMENTO_POR_DOMINIO no config.js:  {'unhasdamaria.com.br':'manicure'}
     3) window.SB.segmento no config.js (padrão do projeto inteiro);
     4) 'barbearia'.
   Para criar um segmento novo (ex.: sobrancelha), copie um bloco abaixo e troque os textos. */
(function(){
var SEGS={
 barbearia:{Pro:'Barbeiro',pro:'barbeiro',art:'o',ocup:'ocupado',escolha:'Escolha o barbeiro',dica:'com quem você quer cortar',emoji:'✂️',emoji2:'💈'},
 manicure:{Pro:'Manicure',pro:'manicure',art:'a',ocup:'ocupada',escolha:'Escolha a manicure',dica:'com quem você quer fazer',emoji:'💅',emoji2:'✨'},
 geral:{Pro:'Profissional',pro:'profissional',art:'o',ocup:'ocupado',escolha:'Escolha o profissional',dica:'quem vai te atender',emoji:'📅',emoji2:'✨'}
};
function nome(x){x=String(x||'').toLowerCase().trim();return SEGS[x]?x:''}
function porConfig(){var m=window.SEGMENTO_POR_DOMINIO||{},h=location.hostname;return nome(m[h])||nome((window.SB||{}).segmento)||'barbearia'}
var Seg={lista:SEGS,nome:porConfig(),atual:SEGS[porConfig()],
 /* chamada pelo site com o que o banco devolveu (pode vir vazio) */
 usa:function(x){var n=nome(x)||porConfig();Seg.nome=n;Seg.atual=SEGS[n];return Seg.atual}};
window.Seg=Seg;
})();
