// anúncio vertical 1080x1920: abre a cópia com relógio controlado; legenda grande no alto (__ad) e cartão final (__fim)
const {chromium}=require('playwright');
const CSS=`#vcap,#mEle{display:none!important}
#adc{position:fixed;left:0;right:0;top:9.5%;z-index:9999;display:flex;flex-direction:column;align-items:center;pointer-events:none;opacity:0}
#adc .t{font:800 54px/1.08 Fredoka,sans-serif;color:#fff;text-align:center;max-width:92%;text-shadow:0 5px 0 #3a1408,0 0 2px #3a1408,0 10px 30px rgba(0,0,0,.6);-webkit-text-stroke:2px #3a1408;paint-order:stroke fill}
#adc .t em{font-style:normal;color:#ffc94a}
#adc .s{margin-top:16px;font:700 30px Fredoka,sans-serif;color:#2b1206;background:#ffc94a;padding:8px 22px;border-radius:999px;box-shadow:0 6px 0 #a3640f,0 10px 26px rgba(0,0,0,.4)}
#selo{position:fixed;left:22px;top:22px;z-index:9996;display:flex;align-items:center;gap:10px;background:rgba(20,8,24,.82);border:3px solid #ffc94a;border-radius:18px;padding:7px 16px 7px 8px;box-shadow:0 6px 18px rgba(0,0,0,.4)}#selo img{width:44px;height:44px;border-radius:11px}#selo span{display:flex;flex-direction:column;line-height:1.05;font:800 22px Fredoka,sans-serif;color:#fff}#selo small{font:700 15px Fredoka,sans-serif;color:#ffc94a;letter-spacing:1px}
#fim{position:fixed;inset:0;z-index:9997;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(30,10,30,.86),rgba(30,10,30,.45) 80%)}
#fim img{width:250px;height:250px;border-radius:56px;box-shadow:0 14px 40px rgba(0,0,0,.55),0 0 0 7px #fff}
#fim b{margin-top:26px;font:800 82px Fredoka,sans-serif;color:#ffc94a;-webkit-text-stroke:3px #5a2a08;paint-order:stroke fill;text-shadow:0 7px 0 #5a2a08,0 16px 40px rgba(0,0,0,.6)}
#fim i{font:600 34px Fredoka,sans-serif;font-style:normal;color:#fff;margin-top:8px;text-shadow:0 3px 12px rgba(0,0,0,.8)}
#fim .gp{margin-top:34px;display:flex;align-items:center;gap:18px;background:#000;border:3px solid #a6a6a6;border-radius:22px;padding:14px 36px 14px 28px;box-shadow:0 10px 30px rgba(0,0,0,.5)}
#fim .tri{width:0;height:0;border-left:42px solid #fff;border-top:25px solid transparent;border-bottom:25px solid transparent}
#fim .tx{display:flex;flex-direction:column;color:#fff;font:600 46px Fredoka,sans-serif;line-height:1}#fim .tx small{font:600 19px Fredoka,sans-serif;letter-spacing:2px;margin-bottom:4px}
#fim .gr{margin-top:28px;font:800 46px Fredoka,sans-serif;color:#2b1206;background:#ffc94a;padding:12px 40px;border-radius:999px;box-shadow:0 7px 0 #a3640f}
#fim .site{margin-top:22px;font:700 34px Fredoka,sans-serif;color:#fff;text-shadow:0 3px 12px rgba(0,0,0,.8)}`;
const HTML=`<div id="selo"><img src="icone-loja.png"><span>Vila do Tonhão<small>🎮 JOGO GRÁTIS</small></span></div><div id="adc"><div class="t"></div><div class="s"></div></div><div id="fim"><img src="icone-loja.png"><b>Vila do Tonhão</b><i>🎮 O jogo da sua <span style="color:#ffc94a">segunda vida</span></i><div class="gp"><span class="tri"></span><span class="tx"><small>DISPONÍVEL NO</small>Google Play</span></div><div class="gr">Baixe grátis!</div><div class="site">viladotonhao.com.br</div></div>`;
module.exports=async(W=720,H=1280,dsf=1.5)=>{const b=await chromium.launch({args:['--use-gl=angle','--enable-gpu-rasterization','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:dsf});const er=[];pg.on('pageerror',e=>er.push(e.message));pg.on('requestfailed',r=>er.push('rf:'+r.url().slice(-60)));
 await pg.goto('file://'+__dirname+'/g/index.html');await pg.addStyleTag({content:CSS});
 await pg.evaluate(h=>{const d=document.createElement('div');d.innerHTML=h;while(d.firstChild)document.body.appendChild(d.firstChild);
  window.__ad=(t,s,a,k)=>{const e=document.getElementById('adc');if(e.dataset.t!==t){e.dataset.t=t;e.querySelector('.t').innerHTML=t||''}const S=e.querySelector('.s');if(S.dataset.s!==(s||'')){S.dataset.s=s||'';S.textContent=s||'';S.style.display=s?'':'none'}
   // pulo: cresce rápido, passa um pouco e assenta
   const sc=k<10?.7+.38*(1-Math.pow(1-k/10,3)):k<16?1.08-.08*(k-10)/6:1;e.style.opacity=a;e.style.transform='scale('+sc+')'};
  window.__fim=a=>{document.getElementById('selo').style.opacity=1-a;const e=document.getElementById('fim');e.style.opacity=a;e.style.transform='scale('+(.92+.08*a)+')'}},HTML);
 for(let i=0;i<400;i++){await pg.evaluate(()=>window.__step&&window.__step(50));await pg.waitForTimeout(80);if(i>40&&await pg.evaluate(()=>!!window.__cargaFim&&!!(window.__t&&window.__t.eu)))break}
 await pg.evaluate(()=>{const t=window.__t;t.L.me.xp=9e8;t.L.me.dinheiro=152340;t.lsave();document.querySelectorAll('.modal,.sheet').forEach(m=>m.classList.add('hidden'))});
 for(let i=0;i<10;i++){await pg.evaluate(()=>window.__step(50));await pg.waitForTimeout(50)}
 return {b,pg,er,E:(f,a)=>pg.evaluate(f,a),step:async(n=1,ms=1000/60)=>{for(let i=0;i<n;i++)await pg.evaluate(m=>window.__step(m),ms)}}};
