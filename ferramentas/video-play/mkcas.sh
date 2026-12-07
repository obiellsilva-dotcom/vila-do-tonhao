S=/tmp/claude-0/-home-user-vila-do-tonhao/13d67cd5-2657-5641-ba11-26c4b833bf4b/scratchpad
cd /home/user/vila-do-tonhao && bash $S/mkvt.sh >/dev/null
f=$(cd $S/vt && for x in $(grep -o "a/[0-9a-f]\{16\}\.js" index.html | sort -u); do grep -l "get eu(){return eu}" $x; done | head -1); f=$S/vt/$f
python3 - $f <<'P'
import sys;p=sys.argv[1];s=open(p).read()
s=s.replace("window.__t={","window.__t={onEv,others,abrirTraje,casPote,comecarInter,cam,get now(){return now},get CAS(){return CAS},iniciarCasamento,casLevar,openCard,PUBB,get selected(){return selected},set selected(v){selected=v},CAS_CONJ,verPerfil,",1)
s=s.replace("function emitEv(k,data){","function emitEv(k,data){(window.__evs=window.__evs||[]).push([k,data]);",1)
open(p,'w').write(s);print('ok',p)
P
