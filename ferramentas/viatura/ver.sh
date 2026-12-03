# uso: v2.sh <pintura> <prefixo> [extra-json]
P=$2
timeout 600 node viat.run '[["liv","'$1'","x"],["shot",[0,0,1],1.05,0,0,"'$P'L.png"],["shot",[0,0,-1],1.05,0,0,"'$P'R.png"],["shot",[0,1,0],1.05,0,0,"'$P'T.png"],["shot",[-1,0.55,1],1.2,0,0,"'$P'Q1.png"],["shot",[1,0.55,-1],1.2,0,0,"'$P'Q2.png"],["shot",[-1,0.35,0.55],3.2,-0.8,0,"'$P'Z1.png"],["shot",[1,0.3,0.5],3.2,0.8,0.05,"'$P'Z2.png"],["close",-2.3,0,1,"'$P'S1.png"],["close",0.8,0,1,"'$P'S2.png"]'"$3"']' 2>&1 | grep -v "^ok\|^{"
python3 - "$P" <<'PY'
import sys
from PIL import Image
P=sys.argv[1];fs=['L','R','T','Q1','Q2','Z1','Z2','S1','S2']
W=Image.new('RGB',(1920,1920))
for i,f in enumerate(fs):W.paste(Image.open(P+f+'.png'),((i%3)*640,(i//3)*640))
W.save(P+'_all.png')
PY
