// Roteiro do vídeo da Play Store (60 fps). Cada cena: frames, setup(c), at{frame:fn}, cada(c,f), cap:[[texto,ini,fim]...]
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const camLerp=(a,b)=>async(c,f,n)=>{const k=ease(Math.min(1,f/(n-1)));await c.E(([a,b,k])=>{const t=window.__t;t.follow=null;t.cam.x=(a[0]+(b[0]-a[0])*k)*32;t.cam.y=(a[1]+(b[1]-a[1])*k)*32;t.cam.z=a[2]+(b[2]-a[2])*k},[a,b,k])};
const longe=c=>c.E(()=>{const e=window.__t.eu;e.rm=null;e.x=-60*32;e.y=-60*32;e.path=[]});
const fala=(id,txt,d=3.4)=>c=>c.E(([id,txt,d])=>{const t=window.__t;const o=id==='ton'?t.tonhao:t.others.get(id);if(o)t.say(o,txt,d,true)},[id,txt,d]);
const pessoa=(id,nome,x,y,extra)=>({id,nome,x,y,extra:extra||{}});
const poe=lista=>c=>c.E(L=>{const t=window.__t;for(const p of L){t.others.set(p.id,Object.assign({id:p.id,nome:p.nome,nivel:3+(p.nome.length*7)%40,v:t.visFromName(p.nome+'_v'),x:p.x*32,y:p.y*32,tx:p.x*32,ty:p.y*32,dir:1,ph:0,moving:false,hidden:false,seen:true,isPlayer:true,remote:true,bub:null,blinkT:2,driving:null,beer:false,work:0},p.extra))}},lista);
const barCheio=c=>c.E(()=>{const t=window.__t,R=window.__dbg.residents,ss=t.seats;const pick=[...ss.filter(s=>s.kind==='banqueta').slice(1,6),...ss.filter(s=>s.kind==='sinuca'),...ss.filter(s=>s.kind==='mesa').slice(0,4)];
 R.forEach((r,i)=>{const s=pick[i];if(!s)return;t.leave(r);r.place='bar';r.seat=s;s.occ=r;r.x=s.x*32;r.y=s.y*32;r.path=[];r.state='stay';r.beer=s.kind!=='sinuca';r.until=t.gm+9999;r.nextOrder=t.gm+9999;r.phase='seated';r.hidden=false;t.sitDown(r)})});
const sala=c=>c.E(()=>{const R=window.__t.eu.rm.R;return[(R.x0+R.x1+1)/2,(R.y0+R.y1+1)/2]});
const moveisCasa=[{t:'tapete',x:4,y:3},{t:'sofa',x:3,y:2},{t:'tv',x:4,y:6,r:2},{t:'planta',x:1,y:1},{t:'estante',x:7,y:1},{t:'poltrona',x:7,y:4,r:3},{t:'abajur',x:2,y:2},{t:'planta',x:8,y:6},{t:'aquario',x:0,y:4,r:1},{t:'mesinha',x:5,y:4}];
const poeMoveis=(n,lista)=>c=>c.E(async([n,lista])=>{const t=window.__t;t.L.cm=t.L.cm||{};t.L.cm[n]={moveis:lista.map(m=>({t:m.t,x:m.x,y:m.y,a:0,r:m.r||0})),geladeira:{}};t.lsave();await t.carregaMoveis()},[n,lista]);

