# cria $S/promo/g = cópia offline com relógio controlado + API extra (sem esconder HUD ainda)
S=/tmp/claude-0/-home-user-vila-do-tonhao/13d67cd5-2657-5641-ba11-26c4b833bf4b/scratchpad
bash $S/mkcas.sh >/dev/null && rm -rf $S/promo/g && cp -r $S/vt $S/promo/g
f=$(cd $S/promo/g && for x in $(grep -o "a/[0-9a-f]\{16\}\.js" index.html | sort -u); do grep -l "get eu(){return eu}" $x; done | head -1)
python3 - $S/promo/g/index.html $S/promo/g/$f <<'P'
import sys;p,j=sys.argv[1],sys.argv[2];s=open(p).read()
clock="""<script>(function(){let vt=1000;const base=Date.now()-vt;let q=[];performance.now=()=>vt;Date.now=()=>Math.round(base+vt);window.requestAnimationFrame=cb=>{q.push(cb);return q.length};window.cancelAnimationFrame=()=>{};
const sT=window.setTimeout;window.__step=ms=>{vt+=ms;const c=q;q=[];for(const f of c){try{f(vt)}catch(e){console.error(e)}}};})();</script>"""
i=s.index('<head>')+6;s=s[:i]+clock+s[i:]
css="""<style>#top,#zoom,#bottom,#toast,#mini,#painelEsq,#agrBtn,#agr,#perto,#carBtns,#paBtns,.bannerPref,#chatPainel,#novid,#tuto,#joy,#work{display:none!important}
*{transition:none!important}#vcap{position:fixed;left:50%;bottom:6%;transform:translateX(-50%);z-index:9999;background:rgba(18,10,20,.78);color:#fff;font:700 30px Fredoka,sans-serif;padding:12px 28px;border-radius:22px;border:3px solid #ffc94a;opacity:0;white-space:nowrap;box-shadow:0 8px 30px rgba(0,0,0,.35)}
#vlogo{position:fixed;inset:0;z-index:9997;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(20,8,24,.55),rgba(20,8,24,.15) 70%)}#vlogo b{font:700 112px Fredoka,sans-serif;color:#ffc94a;text-shadow:0 6px 0 #8a4b0f,0 14px 40px rgba(0,0,0,.6)}#vlogo i{font:600 40px Fredoka,sans-serif;font-style:normal;color:#fff;margin-top:18px;text-shadow:0 3px 12px rgba(0,0,0,.7)}#vlogo u{text-decoration:none;margin-top:30px;font:700 38px Fredoka,sans-serif;color:#1b1320;background:#ffc94a;padding:14px 38px;border-radius:40px;box-shadow:0 8px 24px rgba(0,0,0,.4)}#vfade{position:fixed;inset:0;background:#000;opacity:0;z-index:9998;pointer-events:none}</style><div id="vcap"></div><div id="vlogo"><b>🍺 Vila do Tonhão</b><i>A cidade online brasileira</i><u>Jogue grátis agora!</u></div><div id="vfade"></div><script>window.__cap=(t,a)=>{const e=document.getElementById('vcap');if(t!=null&&e.textContent!==t)e.textContent=t;e.style.opacity=a||0;e.style.transform='translateX(-50%) translateY('+((1-(a||0))*16)+'px)'};window.__logo=a=>{const e=document.getElementById('vlogo');e.style.opacity=a;e.style.transform='scale('+(.94+.06*a)+')'};window.__fade=a=>{document.getElementById('vfade').style.opacity=a}</script></body>"""
i=s.rfind('</body>');s=s[:i]+css+s[i+7:]
open(p,'w').write(s)
s=open(j).read()
s=s.replace("window.__t={","window.__t={get follow(){return follow},set follow(v){follow=v},get CFG(){return CFG},fecharMob,APTOS,BLOCOS,get sin(){return sin},PRACA_SEATS,seats,leave,sitDown,casasInfo,get gm(){return gm},get MOB(){return MOB},get mobCat(){return mobCat},set mobCat(v){mobCat=v},entrarSala,closePlace,trocaAndar,abrirLugar,abrirCelular,celAbrirApp,abrirSinuca,abrirMobilia,abrirImobiliaria,meuApto,aptoVirtual,SHOPS,PUBB,bank,igreja,deleg,hosp,lanch,imob,emitEv,get gmOff(){return gmOff},set gmOff(v){gmOff=v},",1)
s=s.replace('const a=msAlvo();if(a&&a.seta)','const a=null;if(a&&a.seta)').replace('function drawSetaPe(c,e){','function drawSetaPe(c,e){return;').replace('function drawEntrega(c,e){','function drawEntrega(c,e){return;')
open(j,'w').write(s);print('ok',j)
P
