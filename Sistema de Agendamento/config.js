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
//   nome | preco (valor grande) | per (ex.: "por mês") | obs (linhas curtas separadas por |) | de (preço antigo riscado, opcional)
//   entrada (taxa única de implantação e manutenção, paga só na primeira vez)
//   selo (etiqueta no topo do cartão, opcional) | destaque:true (cartão em dourado) | promo:true (some sozinho quando passar a data de promoAte)
// A entrada é de R$ 149,99 (à vista, ou 2x no cartão com juros) e só aparece nos planos que têm o campo entrada (o anual e o teste grátis não têm). NÃO se repete na renovação.
window.SB.planos=[
 {nome:'Teste grátis',preco:'Grátis',per:'por 7 dias',obs:'Sem compromisso|Use o sistema e decida depois',teste:true},
 {nome:'Mensal',preco:'R$ 110,00',per:'por mês',entrada:'R$ 149,99 (até 3x sem juros)',obs:'Fidelidade de 6 meses|Entrada única só no início',selo:'Mais escolhido',destaque:true},
 {nome:'Anual',preco:'R$ 1.199,99',per:'à vista',parc:'ou 3x de R$ 399,99 sem juros',obs:'Fidelidade de 12 meses|R$ 100 por mês, 9% menos que o mensal|Sem entrada',de:'R$ 1.319,99',selo:'Melhor preço',promo:true}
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
