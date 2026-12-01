const {chromium}=require('playwright');const fs=require('fs');(async()=>{const pet=process.argv[2];const plano=JSON.parse(process.argv[3]);const W=224;
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:W,height:W}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(`http://localhost:8765/spr.html?pet=${pet}&w=${W}`);await p.waitForFunction(()=>window.ok,null,{timeout:300000});
const dir='spr_'+pet;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir);
for(const [modo,n] of plano)for(let lin=0;lin<8;lin++)for(let k=0;k<n;k++){const d=await p.evaluate(([m,k,n,l])=>quadro(m,k,n,l),[modo,k,n,lin]);fs.writeFileSync(`${dir}/${modo}_${lin}_${String(k).padStart(2,'0')}.png`,Buffer.from(d.split(',')[1],'base64'))}
fs.writeFileSync(dir+'/chao.json',JSON.stringify(await p.evaluate(()=>window.CHAO)));console.log(pet,errs);await b.close()})();
