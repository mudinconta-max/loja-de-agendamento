/* Cartaz com QR Code (A4) — gera o cartaz da loja em SVG, baixa em PNG ou imprime/salva em PDF.
   Usa a logo, o nome, a cor e o tipo de negócio já cadastrados. Não depende de internet nem de banco. */
(function(){
var W=1050,H=1485;
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function url(){return location.origin+location.pathname.replace(/[^\/]*$/,'')}
function cores(){var S=window.Seg;try{var p=S.paleta(S.nome,S.custom);return{a:p[0],b:p[1]}}catch(e){return{a:'#2563eb',b:'#1e3a8a'}}}
function linhas(n){n=String(n||'').trim()||'Sua loja';if(n.length<=15)return[n];var m=n.length/2,best=-1,d=1e9;for(var i=0;i<n.length;i++)if(n[i]==' '&&Math.abs(i-m)<d){d=Math.abs(i-m);best=i}
 return best<0?[n]:[n.slice(0,best),n.slice(best+1)]}
function qr(txt,x,y,t){var q=qrcode(0,'M');q.addData(txt);q.make();var n=q.getModuleCount(),c=t/n,d='';
 for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k))d+='M'+(x+k*c).toFixed(2)+' '+(y+r*c).toFixed(2)+'h'+(c+.4).toFixed(2)+'v'+(c+.4).toFixed(2)+'h-'+(c+.4).toFixed(2)+'z';
 return'<path d="'+d+'" fill="#111"/>'}
/* E = dados da loja (nome, instagram, endereco); logo = data URL da logo (ou vazio) */
function svg(E,logo){
 var C=cores(),Sg=(window.Seg&&Seg.atual)||{},ln=linhas(E.nome),mx=Math.max.apply(null,ln.map(function(x){return x.length})),
 big=Math.max(46,Math.min(ln.length>1?92:112,Math.floor(940/(mx*.72)))),gap=Math.round(big*1.08),
 ig=(window.D&&D.ig)?D.ig(E.instagram):'',end=String(E.endereco||'').trim(),
 sub=(Sg.escolha?Sg.escolha+' e o melhor horário':'Escolha o melhor horário'),
 y0=logo?(ln.length>1?468:500):(ln.length>1?352:410),
 s='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" font-family="Helvetica,Arial,sans-serif">'
 +'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+C.a+'"/><stop offset="1" stop-color="'+C.b+'"/></linearGradient>'
 +'<clipPath id="lc"><circle cx="'+W/2+'" cy="215" r="112"/></clipPath></defs>'
 +'<rect width="'+W+'" height="'+H+'" fill="#fff"/>'
 +'<path d="M0 0H'+W+'V665Q'+W/2+' 745 0 665Z" fill="url(#g)"/>'
 +'<circle cx="'+(W-70)+'" cy="60" r="150" fill="#fff" opacity=".07"/><circle cx="50" cy="560" r="110" fill="#fff" opacity=".07"/>';
 if(logo)s+='<circle cx="'+W/2+'" cy="215" r="126" fill="#fff"/><image href="'+logo+'" xlink:href="'+logo+'" x="'+(W/2-112)+'" y="103" width="224" height="224" preserveAspectRatio="xMidYMid slice" clip-path="url(#lc)"/>';
 ln.forEach(function(x,i){s+='<text x="'+W/2+'" y="'+(y0+i*gap)+'" text-anchor="middle" font-size="'+big+'" font-weight="800" fill="#fff">'+esc(x.toUpperCase())+'</text>'});
 var box=430,qy=806,bx=(W-box)/2;
 s+='<text x="'+W/2+'" y="632" text-anchor="middle" font-size="46" font-weight="700" fill="#fff" opacity=".92">Agende pelo celular</text>'
  +'<rect x="'+(bx-34)+'" y="'+(qy-34)+'" width="'+(box+68)+'" height="'+(box+68)+'" rx="40" fill="#fff" stroke="'+C.a+'" stroke-width="10"/>'
  +qr(url(),bx,qy,box)
  +'<text x="'+W/2+'" y="1318" text-anchor="middle" font-size="38" font-weight="800" fill="#111">Aponte a câmera para o QR Code</text>'
  +'<text x="'+W/2+'" y="1362" text-anchor="middle" font-size="29" fill="#555">'+esc(sub)+'</text>';
 if(ig)s+='<text x="'+W/2+'" y="'+(end?1426:1446)+'" text-anchor="middle" font-size="36" font-weight="800" fill="'+C.a+'">@'+esc(ig)+'</text>';
 if(end)s+='<text x="'+W/2+'" y="'+(ig?1462:1440)+'" text-anchor="middle" font-size="24" fill="#666">'+esc(end.length>70?end.slice(0,68)+'…':end)+'</text>';
 return s+'</svg>'}
