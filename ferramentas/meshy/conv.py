# converte camadas png -> webp do jogo; corpo é clareado (pele média vira quase branca) para o jogo colorir
import glob,os,sys,json
from PIL import Image
src,sexo,dst=sys.argv[1],sys.argv[2],sys.argv[3]
os.makedirs(dst+'/'+sexo,exist_ok=True)
avg=None
for f in sorted(glob.glob(f'{src}/{sexo}_corpo_parado.png')):
  im=Image.open(f).convert('RGBA');px=[p for p in im.get_flattened_data() if p[3]>200 and p[0]>p[2]+25 and p[0]>90];n=len(px);avg=[sum(p[i] for p in px)/n for i in range(3)]
alvo=228
for f in sorted(glob.glob(f'{src}/{sexo}_*.png')):
  n=os.path.basename(f)[len(sexo)+1:-4];im=Image.open(f).convert('RGBA')
  if n.startswith('corpo_'):
    r,g,b,a=im.split();r=r.point(lambda v:min(255,int(v*alvo/avg[0])));g=g.point(lambda v:min(255,int(v*alvo/avg[1])));b=b.point(lambda v:min(255,int(v*alvo/avg[2])));im=Image.merge('RGBA',(r,g,b,a))
  im.save(f'{dst}/{sexo}/{n}.webp','WEBP',quality=88,method=6)
cab=json.load(open(f'{src}/{sexo}_corpo_cabeca.json'))
mp=dst+'/meta.json';m=json.load(open(mp)) if os.path.exists(mp) else {'CW':72,'CH':104,'pe':8,'clipes':{},'cabeca':{}}
m['clipes'].update({k:len(v)//2 for k,v in cab.items()});m['cabeca'][sexo]=cab;json.dump(m,open(mp,'w'),separators=(',',':'))
print('pele média',avg)