module.exports={
 intro:{frames:300,setup:async c=>{await c.E(()=>{window.__H=10.5});await longe(c)},cada:camLerp([31,27,.62],[50,40,.72]),
  cap:[['🏙️ Uma cidade inteira para viver com os amigos',40,285]]},

 conversa:{frames:390,setup:async c=>{await c.E(()=>{window.__H=10.5});await longe(c);
   await c.E(()=>{const t=window.__t,P=t.PRACA_SEATS;const L=[['f_0','Júlia',P[0]],['f_1','Rafa',P[1]],['f_2','Bia',P[2]],['f_3','Leo',P[3]],['f_6','Duda',P[6]],['f_7','Caio',P[7]]];
    for(const [id,n,s] of L)t.others.set(id,{id,nome:n,nivel:4+n.length*5,v:t.visFromName(n+'_v'),x:s.x*32,y:s.y*32,tx:s.x*32,ty:s.y*32,dir:s.dir,ph:0,moving:false,hidden:false,seen:true,isPlayer:true,remote:true,bub:null,blinkT:2,driving:null,beer:false,work:0,sit:true,back:!!s.back,frente:!!s.frente})});
},
  cada:camLerp([23.1,41.0,2.7],[23.1,41.1,3.05]),
  at:{8:fala('f_0','E aí, galera! 👋',2.2),72:fala('f_6','Bora pro Bar do Tonhão hoje?',2.2),137:fala('f_2','Bora! Quem perder na sinuca paga 🎱',2.2),202:fala('f_1','Comprei minha casa nova! 🏠',2.2),267:fala('f_7','Que massa! Me chama pra conhecer',2.2),330:fala('f_3','Hoje tô de plantão na polícia 🚓',2.2)},
  cap:[['💬 Converse com gente de verdade',30,370]]},

 bar:{frames:330,setup:async c=>{await c.E(()=>{window.__H=10.5});await longe(c);await barCheio(c)},cada:camLerp([22.8,21.6,2.9],[25.0,22.0,2.7]),
  at:{15:fala('ton','Saindo uma gelada! 🍺',3.5),170:fala('ton','Hoje tem pastel quentinho!',3.5)},
  cap:[['🍺 Bar do Tonhão: senta que a gelada já vem',30,310]]},

 sinuca1:{frames:200,setup:async c=>{await c.E(()=>{window.__H=10.5});await longe(c);await barCheio(c);
   await poe([pessoa('s_0','Marcão',25.6,21.75,{dir:1,beer:true}),pessoa('s_1','Tati',26.7,21.65,{dir:-1})])(c)},
  cada:camLerp([26.4,22.7,3.0],[26.4,22.8,3.35]),at:{20:fala('s_1','Essa bola é minha! 🎱',3)},
  cap:[['🎱 Sinuca com a galera',20,200]]},

 sinuca2:{frames:330,setup:async c=>{await c.E(()=>{window.__H=10.5;const t=window.__t;t.eu.x=26*32;t.eu.y=24.5*32;t.eu.rm=null;t.abrirSinuca(false)})},
  cada:async(c,f)=>{await c.E(f=>{const s=window.__t.sin;if(!s)return;const cb=s.b[0];
    if(f===40){s.aim={x0:cb.x,y0:cb.y,x:cb.x,y:cb.y}}
    if(f>40&&f<100&&s.aim){const k=(f-40)/60;s.aim.x=cb.x-k*175;s.aim.y=cb.y+k*4}
    if(f===110&&s.aim){const a=s.aim,dx=a.x0-a.x,dy=a.y0-a.y,d=Math.hypot(dx,dy);s.aim=null;const fz=Math.pow(Math.min(d,180)/180,1.25)*1350+60;cb.vx=dx/d*fz;cb.vy=dy/d*fz;cb.sl=1;s.tacadas--;s.moving=true}},f)},
  cap:[['🎱 Sinuca com a galera',0,320]]},

 policia:{frames:360,setup:async c=>{await c.E(()=>{window.__H=10.5;const t=window.__t,e=t.eu;e.rm=null;e.x=40*32;e.y=31.5*32;e.path=[];t.trabalho={job:'policia',inicio:Date.now()};e.gM=1;e.sirM=2;e.giro=true;t.follow=e;t.cam.x=e.x;t.cam.y=e.y;t.cam.z=1.9;t.irPara(57.5*32,31.5*32,()=>t.irPara(57.5*32,52*32))})},
  cada:c=>c.E(()=>{window.__t.cam.z=2.55}),
  cap:[['🚓 Seja policial e faça a ronda',30,340]]},

 ambulancia:{frames:330,setup:async c=>{await c.E(()=>{window.__H=10.5;const t=window.__t,e=t.eu;e.rm=null;e.x=96*32;e.y=72.6*32;e.path=[];t.trabalho={job:'medico',inicio:Date.now(),veic:true};e.gM=2;e.sirM=3;e.giro=true;t.follow=e;t.cam.x=e.x;t.cam.y=e.y;t.cam.z=1.9;t.irPara(62*32,72.6*32)})},
  cada:c=>c.E(()=>{window.__t.cam.z=2.55}),
  cap:[['🚑 Salve vidas no SAMU',30,310]]},

 casa:{frames:460,setup:async c=>{await c.E(()=>{window.__H=10.5;const t=window.__t,h=t.houses.find(h=>h.n===107);t.L.casas={107:1};t.L.me.casa_id=107;t.eu.casa_id=107;t.casasInfo.set(107,{dono:t.eu.id,nome:t.eu.nome});t.L.cm={107:{moveis:[],geladeira:{}}};t.lsave();t.entrarSala(h)});
   for(let i=0;i<20;i++)await c.step(1);const m=await sala(c);c.m=m;await c.E(()=>{const e=window.__t.eu;e.x+=0})},
  cada:async(c,f,n)=>{const m=c.m,k=ease(Math.min(1,f/(n-1)));await c.E(([m,k])=>{const t=window.__t;t.follow=null;t.cam.x=(m[0]-.45)*32;t.cam.y=(m[1]+.25)*32;t.cam.z=2.35+k*.3},[m,k])},
  at:{40:c=>c.E(()=>window.__t.mobilia()),130:c=>c.E(()=>window.__t.fecharMob()),
   ...Object.fromEntries(moveisCasa.map((_,i)=>[150+i*24,poeMoveis(107,moveisCasa.slice(0,i+1))]))},
  cap:[['🛋️ Decore sua casa do seu jeito',30,440]]},

 aptofora:{frames:230,setup:async c=>{await c.E(()=>{window.__H=10.5});await longe(c)},cada:camLerp([6,-8.2,1.8],[13.5,-8.7,1.9]),
  cap:[['🏢 Apartamentos para alugar ou comprar',25,230]]},

 aptodentro:{frames:190,setup:async c=>{await c.E(()=>{window.__H=10.5;const t=window.__t,ap=t.APTOS[20];t.L.casas={[ap.n]:1};t.lsave();t.entrarSala(ap);t.eu.v=Object.assign({},t.eu.v)});for(let i=0;i<10;i++)await c.step(1);
   const n=await c.E(()=>{const t=window.__t,R=t.eu.rm.R;t.eu.x=(R.x0+5.5)*32;t.eu.y=(R.y0+4.6)*32;t.eu.path=[];t.eu.dir=-1;return t.APTOS[20].n});await poeMoveis(n,[{t:'tapete',x:2,y:2},{t:'sofa',x:1,y:1},{t:'tv',x:2,y:5,r:2},{t:'planta',x:0,y:0},{t:'poltrona',x:5,y:3,r:3},{t:'abajur',x:4,y:1}])(c);c.m=await sala(c)},
  cada:async(c,f,n)=>{const m=c.m,k=ease(f/(n-1));await c.E(([m,k])=>{const t=window.__t;t.follow=null;t.cam.x=(m[0]-.3)*32;t.cam.y=(m[1]+.6)*32;t.cam.z=3.4+k*.3},[m,k])},
  cap:[['🏢 Apartamentos para alugar ou comprar',0,185]]},

 casamento:{frames:560,setup:async c=>{await c.E(()=>{window.__H=10.5;const t=window.__t,eu=t.eu;eu.v=Object.assign({},t.visFromName('Lucas Promo 7'),{sexo:0});
   const v=t.visFromName('Ana Clara');v.sexo=1;t.others.set('r_ana',{id:'r_ana',nome:'Ana Clara',nivel:12,v,x:eu.x+15,y:eu.y,tx:eu.x+15,ty:eu.y,dir:-1,ph:0,moving:false,hidden:false,seen:true,isPlayer:true,remote:true,bub:null,blinkT:2,driving:null,beer:false,work:0});
   t.iniciarCasamento(eu.id,'r_ana')});await c.step(30);
   await c.E(()=>{const b=document.getElementById('trOk');b&&b.click();window.__t.onEv({i:'r_ana',k:'casPronto',t:{tipo:'vestido',mod:'vestidoLongo',cor:0,veu:1}})});await c.step(220);
   await c.E(()=>{const t=window.__t,a=t.others.get('r_ana');a.x=t.eu.x+28;a.y=t.eu.y-17;a.tx=a.x;a.ty=a.y;a.rm='c'+t.eu.rm.n;const key=a.rm;
    const G=[['Bia',79.2,120.6],['Leo',80.0,120.6],['Rafa',84.0,120.6],['Duda',84.8,120.6],['Caio',79.2,122.4],['Tati',84.4,122.4],['Júlia',80.0,122.4]];
    G.forEach(([n,x,y],i)=>t.others.set('gu'+i,{id:'gu'+i,nome:n,nivel:5+i*3,v:t.visFromName(n+'_v'),x:x*32,y:y*32,tx:x*32,ty:y*32,dir:1,ph:0,moving:false,hidden:false,seen:true,isPlayer:true,remote:true,bub:null,blinkT:2,driving:null,beer:false,work:0,sit:true,back:true,rm:key}));
    const C=t.CAS;C.resp[C.a]=1;C.t0=Date.now()-19000;C.feito={s0:1,1:1,5:1,10:1,17:1};C.fala=C.bn+', você aceita '+C.an+' para amar e respeitar?';document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden'))});await c.step(20)},
  cada:async(c,f,n)=>{const k=ease(f/(n-1));await c.E(k=>{const t=window.__t;t.follow=null;t.cam.x=82.1*32;t.cam.y=(118.6+k*.2)*32;t.cam.z=2.9+k*.35},k)},
  at:{50:c=>c.E(()=>{const t=window.__t;t.onEv({i:'r_ana',k:'casAltar',ok:1});const C=t.CAS;if(C)C.t0=Date.now()-22600})},
  cap:[['💍 Encontre seu amor e case na igreja',30,540]]},

 celular:{frames:430,setup:async c=>{await c.E(()=>{window.__H=10.5;const t=window.__t;t.L.me.inv=100000;t.L.me.invg=23450;t.L.me.dinheiro=152340;t.lsave()});await longe(c);await barCheio(c);
   await c.E(()=>{const t=window.__t;t.cam.x=23.8*32;t.cam.y=21.6*32;t.cam.z=2.3;t.follow=null;t.abrirCelular();document.getElementById('cel').style.transform='translateY(110%) scale(1.3)'})},
  cada:async(c,f)=>{await c.E(f=>{const el=document.getElementById('cel');const k=Math.max(0,Math.min(1,(f-15)/26)),e=1-Math.pow(1-k,3);el.style.transformOrigin='50% 50%';el.style.transform='translateY('+((1-e)*110)+'%) scale(1.3)';const t=window.__t;t.cam.x=(23.8+f*.002)*32},f)},
  at:{160:c=>c.E(()=>window.__t.celAbrirApp('banco'))},
  cap:[['📱 Celular com mensagens, amigos e banco',45,155],['🏦 Veja seu saldo e faça o dinheiro render',175,420]]},

 fim:{frames:400,setup:async c=>{await c.E(()=>{window.__H=16.4});await longe(c)},cada:async(c,f,n)=>{await camLerp([38,30,.6],[46,36,.66])(c,f,n);await c.E(f=>window.__logo(Math.max(0,Math.min(1,(f-50)/40))),f)}}
};
