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
//   entrada (taxa única de implantação e manutenção, paga só na primeira vez) | primeiro (soma para começar: entrada + 1º pagamento)
//   selo (etiqueta no topo do cartão, opcional) | destaque:true (cartão em dourado) | promo:true (some sozinho quando passar a data de promoAte)
// Entrada fixa de R$ 149,99 em todos os planos. A entrada NÃO se repete na renovação. Fidelidade: Semanal 3 meses, Mensal 6 meses, Anual 12 meses.
window.SB.planos=[
 {nome:'Semanal',preco:'R$ 29,99',per:'por semana',entrada:'R$ 149,99',primeiro:'R$ 179,98',obs:'Fidelidade de 3 meses. Equivale a cerca de R$ 130 por mês.'},
 {nome:'Mensal',preco:'R$ 89',per:'por mês',entrada:'R$ 149,99',primeiro:'R$ 238,99',obs:'Fidelidade de 6 meses. Economiza cerca de 30% em relação ao semanal.',selo:'Mais escolhido',destaque:true},
 {nome:'Anual',preco:'R$ 79',per:'por mês',entrada:'R$ 149,99',primeiro:'R$ 228,99',obs:'Fidelidade de 12 meses. O menor preço por mês.',selo:'Melhor preço'}
];
// Texto pequeno sob a entrada de cada plano:
window.SB.entradaNota='Manutenção e implantação do sistema. Paga uma única vez, só no início.';
// O que todos os planos incluem (aparece como etiquetas no topo da janela). Apague a linha para não mostrar.
window.SB.planoItens=['Agendamento online 24 horas','Painel no celular','Lembretes de horário pelo WhatsApp','Suporte direto comigo'];
// Divulgação no site de cada loja (faixa "Desenvolvido por" no topo, botão animado e convite "Quer ter seu site?" no fim). false = desligado em todos os sites.
window.SB.anuncioDev=true;
// Data final da promoção (AAAA-MM-DD). Passou da data, os preços riscados e as etiquetas de promoção somem sozinhos. Deixe '' para sem data.
window.SB.promoAte='';
// Preços diferentes para um cliente (conforme o domínio dele). Se o domínio estiver aqui, esta lista vale no lugar da de cima. Exemplo:
// window.PLANOS_POR_DOMINIO={'barbeariadojoao.com.br':[{nome:'Mensal',preco:'R$ 89',per:'por mês'}]};
window.PLANOS_POR_DOMINIO={};
