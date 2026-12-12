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
// Ao tocar num plano, abre o seu WhatsApp (o da Central DEV) já com a mensagem do plano escolhido (inclui a entrada).
//   nome | preco (valor grande) | per (ex.: "por mês") | obs (frase curta) | de (preço antigo riscado, opcional)
//   entrada (taxa única de implantação e manutenção, paga só na primeira vez)
//   selo (etiqueta no topo do cartão, opcional) | destaque:true (cartão em dourado) | promo:true (some sozinho quando passar a data de promoAte)
// A entrada (R$ 149,99) é a mesma em todos os planos e NÃO se repete na renovação.
window.SB.planos=[
 {nome:'Semanal',preco:'R$ 37,99',per:'por semana · fidelidade de 3 meses',entrada:'R$ 149,99',obs:'Cobrado toda semana. Permanência mínima de 3 meses (cerca de R$ 494 no total). Equivale a uns R$ 165 por mês.'},
 {nome:'Mensal',preco:'R$ 129,99',per:'por mês · fidelidade de 6 meses',entrada:'R$ 149,99',obs:'Cobrado todo mês. Permanência mínima de 6 meses. Cerca de 21% mais barato por mês que o semanal.',selo:'Recomendado',destaque:true},
 {nome:'Anual · à vista',preco:'R$ 1.199,99',per:'pagamento único · 12 meses',entrada:'R$ 149,99',obs:'Um único pagamento por 12 meses. Equivale a R$ 100 por mês, cerca de 23% mais barato que o mensal.',de:'R$ 1.559,88',selo:'Melhor preço',promo:true}
];
// Texto pequeno sob a entrada de cada plano:
window.SB.entradaNota='A entrada é única, paga só no início, e cobre a implantação e a manutenção do sistema.';
// O que todos os planos incluem (aparece como etiquetas no topo da janela). Apague a linha para não mostrar.
window.SB.planoItens=['Agendamento online 24 horas','Painel no celular','Lembretes de horário pelo WhatsApp','Suporte direto comigo'];
// Divulgação no site de cada loja (faixa "Desenvolvido por" no topo, botão animado e convite "Quer ter seu site?" no fim). false = desligado em todos os sites.
window.SB.anuncioDev=true;
// Data final da promoção (AAAA-MM-DD). Passou da data, os preços riscados e as etiquetas de promoção somem sozinhos. Deixe '' para sem data.
window.SB.promoAte='';
// Preços diferentes para um cliente (conforme o domínio dele). Se o domínio estiver aqui, esta lista vale no lugar da de cima. Exemplo:
// window.PLANOS_POR_DOMINIO={'barbeariadojoao.com.br':[{nome:'Mensal',preco:'R$ 89',per:'por mês'}]};
window.PLANOS_POR_DOMINIO={};
