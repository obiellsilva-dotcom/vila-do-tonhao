const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:400,height:400}});
let i=0;for(const [n,z,ly] of [['dragao',1.9,1.0],['raposa',1.45,.85]]){await p.goto(`http://localhost:8765/dark.html?z=${z}&ly=${ly}`);await p.waitForFunction(()=>window.ok);for(const y of [.9,-.6,1.57,3]){const d=await p.evaluate(([n,y])=>avesso(n,y),[n,y]);fs.writeFileSync(`k${i++}.png`,Buffer.from(d.split(',')[1],'base64'))}}
await b.close()})();