/* baixa a logo como data URL (precisa de CORS liberado; se falhar, o cartaz sai só com o nome) */
function logoData(u){if(!u)return Promise.resolve('');return fetch(u,{mode:'cors'}).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){return new Promise(function(ok,no){var f=new FileReader();f.onload=function(){ok(f.result)};f.onerror=no;f.readAsDataURL(b)})}).catch(function(){return''})}
function png(E,logo){return new Promise(function(ok,no){var sc=1654/W,cv=document.createElement('canvas');cv.width=Math.round(W*sc);cv.height=Math.round(H*sc);
 var im=new Image(),u=URL.createObjectURL(new Blob([svg(E,logo)],{type:'image/svg+xml'}));
 im.onload=function(){var c=cv.getContext('2d');c.drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);cv.toBlob(function(b){b?ok(b):no()},'image/png')};
 im.onerror=function(){URL.revokeObjectURL(u);no()};im.src=u})}
function baixa(blob,nome){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}
function imprime(E,logo){var f=document.createElement('iframe');f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
 var d=f.contentWindow.document;d.open();d.write('<!doctype html><html><head><meta charset="utf-8"><title>Cartaz</title><style>@page{size:A4;margin:0}html,body{margin:0;padding:0}svg{display:block;width:210mm;height:297mm}</style></head><body>'+svg(E,logo)+'</body></html>');d.close();
 setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){}setTimeout(function(){f.remove()},60000)},350)}

