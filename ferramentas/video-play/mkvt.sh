S=/tmp/claude-0/-home-user-vila-do-tonhao/13d67cd5-2657-5641-ba11-26c4b833bf4b/scratchpad
cd /home/user/vila-do-tonhao && python3 ferramentas/teste-offline.py $S/vt >/dev/null
for f in $S/vt/a/*.js; do python3 - "$f" <<'P'
import sys;p=sys.argv[1];s=open(p,encoding='utf8').read()
if 'get eu(){return eu}' in s and 'setLiv' not in s:
  s=s.replace("lsave};window.__dbg={","lsave,setLiv:l=>{POL_LIV=l},telaPonto,get POL(){return POL},set POL(v){POL=v},polPatio,get deleg(){return deleg},get SOC(){return SOC},set SOC(v){SOC=v},PATIOS};window.__dbg={",1)
  s=s.replace("const hour=()=>(gmin()/60)%24;","const hour=()=>window.__H!=null?window.__H:(gmin()/60)%24;")
  open(p,'w',encoding='utf8').write(s);print('patched',p)
P
done
