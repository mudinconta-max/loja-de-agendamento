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
