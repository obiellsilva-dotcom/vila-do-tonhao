// Roteiro do ANÚNCIO (vertical, 60 fps). cap: [[texto(html), subtítulo, ini, fim]]
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,eOut=t=>1-Math.pow(1-t,3);
const camLerp=(a,b,fn=ease)=>async(c,f,n)=>{const k=fn(Math.min(1,f/(n-1)));await c.E(([a,b,k])=>{const t=window.__t;t.follow=null;t.cam.x=(a[0]+(b[0]-a[0])*k)*32;t.cam.y=(a[1]+(b[1]-a[1])*k)*32;t.cam.z=a[2]+(b[2]-a[2])*k},[a,b,k])};
const longe=c=>c.E(()=>{const e=window.__t.eu;e.rm=null;e.x=-60*32;e.y=-60*32;e.path=[]});
const fala=(id,txt,d=2.6)=>c=>c.E(([id,txt,d])=>{const t=window.__t;const o=id==='ton'?t.tonhao:id==='eu'?t.eu:t.others.get(id);if(o)t.say(o,txt,d,true)},[id,txt,d]);
const P=(id,nome,x,y,extra)=>({id,nome,x,y,extra:extra||{}});
const poe=lista=>c=>c.E(L=>{const t=window.__t;for(const p of L){t.others.set(p.id,Object.assign({id:p.id,nome:p.nome,nivel:3+(p.nome.length*7)%40,v:t.visFromName(p.nome+'_v'),x:p.x*32,y:p.y*32,tx:p.x*32,ty:p.y*32,dir:1,ph:0,moving:false,hidden:false,seen:true,isPlayer:true,remote:true,bub:null,blinkT:2,driving:null,beer:false,work:0},p.extra))}},lista);
const barCheio=c=>c.E(()=>{const t=window.__t,R=window.__dbg.residents,ss=t.seats;const pick=[...ss.filter(s=>s.kind==='banqueta').slice(1,6),...ss.filter(s=>s.kind==='sinuca'),...ss.filter(s=>s.kind==='mesa').slice(0,4)];
 R.forEach((r,i)=>{const s=pick[i];if(!s)return;t.leave(r);r.place='bar';r.seat=s;s.occ=r;r.x=s.x*32;r.y=s.y*32;r.path=[];r.state='stay';r.beer=s.kind!=='sinuca';r.until=t.gm+9999;r.nextOrder=t.gm+9999;r.phase='seated';r.hidden=false;t.sitDown(r)})});
const sala=c=>c.E(()=>{const R=window.__t.eu.rm.R;return[(R.x0+R.x1+1)/2,(R.y0+R.y1+1)/2]});
const moveisCasa=[{t:'tapete',x:4,y:3},{t:'sofa',x:3,y:2},{t:'tv',x:4,y:6,r:2},{t:'planta',x:1,y:1},{t:'estante',x:7,y:1},{t:'poltrona',x:7,y:4,r:3},{t:'abajur',x:2,y:2},{t:'planta',x:8,y:6},{t:'aquario',x:0,y:4,r:1},{t:'mesinha',x:5,y:4}];
const poeMoveis=(n,lista)=>c=>c.E(async([n,lista])=>{const t=window.__t;t.L.cm=t.L.cm||{};t.L.cm[n]={moveis:lista.map(m=>({t:m.t,x:m.x,y:m.y,a:0,r:m.r||0})),geladeira:{}};t.lsave();await t.carregaMoveis()},[n,lista]);
const LOOKS=['Lucas Promo 7','Marina Look 2','Rafa Estilo 9','Bia Moda 4','Caio Festa 1','Duda Verão 3','Leo Noite 8','Tati Praia 5'];

const veic=(job,x0,y0,x1,y1,z=3.1)=>c=>c.E(([job,x0,y0,x1,y1,z])=>{const t=window.__t,e=t.eu;e.rm=null;e.driving=false;e.x=x0*32;e.y=y0*32;e.path=[];e.bub=null;
 t.trabalho=job==='policia'?{job:'policia',inicio:Date.now()}:{job,inicio:Date.now(),veic:true};e.gM=job==='policia'?1:job==='medico'?2:0;e.sirM=job==='policia'?2:job==='medico'?3:0;e.giro=job==='policia'||job==='medico';
 t.follow=e;t.cam.x=e.x;t.cam.y=e.y;t.cam.z=z;t.irPara(x1*32,y1*32)},[job,x0,y0,x1,y1,z]);
const TRAB='Mais de <em>18 trabalhos</em> 💼';

