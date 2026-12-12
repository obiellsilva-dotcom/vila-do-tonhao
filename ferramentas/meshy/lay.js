const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
// node lay.js config.json pastaSaida prefixo
(async()=>{const cfg=JSON.parse(fs.readFileSync(process.argv[2]));const out=process.argv[3],pre=process.argv[4];fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('C',m.text())});
await p.goto('http://localhost:8320/layers.html');await p.waitForFunction(()=>window.pronto);
const r=await p.evaluate(c=>window.camadas(c),cfg);for(const [k,v] of Object.entries(r.saidas))fs.writeFileSync(path.join(out,pre+'_'+k+'.png'),Buffer.from(v.split(',')[1],'base64'));
if(cfg.camada.tipo==='corpo')fs.writeFileSync(path.join(out,pre+'_cabeca.json'),JSON.stringify(r.cabeca));console.log('ok',pre,Object.keys(r.saidas).join(','));await b.close()})();
