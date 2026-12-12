// Roteiro "NESTE JOGO VOCÊ PODE..." (vertical, 60 fps). Reaproveita as cenas de cenas.js com legendas e tempos novos.
const A=require('./cenas.js');
const VP=(item,emo)=>`<span style="font-size:.62em;color:#fff">você pode</span><br><em>${item}</em> ${emo}`;
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,eOut=t=>1-Math.pow(1-t,3);
const camLerp=(a,b,fn=ease)=>async(c,f,n)=>{const k=fn(Math.min(1,f/(n-1)));await c.E(([a,b,k])=>{const t=window.__t;t.follow=null;t.cam.x=(a[0]+(b[0]-a[0])*k)*32;t.cam.y=(a[1]+(b[1]-a[1])*k)*32;t.cam.z=a[2]+(b[2]-a[2])*k},[a,b,k])};
const veic=(job,x0,y0,x1,y1,z=3.4)=>c=>c.E(([job,x0,y0,x1,y1,z])=>{const t=window.__t,e=t.eu;e.rm=null;e.driving=false;e.x=x0*32;e.y=y0*32;e.path=[];e.bub=null;
 t.trabalho=job==='policia'?{job:'policia',inicio:Date.now()}:{job,inicio:Date.now(),veic:true};e.gM=job==='policia'?1:job==='medico'?2:0;e.sirM=job==='policia'?2:job==='medico'?3:0;e.giro=job==='policia'||job==='medico';
 t.follow=e;t.cam.x=e.x;t.cam.y=e.y;t.cam.z=z;t.irPara(x1*32,y1*32)},[job,x0,y0,x1,y1,z]);
const TR='<span style="font-size:.62em;color:#fff">você pode</span><br><em>TRABALHAR</em> 💼';
module.exports={
 gancho:{...A.gancho,frames:150,cada:camLerp([40,34,.55],[24.2,22.2,2.6],eOut),cap:[['NESTE JOGO<br>VOCÊ <em>PODE...</em> 🎮','jogo grátis e online',0,148]]},
 trabalhar:{frames:255,setup:veic('policia',40,31.5,57.5,31.5),
  at:{85:veic('medico',96,72.6,62,72.6),170:veic('oficina',57.5,52,57.5,31.5)},
  cada:c=>c.E(()=>{window.__t.cam.z=3.4;window.__t.eu.bub=null}),
  cap:[[TR,'🚓 policial',2,84,'ini'],[TR,'🚑 médico do SAMU',85,169,'meio'],[TR,'🔧 mecânico e mais 15',170,252,'ult']]},
 casa:{...A.casa,frames:180,at:Object.fromEntries(Object.entries(A.casa.at).map(([k,v])=>[Math.round(k*.7),v])),cap:[[VP('COMPRAR SUA CASA','🏠'),'e decorar do seu jeito',4,177]]},
 namorar:{...A.namoro,frames:190,cap:[[VP('NAMORAR','😘'),null,4,187]]},
 casar:{...A.casamento,frames:200,cap:[[VP('CASAR NA IGREJA','💍'),null,4,197]]},
 carro:{...A.carro,frames:140,cap:[[VP('COMPRAR SEU CARRO','🚗'),null,4,137]]},
 moto:{frames:140,setup:async c=>{await c.E(()=>{window.__H=11;const t=window.__t,e=t.eu;e.rm=null;e.pet=null;t.trabalho=null;e.carro='moto';e.driving=true;e.x=62*32;e.y=72.6*32;e.path=[];e.bub=null;t.follow=e;t.cam.x=e.x;t.cam.y=e.y;t.cam.z=3.6;t.irPara(96*32,72.6*32)});await c.step(30)},
  cada:c=>c.E(()=>{window.__t.cam.z=3.6;window.__t.eu.bub=null}),cap:[[VP('TER SUA MOTO','🏍️'),null,4,137]]},
 loja:{...A.negocio,frames:170,cap:[[VP('ABRIR SUA LOJA','🏪'),'lanchonete · loja de roupas',4,167]]},
 amigos:{...A.bar,frames:150,cap:[['Tudo isso com<br><em>gente de verdade</em> 🌎','jogue online com amigos',4,147]]},
 fim:{...A.fim,frames:220}
};
