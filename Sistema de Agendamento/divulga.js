// Divulgação do desenvolvedor no site de cada loja:
//  - faixa no topo: "Desenvolvido por ..." + botão animado
//  - convite no fim da página: "Quer ter seu site de agendamento?"
// Qualquer toque abre a tabela de planos (a mesma do config.js); cada plano abre o WhatsApp de quem vende.
// Para desligar em todos os sites: no config.js use window.SB.anuncioDev=false
(function(){
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const planos=()=>{const m=window.PLANOS_POR_DOMINIO||{};return m[location.hostname]||(window.SB&&SB.planos)||[]};
 const wa=E=>{const n=String(E.devwa||'').replace(/\D/g,'');return n?(window.D&&D.wa?D.wa(n):n):''};

 function abre(E){
  const B=window.SB||{},fim=!!B.promoAte&&new Date(B.promoAte+'T23:59:59')<new Date(),num=wa(E);if(!num)return;
  const link=txt=>'https://wa.me/'+num+'?text='+encodeURIComponent(txt);
  const base='Olá! Vi o site de agendamento da '+(E.nome||'uma loja')+' e quero um igual para o meu negócio';
  const L=planos().filter(x=>x&&x.nome&&x.preco).map(x=>fim&&x.promo?{...x,de:'',selo:''}:x);
  if(!L.length){window.open(link(base+'.'),'_blank','noopener');return}
  const itens=(B.planoItens||[]).map(t=>'<span>'+esc(t)+'</span>').join(''),
   ate=!fim&&B.promoAte?new Date(B.promoAte+'T12:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}):'';
  let d=document.getElementById('dpl');if(!d){d=document.createElement('dialog');d.id='dpl';d.className='pln';document.body.appendChild(d)}
  d.innerHTML='<form method="dialog"><button class="x" value="cancel" aria-label="Fechar">&times;</button>'
   +'<header class="hd2"><h2>Quer ter seu site de agendamento?</h2><p class="sub">Um site igual a este para o seu negócio. Toque no plano e fale direto comigo no WhatsApp.</p>'
   +(ate?'<p class="pr">Promoção de lançamento até '+ate+'</p>':'')+(itens?'<div class="inc">'+itens+'</div>':'')+'</header>'
   +'<div class="gr">'+L.map(pl=>{
     const t=base+'. Tenho interesse no plano *'+pl.nome+'* ('+pl.preco+(pl.per?' '+pl.per:'')+(pl.entrada?', mais entrada de '+pl.entrada:'')+').';
     return '<a class="pl'+(pl.destaque?' dst':'')+'" target="_blank" rel="noopener" href="'+esc(link(t))+'">'
      +(pl.selo?'<em>'+esc(pl.selo)+'</em>':'')+'<span class="nm">'+esc(pl.nome)+'</span>'
      +'<div class="vl">'+(pl.de?'<s>'+esc(pl.de)+'</s>':'')+'<strong>'+esc(pl.preco)+'</strong></div>'
      +'<span class="pe">'+esc(pl.per||'')+'</span>'
      +(pl.entrada?'<p class="en"><b>+ '+esc(pl.entrada)+'</b> de entrada<small>'+esc(B.entradaNota||'Manutenção e implantação, paga uma única vez.')+'</small></p>':'')
      +(pl.primeiro?'<p class="pg">Para começar: <b>'+esc(pl.primeiro)+'</b></p>':'')
      +(pl.obs?'<p class="ob">'+esc(pl.obs)+'</p>':'')
      +'<span class="go">Escolher este plano</span></a>'}).join('')+'</div>'
   +'<p class="ft">Atendimento direto pelo WhatsApp. Nenhum pagamento é feito aqui no site.</p></form>';
  d.showModal();try{document.activeElement.blur()}catch(e){}
 }

 function monta(E){
  if(!E||(window.SB&&SB.anuncioDev===false)||document.getElementById('devbar'))return;
  const nome=E.dev||'Mudinho Dev',tem=!!wa(E);
  const topo=document.querySelector('header.top'),rodape=document.querySelector('footer.foot');
  // faixa do topo
  const bar=document.createElement('div');bar.id='devbar';bar.className='devbar';
  bar.innerHTML='<span>Desenvolvido por <b>'+esc(nome)+'</b></span>'+(tem?'<button type="button" class="btn gold sm dvcta" data-dvp>Quero um site assim</button>':'');
  if(topo)topo.parentNode.insertBefore(bar,topo);else document.body.prepend(bar);
  // convite no fim da página
  if(tem&&rodape){const s=document.createElement('section');s.className='querSite';
   s.innerHTML='<div class="qs"><p class="mut sm">Gostou deste site?</p><h3>Quer ter seu site de agendamento?</h3><p class="mut sm">Igual a este, com a sua marca, para o seu negócio.</p><button type="button" class="btn gold dvcta" data-dvp>Quero o meu site</button></div>';
   rodape.parentNode.insertBefore(s,rodape)}
  document.addEventListener('click',e=>{if(e.target.closest('[data-dvp]'))abre(E)});
 }
 window.Divulga={monta,abre};
})();