module.exports={
 // 1) GANCHO: deixa claro que é um JOGO e que é a sua segunda vida
 gancho:{frames:170,popIni:1,setup:async c=>{await c.E(()=>{window.__H=11});await longe(c);await barCheio(c)},cada:camLerp([42,36,.5],[24.2,22.2,2.5],eOut),
  cap:[['🎮 Este <em>JOGO</em> é a<br>sua <em>segunda vida</em>','viva a vida que você quiser',0,168]]},

 // 2) PERSONAGEM
 visual:{frames:170,semVis:1,setup:async c=>{await c.E(()=>{window.__H=11;const t=window.__t,e=t.eu;e.rm=null;e.x=54*32;e.y=28.75*32;e.path=[];e.dir=1;e.bub=null;t.follow=null;t.cam.x=e.x-24;t.cam.y=e.y-24;t.cam.z=6})},
  cada:async(c,f,n)=>{await c.E(([f,n,L])=>{const t=window.__t,e=t.eu;const i=Math.floor((f-4)/22);if(f>=4&&f%22===4){e.v=t.visFromName(L[i%L.length]);t.lancaReacao(e,e,'✨')}e.bub=null;t.cam.z=6+.5*f/n;t.follow=null;t.cam.x=e.x-24;t.cam.y=e.y-24},[f,n,LOOKS])},
  cap:[['Crie seu <em>personagem</em> 😎','roupas · barbas · acessórios',4,166]]},

 // 3) NAMORO: emoji e beijo
 namoro:{frames:250,setup:async c=>{await c.E(()=>{window.__H=11;const t=window.__t,e=t.eu;e.rm=null;e.x=54.2*32;e.y=28.8*32;e.path=[];e.dir=1;e.bub=null;e.v=Object.assign({},t.visFromName('Lucas Promo 7'),{sexo:0})});
   await poe([P('bia','Bia',54.67,28.8,{dir:-1}),P('g1','Rafa',53.3,28.45,{dir:1}),P('g2','Duda',55.55,28.5,{dir:-1}),P('g3','Caio',53.55,29.35,{dir:1}),P('g4','Júlia',55.3,29.45,{dir:-1})])(c);
   await c.E(()=>{const t=window.__t,b=t.others.get('bia');b.v=Object.assign({},t.visFromName('Bia Moda 4'),{sexo:1})})},
  cada:async(c,f,n)=>{await c.E(()=>{window.__t.eu.bub=null});await camLerp([53.75,28.1,4.8],[53.85,28.2,5.3])(c,f,n)},
  at:{10:c=>c.E(()=>{const t=window.__t;t.lancaReacao(t.eu,t.others.get('bia'),'😘')}),34:c=>c.E(()=>{const t=window.__t;t.lancaReacao(t.others.get('bia'),t.eu,'❤️')}),
   52:c=>c.E(()=>{const t=window.__t;t.lancaReacao(t.others.get('g1'),t.eu,'🔥');t.lancaReacao(t.others.get('g2'),t.others.get('bia'),'😍')}),
   80:fala('bia','Vem cá, meu amor 😘',2.2),96:c=>c.E(()=>{const t=window.__t;t.comecarInter(t.eu,t.others.get('bia'),'beijo')}),
   150:c=>c.E(()=>{const t=window.__t;t.lancaReacao(t.others.get('g3'),t.eu,'👏');t.lancaReacao(t.others.get('g4'),t.others.get('bia'),'❤️')})},
  cap:[['Faça amigos<br>e <em>namore</em> 😘',null,4,246]]},

 // 4) CASAMENTO
 casamento:{frames:260,setup:async c=>{await c.E(()=>{window.__H=11;const t=window.__t,eu=t.eu;eu.v=Object.assign({},t.visFromName('Lucas Promo 7'),{sexo:0});
   const v=t.visFromName('Ana Clara');v.sexo=1;t.others.set('r_ana',{id:'r_ana',nome:'Ana Clara',nivel:12,v,x:eu.x+15,y:eu.y,tx:eu.x+15,ty:eu.y,dir:-1,ph:0,moving:false,hidden:false,seen:true,isPlayer:true,remote:true,bub:null,blinkT:2,driving:null,beer:false,work:0});
   t.iniciarCasamento(eu.id,'r_ana')});await c.step(30);
   await c.E(()=>{const b=document.getElementById('trOk');b&&b.click();window.__t.onEv({i:'r_ana',k:'casPronto',t:{tipo:'vestido',mod:'vestidoLongo',cor:0,veu:1}})});await c.step(220);
   await c.E(()=>{const t=window.__t,a=t.others.get('r_ana');a.x=t.eu.x+28;a.y=t.eu.y-17;a.tx=a.x;a.ty=a.y;a.rm='c'+t.eu.rm.n;const key=a.rm;
    const G=[['Bia',79.2,120.6],['Leo',80.0,120.6],['Rafa',84.0,120.6],['Duda',84.8,120.6],['Caio',79.2,122.4],['Tati',84.4,122.4],['Júlia',80.0,122.4]];
    G.forEach(([n,x,y],i)=>t.others.set('gu'+i,{id:'gu'+i,nome:n,nivel:5+i*3,v:t.visFromName(n+'_v'),x:x*32,y:y*32,tx:x*32,ty:y*32,dir:1,ph:0,moving:false,hidden:false,seen:true,isPlayer:true,remote:true,bub:null,blinkT:2,driving:null,beer:false,work:0,sit:true,back:true,rm:key}));
    const C=t.CAS;C.resp[C.a]=1;C.t0=Date.now()-19000;C.feito={s0:1,1:1,5:1,10:1,17:1};C.fala=C.bn+', você aceita '+C.an+' para amar e respeitar?';document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden'))});await c.step(20)},
  cada:async(c,f,n)=>{const k=ease(f/(n-1));await c.E(k=>{const t=window.__t;t.follow=null;t.cam.x=82.1*32;t.cam.y=(118.6+k*.2)*32;t.cam.z=2.95+k*.35},k)},
  at:{10:c=>c.E(()=>{const t=window.__t;t.onEv({i:'r_ana',k:'casAltar',ok:1});const C=t.CAS;if(C)C.t0=Date.now()-22600})},
  cap:[['<em>Case</em> na igreja 💍',null,4,256]]},

 // 5) CASA: móveis aparecendo
 casa:{frames:230,setup:async c=>{await c.E(()=>{window.__H=11;const t=window.__t,h=t.houses.find(h=>h.n===107);t.L.casas={107:1};t.L.me.casa_id=107;t.eu.casa_id=107;t.casasInfo.set(107,{dono:t.eu.id,nome:t.eu.nome});t.L.cm={107:{moveis:[],geladeira:{}}};t.lsave();t.entrarSala(h)});
   for(let i=0;i<20;i++)await c.step(1);await c.E(()=>{window.__t.eu.bub=null});c.m=await sala(c)},
  cada:async(c,f,n)=>{const m=c.m,k=ease(Math.min(1,f/(n-1)));await c.E(([m,k])=>{const t=window.__t;t.follow=null;t.eu.bub=null;t.cam.x=(m[0]-.45)*32;t.cam.y=(m[1]+.25)*32;t.cam.z=2.4+k*.3},[m,k])},
  at:Object.fromEntries(moveisCasa.map((_,i)=>[8+i*16,poeMoveis(107,moveisCasa.slice(0,i+1))])),
  cap:[['Compre e <em>reforme</em><br>sua casa 🏠','mais de 100 móveis',4,226]]},

 // 6) HORTA: canteiros com plantas em fases diferentes
 horta:{frames:170,setup:async c=>{c.h=await c.E(()=>{const t=window.__t;const L=t.LOTES.find(l=>l.beds&&l.beds.length>=3)||t.LOTES.find(l=>l.beds&&l.beds.length);const PL=['tomate','morango','milho','alface','cenoura'];const H={};
   L.beds.forEach((b,i)=>{const p=PL[i%PL.length],hr={alface:2,tomate:4,cenoura:6,morango:8,milho:6}[p]||4;H[i]={planta:p,em:new Date(Date.now()-hr*36e5*[.99,.7,.99,.4,.99][i%5]).toISOString()}});t.HORTA.set(L.n,H);
   const b0=L.beds[0],b1=L.beds[L.beds.length-1],e=t.eu;e.rm=null;e.x=(b0[0]+1.6)*32;e.y=(b0[1]+2.2)*32;e.path=[];e.bub=null;e.dir=-1;window.__H=9.5;return[(b0[0]+b1[0])/2+1,(b0[1]+b1[1])/2+1.2]})},
  cada:async(c,f,n)=>{const h=c.h;await camLerp([h[0]-1.3,h[1]-1.3,5.2],[h[0]-1.3,h[1]-1.1,5.8])(c,f,n);await c.E(()=>{window.__t.eu.bub=null})},
  at:{40:c=>c.E(()=>{const t=window.__t;t.lancaReacao(t.eu,t.eu,'🍅')}),95:c=>c.E(()=>{const t=window.__t;t.lancaReacao(t.eu,t.eu,'🍓')})},
  cap:[['Plante e colha<br>na sua <em>horta</em> 🌱',null,4,166]]},

 // 7) PETS
 pets:{frames:190,setup:async c=>{await c.E(()=>{window.__H=11;const t=window.__t,e=t.eu;e.rm=null;e.x=53.6*32;e.y=28.9*32;e.path=[];e.bub=null;e.dir=1;e.pet='vip_dragao';e.v=t.visFromName('Lucas Promo 7')});
   await poe([P('p1','Bia',55.4,28.6,{dir:-1,pet:'gato'}),P('p2','Rafa',53.0,29.5,{dir:1,pet:'cachorro'}),P('p3','Duda',55.9,29.7,{dir:-1,pet:'capivara'})])(c);
   await c.E(()=>{const t=window.__t;t.irPara(55.0*32,28.95*32)})},
  cada:async(c,f,n)=>{await c.E(()=>{window.__t.eu.bub=null});await camLerp([53.6,28.4,5.6],[54.0,28.55,6.0])(c,f,n)},
  cap:[['Tenha seus <em>pets</em> 🐶','cachorro · gato · capivara · dragão',4,186]]},

 // 8) CARRO
 carro:{frames:170,setup:async c=>{await c.E(()=>{window.__H=11;const t=window.__t,e=t.eu;e.rm=null;e.pet=null;t.trabalho=null;e.carro='esportivo';e.driving=true;e.x=40*32;e.y=31.5*32;e.path=[];e.bub=null;t.follow=e;t.cam.x=e.x;t.cam.y=e.y;t.cam.z=3.2;t.irPara(57.5*32,31.5*32)})},
  cada:c=>c.E(()=>{window.__t.cam.z=3.2;window.__t.eu.bub=null}),
  cap:[['Compre seu <em>carro</em> 🚗',null,4,166]]},

 // 9) NEGÓCIO PRÓPRIO
 negocio:{frames:190,setup:async c=>{await c.E(()=>{window.__H=11;const t=window.__t;t.eu.driving=false;t.entrarSala(t.PUBB.lanchonete)});for(let i=0;i<20;i++)await c.step(1);await c.E(()=>{const t=window.__t,R=t.eu.rm.R,key='c'+t.eu.rm.n;t.eu.bub=null;t.eu.x=(R.x0+3.2)*32;t.eu.y=(R.y0+3)*32;t.eu.dir=1;
    [['Bia',5.2,3.4,-1],['Rafa',6.6,4.6,-1],['Duda',3.6,5.4,1],['Caio',8,3.2,-1]].forEach(([n,x,y,d],i)=>t.others.set('cl'+i,{id:'cl'+i,nome:n,nivel:6+i*4,v:t.visFromName(n+'_v'),x:(R.x0+x)*32,y:(R.y0+y)*32,tx:(R.x0+x)*32,ty:(R.y0+y)*32,dir:d,ph:0,moving:false,hidden:false,seen:true,isPlayer:true,remote:true,bub:null,blinkT:2,driving:null,beer:false,work:0,rm:key}))});c.m=await sala(c)},
  at:{30:fala('cl0','Um hambúrguer, por favor! 🍔',2.4),100:fala('cl2','Que lanche bom! 😋',2.2)},
  cada:async(c,f,n)=>{const m=c.m,k=ease(Math.min(1,f/(n-1)));await c.E(([m,k])=>{const t=window.__t;t.follow=null;t.eu.bub=null;t.cam.x=(m[0]-1.2)*32;t.cam.y=(m[1]-.7)*32;t.cam.z=2.5+k*.3},[m,k])},
  cap:[['Tenha seu próprio<br><em>negócio</em> 🏪','lanchonete · loja de roupas',4,186]]},

 // 10) TRABALHOS: cortes rápidos
 trabalhos:{frames:425,setup:veic('policia',40,31.5,57.5,31.5),
  at:{85:veic('medico',96,72.6,62,72.6),170:veic('oficina',57.5,52,57.5,31.5),255:veic('lixeiro',62,72.6,96,72.6),340:veic('padaria',41,31.5,57.5,31.5)},
  cada:c=>c.E(()=>{window.__t.cam.z=3.1;window.__t.eu.bub=null}),
  cap:[[TRAB,'🚓 Policial',2,84,'ini'],[TRAB,'🚑 Médico do SAMU',85,169,'meio'],[TRAB,'🔧 Mecânico',170,254,'meio'],[TRAB,'🗑️ Lixeiro',255,339,'meio'],[TRAB,'🚚 Entregador',340,421,'ult']]},

 // 11) BAR com os amigos
 bar:{frames:140,setup:async c=>{await c.E(()=>{window.__H=11;const t=window.__t;t.trabalho=null;t.eu.driving=false});await longe(c);await barCheio(c)},cada:camLerp([22.8,21.6,2.9],[24.0,21.9,2.8]),
  at:{8:fala('ton','Saindo uma gelada! 🍺',2.4)},
  cap:[['Curta com<br>os <em>amigos</em> 🍺🎱',null,4,136]]},

 // 12) FINAL
 fim:{frames:270,setup:async c=>{await c.E(()=>{window.__H=17.2});await longe(c)},cada:async(c,f,n)=>{await camLerp([30,29,.62],[40,36,.7])(c,f,n);await c.E(f=>window.__fim(Math.max(0,Math.min(1,(f-12)/26))),f)}}
};
