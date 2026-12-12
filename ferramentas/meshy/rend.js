const {chromium}=require('playwright');const fs=require('fs');
// node rend.js arquivo.glb clipe quadros celula saida.png [indice]
(async()=>{const [glb,clip,fr,cell,out,idx,tex,hair,hc]=process.argv.slice(2);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('C',m.text())});
await p.goto('http://localhost:8320/render.html');await p.waitForFunction(()=>window.pronto);
const r=await p.evaluate(([g,c,f,s,i,t,h,hc])=>window.render(g,c,+f,+s,+i,t,h,hc),[glb,clip,fr,cell,idx||0,tex&&tex!=='-'?tex:null,hair||null,hc||null]);fs.writeFileSync(out,Buffer.from(r.png.split(',')[1],'base64'));console.log(r.clips.join(' | '),JSON.stringify(await p.evaluate(()=>window.__fit||null)));await b.close()})();
