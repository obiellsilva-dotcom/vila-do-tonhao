// node caps.js nome -> foto em pé do jogo (sem HUD) em caps/nome.png
const base=require('./base.js');const CN=require('./cenas.js');const nome=process.argv[2];
const cam=(x,y,z)=>c=>c.E(([x,y,z])=>{const t=window.__t;t.follow=null;t.cam.x=x*32;t.cam.y=y*32;t.cam.z=z},[x,y,z]);
const segue=async(c,n,dx,dy,z)=>{for(let i=0;i<n;i++){await c.E(([dx,dy,z])=>{const t=window.__t,e=t.eu;t.follow=null;t.cam.x=e.x+dx*32;t.cam.y=e.y+dy*32;t.cam.z=z},[dx,dy,z]);await c.step(1)}};
const run=async(c,sc,n)=>{if(sc.setup)await sc.setup(c);for(let f=0;f<n;f++){if(sc.at&&sc.at[f])await sc.at[f](c);await c.step(1)}};
const SH={
 cidade:async c=>{await CN.bar.setup(c);await cam(23.6,21.9,2.0)(c);await c.E(()=>{const t=window.__t;t.say(t.tonhao,'Saindo uma gelada! 🍺',9,true)});await c.step(40)},
 casamento:async c=>{await run(c,CN.casamento,215);await cam(83.1,118.6,2.25)(c);await c.E(()=>{const C=window.__t.CAS;if(C)C.fala='Pode beijar! 💋'});await c.step(2)},
 policia:async c=>{await c.E(()=>{window.__H=10.5;const t=window.__t,e=t.eu;e.rm=null;e.x=57*32;e.y=72.6*32;e.path=[];t.trabalho={job:'policia',inicio:Date.now()};e.gM=1;e.sirM=2;e.giro=true;t.irPara(76*32,72.6*32)});await segue(c,95,-1.2,-3.2,2.15)},
 samu:async c=>{await c.E(()=>{window.__H=10.5;const t=window.__t,e=t.eu;e.rm=null;e.x=99*32;e.y=72.6*32;e.path=[];t.trabalho={job:'medico',inicio:Date.now(),veic:true};e.gM=2;e.sirM=3;e.giro=true;t.irPara(80*32,72.6*32)});await segue(c,90,-2.6,-3.0,2.15)},
 prefeito:async c=>{await c.E(()=>{window.__H=10.5;const t=window.__t,e=t.eu;e.rm=null;e.x=43.5*32;e.y=76.6*32;e.path=[];t.trabalho={job:'prefeito',inicio:Date.now(),duster:true};t.irPara(44.3*32,76.6*32)});for(let i=0;i<60;i++){await cam(44.4,75.6,2.05)(c);await c.step(1)}},
 casa:async c=>{await run(c,CN.casa,400);await c.E(()=>{const t=window.__t;const R=t.eu.rm.R;t.eu.x=(R.x0+6.5)*32;t.eu.y=(R.y0+4.8)*32;t.eu.dir=-1;t.cam.x=(R.x0+5.3)*32;t.cam.y=(R.y0+3.6)*32;t.cam.z=2.15});await c.step(2)},
 trabalho:async c=>{await c.E(()=>{window.__H=10.5});await CN.bar.setup(c);await c.E(()=>{const t=window.__t;t.iniciarTurno('bar',Date.now(),600)});await c.step(60)},
 sinuca:async c=>{await run(c,CN.sinuca2,150)}
};
(async()=>{const c=await base(400,800,2.7);await c.E(()=>{const t=window.__t;t.eu.nome='Lucas';t.L.me.nome='Lucas';t.eu.v=t.visFromName('Lucas Promo 7');window.__cap(null,0)});await c.step(3);
 await SH[nome](c);await c.E(()=>window.__cap(null,0));await c.pg.screenshot({path:__dirname+'/caps/'+nome+'.png'});console.log(nome,c.er.filter(x=>!/musicas/.test(x)).slice(0,3));await c.b.close()})();
