const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:400,height:500}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8765/arv.html?px=4');await p.waitForFunction(()=>window.ok,null,{timeout:60000});
const TIPOS=[{cor:'verde'},{cor:'verde2'},{cor:'praca'},{tipo:'pinho',cor:'pinho'},{cor:'rosa',flor:1},{cor:'amarelo',flor:1},{tipo:'araucaria',cor:'arauc'},{tipo:'coqueiro',cor:'coco'},{cor:'roxo',flor:1},{cor:'manga',fruta:1,alt:1.08},{tipo:'moita',cor:'moita',alt:1.35},{cor:'praca',miuda:1,alt:.72}];
fs.mkdirSync('arvf2',{recursive:true});
for(let t=0;t<TIPOS.length;t++)for(let v=0;v<3;v++){const o=Object.assign({estilo:'A',seed:t*17+v*5+3},TIPOS[t]);o.alt=(o.alt||1)*(.92+v*.09);const d=await p.evaluate(o=>foto(o),o);fs.writeFileSync(`arvf2/${t}_${v}.png`,Buffer.from(d.split(',')[1],'base64'))}
console.log(errs);await b.close()})();
