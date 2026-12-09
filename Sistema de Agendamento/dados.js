// Camada de dados. Hoje usa localStorage (so neste navegador).
// Na etapa do banco, so este arquivo troca para o Supabase.
(()=>{const K='ag_loja_v1',z=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());
const m=h=>{const[a,b]=h.split(':');return+a*60+ +b},hm=n=>z(n/60|0)+':'+z(n%60);
function seed(){const t=iso(new Date());return{
 empresa:{nome:'Barbearia Mathias Gomes',whatsapp:'5584999999999',instagram:'',endereco:'Rua Gilberto Roberto Gomes, 550, Cajupiranga, Parnamirim – RN'},
 cfg:{dias:{0:0,1:0,2:1,3:1,4:1,5:1,6:1},abre:'09:00',fecha:'20:00',pausaIni:'12:00',pausaFim:'13:00',passo:40},
 barbeiros:[{id:1,nome:'Mathias',dono:1},{id:2,nome:'Gustavo'}],
 servicos:[{id:1,nome:'Corte',min:40,valor:40,ativo:1},{id:2,nome:'Barba',min:30,valor:30,ativo:1},{id:3,nome:'Corte + barba',min:70,valor:65,ativo:1}],
 repasses:[],
 ag:[{id:1,b:1,s:1,data:t,hora:'09:00',nome:'Carlos Silva',tel:'84988880001',status:'confirmado',ex:1},{id:2,b:1,s:3,data:t,hora:'10:20',nome:'João Pedro',tel:'84988880002',status:'pendente',ex:1},{id:3,b:1,s:2,data:t,hora:'11:40',nome:'André Lima',tel:'84988880003',status:'pendente',ex:1}]}}
window.D={iso,m,hm,
 esc:s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),
 wa:t=>{t=t.replace(/\D/g,'');return t.length<=11?'55'+t:t},
 load(){let s;try{s=JSON.parse(localStorage.getItem(K))}catch(e){}if(!s){s=seed();this.save(s)}if(!s.repasses)s.repasses=[];
 // migração: equipe antiga (Mathias, Lucas, Rafael) vira Mathias (dono) + Gustavo
 const tira=s.barbeiros.filter(b=>/^(lucas|rafael)$/i.test(b.nome)).map(b=>b.id);
 if(tira.length||!s.barbeiros.some(b=>b.dono)){s.barbeiros=s.barbeiros.filter(b=>!tira.includes(b.id));
  let g=s.barbeiros.find(b=>/^gustavo$/i.test(b.nome));if(!g){g={id:s.barbeiros.some(b=>b.id==2)?Date.now():2,nome:'Gustavo'};s.barbeiros.push(g)}
  s.ag.forEach(a=>{if(tira.includes(a.b))a.b=g.id});if(!s.barbeiros.some(b=>b.dono))s.barbeiros[0].dono=1;this.save(s)}
 return s},
 save(s){localStorage.setItem(K,JSON.stringify(s))},
 // 'ok' | 'fora' (fora do expediente/pausa) | 'ocupado'
 livre(s,b,data,ini,dur){const c=s.cfg,e=ini+dur;
  if(ini<m(c.abre)||e>m(c.fecha)||(ini<m(c.pausaFim)&&e>m(c.pausaIni)))return'fora';
  return s.ag.some(x=>x.b==b&&x.data==data&&(x.status=='pendente'||x.status=='confirmado')&&ini<m(x.hora)+(s.servicos.find(v=>v.id==x.s)||{min:40}).min&&e>m(x.hora))?'ocupado':'ok'}};
// Instagram: o dono digita só o @; o link é montado aqui. Mapa: montado a partir do endereço.
Object.assign(D,{
 ig:v=>String(v||'').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/[\/?#].*$/,'').replace(/^@+/,''),
 igUrl:h=>'https://instagram.com/'+h,
 mapa:e=>e.endereco&&e.endereco.trim()?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(e.endereco.trim()):(e.mapa||'')});
// Acessos (preview): ficam no mesmo armazenamento da Central DEV. No banco, viram Supabase Auth + papéis por loja.
Object.assign(D,{
 sha:async s=>{try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return s}},
 devLoad(){let d;try{d=JSON.parse(localStorage.getItem('ag_dev_v1'))}catch(e){}
  d=d||{pw:'',lojas:[{id:1,nome:this.load().empresa.nome,dom:['localhost'],mail:'dono@email.com',ativa:1,logo:'',banner:'',entrada:'',dev:'',devwa:''}]};
  // acesso inicial do dono (senha só da prévia: dono123)
  d.lojas.forEach(l=>{if(!l.acessos)l.acessos=[{id:1,mail:l.mail,pw:'',ini:'dono123',tipo:'dono'}]});return d},
 achaAcesso(mail){mail=(mail||'').trim().toLowerCase();for(const l of this.devLoad().lojas){const a=l.acessos.find(x=>x.mail.toLowerCase()==mail);if(a)return{l,a}}return null},
 sessao(){let m;try{m=localStorage.getItem('ag_sessao')}catch(e){}const r=m&&this.achaAcesso(m);return r?{mail:r.a.mail,tipo:r.a.tipo,b:r.a.b,loja:r.l}:null},
 async entrar(mail,pw){const r=this.achaAcesso(mail);if(!r)return null;const ok=r.a.pw?await this.sha(pw)==r.a.pw:pw==r.a.ini;if(!ok)return null;localStorage.setItem('ag_sessao',r.a.mail);return r},
 sair(){try{localStorage.removeItem('ag_sessao')}catch(e){}}});
})();
