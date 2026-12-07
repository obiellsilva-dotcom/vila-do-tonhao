// abre a cópia, carrega com o relógio controlado e devolve a página pronta
const {chromium}=require('playwright');
module.exports=async(W=1280,H=720,dsf=1.5)=>{const b=await chromium.launch({args:['--use-gl=angle','--enable-gpu-rasterization','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:dsf});const er=[];pg.on('pageerror',e=>er.push(e.message));pg.on('requestfailed',r=>er.push('rf:'+r.url().slice(-60)));
 await pg.goto('file://'+__dirname+'/g/index.html');for(let i=0;i<400;i++){await pg.evaluate(()=>window.__step&&window.__step(50));await pg.waitForTimeout(80);if(i>40&&await pg.evaluate(()=>!!window.__cargaFim&&!!(window.__t&&window.__t.eu)))break}
 await pg.evaluate(()=>{const t=window.__t;t.L.me.xp=9e8;t.L.me.dinheiro=152340;t.lsave();document.querySelectorAll('.modal,.sheet').forEach(m=>m.classList.add('hidden'))});
 for(let i=0;i<10;i++){await pg.evaluate(()=>window.__step(50));await pg.waitForTimeout(50)}
 return {b,pg,er,E:(f,a)=>pg.evaluate(f,a),step:async(n=1,ms=1000/60)=>{for(let i=0;i<n;i++)await pg.evaluate(m=>window.__step(m),ms)}}};
