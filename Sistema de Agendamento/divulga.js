// Divulgação do desenvolvedor no site de cada loja:
//  - fim da página: UM botão animado "Quero um site assim" (site do cliente e página de cancelar).
//    O "Desenvolvido por ..." fica só no rodapé do site (cliente.js), não mais no topo.
// Qualquer toque abre a tabela de planos (a mesma do config.js); cada plano abre o WhatsApp de quem vende.
// Para desligar em todos os sites: no config.js use window.SB.anuncioDev=false
(function(){
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const planos=()=>{const m=window.PLANOS_POR_DOMINIO||{};return m[location.hostname]||(window.SB&&SB.planos)||[]};
 const wa=E=>{const n=String(E.devwa||'').replace(/\D/g,'');return n?(window.D&&D.wa?D.wa(n):n):''};

 const prc=s=>esc(s).replace(/R\$/g,'<span class="cs">R$</span>');
 function abre(E){
  const B=window.SB||{},fim=!!B.promoAte&&new Date(B.promoAte+'T23:59:59')<new Date(),num=wa(E);if(!num)return;
  const link=txt=>'https://wa.me/'+num+'?text='+encodeURIComponent(txt);
  // Mensagem do WhatsApp: título em negrito (*...*), linhas em branco para respirar e dados em lista (o WhatsApp não aceita outra fonte)
  const msg=pl=>['🤝 *INTERESSE EM UM SITE DE AGENDAMENTO*','━━━━━━━━━━━━━━━',''].concat(['Olá! Conheci '+(E.nome?'o site de agendamento da *'+E.nome+'*':'um site de agendamento')+' e quero um igual para o meu negócio.',''],pl?['📌 *Plano:* '+pl.nome,'💰 *Valor:* '+pl.preco+(pl.per?' '+pl.per:'')].concat(pl.entrada?['🧾 *Entrada:* '+pl.entrada]:[],['']):[],['_Pode me passar mais informações? Obrigado!_ 🙏']).join('\n');
  const L=planos().filter(x=>x&&x.nome&&x.preco).map(x=>fim&&x.promo?{...x,de:'',selo:''}:x);
  if(!L.length){window.open(link(msg()),'_blank','noopener');return}
  const itens=(B.planoItens||[]).map(t=>'<span>'+esc(t)+'</span>').join(''),
   ate=!fim&&B.promoAte?new Date(B.promoAte+'T12:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}):'';
  let d=document.getElementById('dpl');if(!d){d=document.createElement('dialog');d.id='dpl';d.className='pln';document.body.appendChild(d)}
  d.innerHTML='<form method="dialog"><button class="x" value="cancel" aria-label="Fechar">&times;</button>'
   +'<header class="hd2"><h2>Quer ter seu site de agendamento?</h2><p class="sub">Um site igual a este para o seu negócio. Toque no plano e fale direto comigo no WhatsApp.</p>'
   +(ate?'<p class="pr">Promoção de lançamento até '+ate+'</p>':'')+(itens?'<div class="inc">'+itens+'</div>':'')+'</header>'
   +'<div class="gr">'+L.map(pl=>{
     const t=msg(pl);
     return '<a class="pl'+(pl.destaque?' dst':'')+(pl.teste?' tst':'')+'" target="_blank" rel="noopener" href="'+esc(link(t))+'">'
      +(pl.selo?'<em>'+esc(pl.selo)+'</em>':'')+'<span class="nm">'+esc(pl.nome)+'</span>'
      +'<div class="vl">'+(pl.de?'<s>'+esc(pl.de).replace(/R\$\s*/g,'')+'</s>':'')+'<strong>'+prc(pl.preco)+'</strong></div>'
      +'<span class="pe">'+esc(pl.per||'')+'</span>'+(pl.parc?'<span class="pc">'+esc(pl.parc)+'</span>':'')
      +(pl.entrada?'<div class="rw t"><span>Entrada única</span><b>'+esc(pl.entrada)+'</b></div>':'')
      +(pl.obs?'<p class="ob">'+String(pl.obs).split('|').map(t=>'<span>'+esc(t.trim())+'</span>').join('')+'</p>':'')
      +'<span class="go">Escolher este plano</span></a>'}).join('')+'</div>'
   +'<p class="ft">'+esc(B.entradaNota||'')+(B.entradaNota?'<br>':'')+'Atendimento direto pelo WhatsApp. Nenhum pagamento é feito aqui no site.</p></form>';
  d.showModal();try{document.activeElement.blur()}catch(e){}
 }

 function monta(E){
  if(!E||(window.SB&&SB.anuncioDev===false)||document.querySelector('.querSite'))return;
  const tem=!!wa(E);if(!tem)return;
  const rodape=document.querySelector('footer.foot'),s=document.createElement('section');s.className='querSite';
  s.innerHTML='<div class="qs"><p>Quer ter um site de agendamento igual a este?</p><button type="button" class="btn gold dvcta" data-dvp>Quero testar grátis</button></div>';
  if(rodape)rodape.parentNode.insertBefore(s,rodape);
  else{const m=document.querySelector('main');if(m)m.after(s);else document.body.appendChild(s)}
  document.addEventListener('click',e=>{if(e.target.closest('[data-dvp]'))abre(E)});
 }
 window.Divulga={monta,abre};
})();