/* ----- Arte para Stories (1080x1920): horários livres + QR Code. info = {dia, data, slots:[...], vazio:''} ----- */
var SW=1080,SH=1920;
function storySvg(E,logo,info){
 info=info||{};var C=cores(),ln=linhas(E.nome),mx=Math.max.apply(null,ln.map(function(x){return x.length})),
  big=Math.max(44,Math.min(ln.length>1?78:92,Math.floor(900/(mx*.72)))),gap=Math.round(big*1.1),
  ig=(window.D&&D.ig)?D.ig(E.instagram):'',end=String(E.endereco||'').trim(),sl=(info.slots||[]).slice(0,12),
  y0=logo?486:400,ult=y0+(ln.length-1)*gap,yT=ult+78,yTop=yT+162,
  s='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 '+SW+' '+SH+'" width="'+SW+'" height="'+SH+'" font-family="Helvetica,Arial,sans-serif">'
  +'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+C.a+'"/><stop offset="1" stop-color="'+C.b+'"/></linearGradient>'
  +'<clipPath id="lc"><circle cx="'+SW/2+'" cy="318" r="80"/></clipPath></defs>'
  +'<rect width="'+SW+'" height="'+SH+'" fill="url(#g)"/>'
  +'<circle cx="'+(SW-60)+'" cy="170" r="230" fill="#fff" opacity=".06"/><circle cx="40" cy="1180" r="190" fill="#fff" opacity=".06"/><circle cx="'+(SW-120)+'" cy="1500" r="150" fill="#fff" opacity=".05"/>';
 if(logo)s+='<circle cx="'+SW/2+'" cy="318" r="90" fill="#fff"/><image href="'+logo+'" xlink:href="'+logo+'" x="'+(SW/2-80)+'" y="238" width="160" height="160" preserveAspectRatio="xMidYMid slice" clip-path="url(#lc)"/>';
 ln.forEach(function(x,i){s+='<text x="'+SW/2+'" y="'+(y0+i*gap)+'" text-anchor="middle" font-size="'+big+'" font-weight="800" fill="#fff">'+esc(x.toUpperCase())+'</text>'});
 s+='<text x="'+SW/2+'" y="'+yT+'" text-anchor="middle" font-size="30" font-weight="700" letter-spacing="7" fill="#fff" opacity=".85">HORÁRIOS LIVRES</text>'
  +'<text x="'+SW/2+'" y="'+(yT+80)+'" text-anchor="middle" font-size="82" font-weight="800" fill="#fff">'+esc(info.dia||'Hoje')+'</text>'
  +'<text x="'+SW/2+'" y="'+(yT+128)+'" text-anchor="middle" font-size="34" fill="#fff" opacity=".9">'+esc(info.data||'')+'</text>';
 var fim=yTop;
 if(!sl.length){
  s+='<rect x="94" y="'+yTop+'" width="892" height="280" rx="44" fill="#fff" opacity=".16"/>'
   +'<text x="'+SW/2+'" y="'+(yTop+122)+'" text-anchor="middle" font-size="62" font-weight="800" fill="#fff">'+esc(info.vazio||'Agenda cheia')+'</text>'
   +'<text x="'+SW/2+'" y="'+(yTop+190)+'" text-anchor="middle" font-size="34" fill="#fff" opacity=".9">Veja outros dias pelo QR Code</text>';
  fim=yTop+280;
 }else{
  var cw=280,ch=92,gx=26,gy=26,linhasN=Math.ceil(sl.length/3);
  for(var i=0;i<sl.length;i++){var r=Math.floor(i/3),k=i%3,naLinha=Math.min(3,sl.length-r*3),off=(3-naLinha)*(cw+gx)/2,
    x=94+off+k*(cw+gx),y=yTop+r*(ch+gy);
   s+='<rect x="'+x+'" y="'+y+'" width="'+cw+'" height="'+ch+'" rx="30" fill="#fff"/>'
    +'<text x="'+(x+cw/2)+'" y="'+(y+ch/2+18)+'" text-anchor="middle" font-size="52" font-weight="800" fill="#14112b">'+esc(sl[i])+'</text>'}
  fim=yTop+linhasN*(ch+gy)-gy;
 }
 var cy=Math.min(Math.max(fim+70,1250),1330),host=location.host;
 s+='<rect x="90" y="'+cy+'" width="900" height="300" rx="44" fill="#fff"/>'
  +qr(url(),126,cy+30,240)
  +'<text x="410" y="'+(cy+104)+'" font-size="44" font-weight="800" fill="#111">Agende pelo celular</text>'
  +'<text x="410" y="'+(cy+150)+'" font-size="28" fill="#555">Aponte a câmera para o QR Code</text>'
  +'<text x="410" y="'+(cy+212)+'" font-size="'+(ig?38:30)+'" font-weight="800" fill="'+C.a+'">'+(ig?'@'+esc(ig):esc(host.length>30?host.slice(0,29)+'…':host))+'</text>';
 if(ig&&end)s+='<text x="410" y="'+(cy+256)+'" font-size="23" fill="#666">'+esc(end.length>44?end.slice(0,42)+'…':end)+'</text>';
 return s+'</svg>'}
function storyPng(E,logo,info){return new Promise(function(ok,no){var cv=document.createElement('canvas');cv.width=SW;cv.height=SH;
 var im=new Image(),u=URL.createObjectURL(new Blob([storySvg(E,logo,info)],{type:'image/svg+xml'}));
 im.onload=function(){cv.getContext('2d').drawImage(im,0,0,SW,SH);URL.revokeObjectURL(u);cv.toBlob(function(b){b?ok(b):no()},'image/png')};
 im.onerror=function(){URL.revokeObjectURL(u);no()};im.src=u})}
window.Cartaz={svg:svg,logoData:logoData,png:png,baixa:baixa,imprime:imprime,url:url,storySvg:storySvg,storyPng:storyPng};
})();
