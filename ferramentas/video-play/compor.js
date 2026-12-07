const {chromium}=require('playwright');const fs=require('fs');
const L=[['cidade','Viva numa cidade online','Bar do Tonhão, sinuca e gente de verdade'],['casamento','Encontre seu amor e case','Cerimônia na igreja com os amigos'],['policia','Seja policial','Viatura com giroflex, sirene e ronda'],['samu','Salve vidas no SAMU','Ambulância com sirene e chamados de socorro'],['prefeito','Seja o prefeito da Vila','Vença a eleição e governe a cidade'],['casa','Compre e decore sua casa','Sofá, TV, aquário: tudo do seu jeito'],['trabalho','Trabalhe e suba de nível','Garçom, padeiro, frentista e muito mais'],['sinuca','Sinuca com a galera','Jogue no Bar do Tonhão e ganhe XP']];
const fonts=fs.readdirSync(__dirname+'/caps').filter(f=>f.endsWith('.woff2')).map(f=>`@font-face{font-family:F;src:url(${f});font-weight:300 700}`).join('');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const [i,[n,t,s]] of L.entries()){
 const html=`<html><head><style>${fonts}body{margin:0;width:1080px;height:1920px;overflow:hidden;font-family:F,sans-serif;background:radial-gradient(circle at 50% 18%,#ffb43a 0,#ff8a1c 38%,#e85d12 75%,#c9430d 100%);position:relative}
 .r{position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 16%,rgba(255,255,255,.07) 0 6deg,transparent 6deg 18deg)}
 h1{position:absolute;top:70px;left:40px;right:40px;margin:0;text-align:center;color:#fff;font-size:84px;font-weight:700;line-height:1.02;text-shadow:0 6px 0 rgba(120,40,0,.45),0 10px 30px rgba(0,0,0,.25)}
 p{position:absolute;top:215px;left:60px;right:60px;margin:0;text-align:center;color:#3a1600;font-size:40px;font-weight:600}
 .ph{position:absolute;left:150px;top:330px;width:780px;height:1620px;background:#111;border-radius:70px;box-shadow:0 30px 60px rgba(80,20,0,.5),0 0 0 6px #2a2a2e inset}
 .ph img{position:absolute;left:22px;top:22px;width:736px;height:1472px;border-radius:52px;object-fit:cover}
 .nt{position:absolute;left:330px;top:40px;width:120px;height:30px;border-radius:15px;background:#111}
 .tag{position:absolute;right:46px;top:330px}</style></head><body><div class="r"></div><h1>${t}</h1><p>${s}</p><div class="ph"><img src="${n}.png"><div class="nt"></div></div></body></html>`;
 fs.writeFileSync(__dirname+'/caps/_'+n+'.html',html);await p.goto('file://'+__dirname+'/caps/_'+n+'.html');await p.waitForTimeout(300);
 await p.screenshot({path:__dirname+'/caps/captura-'+(i+1)+'-'+n+'.png'})}
await b.close()})();
