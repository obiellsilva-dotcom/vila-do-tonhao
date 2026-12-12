// node rec.js cena [prev]  -> grava quadros 60 fps; prev = só fotos de conferência
const base=require('./base.js'),fs=require('fs'),cp=require('child_process');const [cena,modo]=process.argv.slice(2);const C=require(process.env.CENAS||'./cenas.js')[cena];
(async()=>{const c=await base();const {pg,E,step}=c;const prev=modo==='prev';
 await E(sv=>{const t=window.__t;t.eu.nome='Lucas';t.L.me.nome='Lucas';if(!sv)t.eu.v=t.visFromName('Lucas Promo 7');document.querySelectorAll('.modal,.sheet').forEach(m=>m.classList.add('hidden'))},!!C.semVis);
 await step(5);if(C.setup)await C.setup(c);await step(3);
 const out=__dirname+'/fr/'+cena;fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});const t0=Date.now();
 for(let f=0;f<C.frames;f++){if(C.at&&C.at[f])await C.at[f](c);if(C.cada)await C.cada(c,f,C.frames);
  let txt=null,sub=null,a=0,k=99;for(const [t,su,i,e,m] of (C.cap||[])){if(f>=i&&f<=e){txt=t;sub=su;const fi=Math.min(1,(f-i)/6),fo=Math.min(1,(e-f)/8);if(m==='meio'){k=99;a=1}else if(m==='ult'){k=99;a=fo}else if(m==='ini'){k=f-i;a=fi}else{k=f-i;a=Math.min(fi,fo)}if(i===0&&!C.popIni&&!m){a=fo;k=99}}}
  await E(([t,s,a,k])=>window.__ad(t,s,a,k),[txt,sub,Math.max(0,a),k]);
  await step(1);
  if(!prev||f%Math.floor(C.frames/4)===0||f===C.frames-1)await pg.screenshot({path:out+'/'+String(f).padStart(5,'0')+'.jpg',type:'jpeg',quality:prev?70:93})}
 const errs=c.er.filter(x=>!/musicas/.test(x));await c.b.close();
 if(!prev)cp.execSync(`ffmpeg -y -loglevel error -framerate 60 -i ${out}/%05d.jpg -c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p ${__dirname}/fr/${cena}.mp4`);
 console.log(cena,'ok',((Date.now()-t0)/1000|0)+'s','erros:',errs.slice(0,4))})();
