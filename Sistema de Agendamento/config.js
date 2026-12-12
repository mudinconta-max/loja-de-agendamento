// Projeto Supabase da BARBEARIA.
// A chave "publishable" é pública por definição: pode ficar no site (quem protege os dados é o RLS do banco).
// NUNCA coloque aqui a chave "secret" / "service_role".
window.SB={
 url:'https://yyzwlmgafdawkhfspgfw.supabase.co',
 key:'sb_publishable_If3kFHLXqtbHCtvj1SY8aw_sM_I4vlr'
};
// Nome da Edge Function da Central DEV (o mesmo nome que aparece no Supabase em Edge Functions)
window.SB.funcao='rapid-service';
window.SB.central=window.SB.url+'/functions/v1/'+window.SB.funcao;

// Tipo de negócio (veja segmento.js): 'barbearia' | 'manicure' | 'geral'. Padrão do projeto; cada domínio pode ter o seu:
window.SB.segmento='barbearia';
window.SEGMENTO_POR_DOMINIO={/* 'unhasdamaria.com.br':'manicure' */};

// Chave PÚBLICA dos avisos push (a privada fica só nos Secrets do Supabase). Veja avisos-push/LEIA-ME.md
window.SB.vapid='BLE-g93_jT8uQF8MwulmCH1j6fQJm2iBXzKWhlu-mwoPUBWRlGC6q9QJy4jVV5vTqOr36dMHJXXFDLlGMcUkULI';

// PLANOS DE ASSINATURA: aparecem quando o cliente toca em "Escolher plano" (aviso do teste grátis e tela de teste encerrado).
// Ao tocar num plano, abre o seu WhatsApp (o da Central DEV) já com a mensagem do plano escolhido.
//   nome | preco (valor grande) | per (ex.: "por mês") | obs (frase curta) | de (preço antigo riscado, opcional)
//   selo (etiqueta no topo do cartão, opcional) | destaque:true (cartão em dourado) | promo:true (some sozinho quando passar a data de promoAte)
// VALORES DE PARTIDA (você pode trocar a qualquer momento):
window.SB.planos=[
 {nome:'Semanal',preco:'R$ 25',per:'por semana',obs:'Sem fidelidade. Pague semana a semana.'},
 {nome:'Mensal',preco:'R$ 99',per:'por mês',obs:'Sem fidelidade. Cancele quando quiser.'},
 {nome:'Anual parcelado',preco:'R$ 79',per:'por mês, por 12 meses',obs:'Fidelidade de 12 meses. Você economiza R$ 240 no ano.',de:'R$ 99',selo:'Mais escolhido',destaque:true,promo:true},
 {nome:'Anual · à vista',preco:'R$ 790',per:'pagamento único por ano',obs:'2 meses grátis. Equivale a R$ 65,80 por mês.',de:'R$ 1.188',selo:'Melhor preço',promo:true}
];
// O que todos os planos incluem (aparece como etiquetas no topo da janela). Apague a linha para não mostrar.
window.SB.planoItens=['Agendamento online 24 horas','Painel no celular','Lembretes de horário pelo WhatsApp','Suporte direto comigo'];
// Data final da promoção (AAAA-MM-DD). Passou da data, os preços riscados e as etiquetas de promoção somem sozinhos. Deixe '' para sem data.
window.SB.promoAte='';
// Preços diferentes para um cliente (conforme o domínio dele). Se o domínio estiver aqui, esta lista vale no lugar da de cima. Exemplo:
// window.PLANOS_POR_DOMINIO={'barbeariadojoao.com.br':[{nome:'Mensal',preco:'R$ 89',per:'por mês'}]};
window.PLANOS_POR_DOMINIO={};
