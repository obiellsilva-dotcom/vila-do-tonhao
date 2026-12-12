# monta a lista de trabalhos de imagem (uma camada por item) e roda 3 de cada vez
import json,os,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
cm=json.load(open('clipes_m.json'));cf=json.load(open('clipes_f.json'))
J=[]
for i in range(1,9):
  for parte in ['cima','baixo','pes','barba']:J.append(('m',f'{parte}_m{i}',{"tipo":"tex","parte":parte,"tex":f"itens/m{i}.glb"}))
  for parte in ['cima','baixo','pes']:J.append(('f',f'{parte}_f{i}',{"tipo":"tex","parte":parte,"tex":f"itens/f{i}.glb"}))
for i in range(1,11):
  J.append(('m',f'cab_hm{i}',{"tipo":"cabelo","glb":f"itens/hm{i}.glb"}));J.append(('f',f'cab_hf{i}',{"tipo":"cabelo","glb":f"itens/hf{i}.glb"}))
os.makedirs('cfgs',exist_ok=True);os.makedirs('outB',exist_ok=True)
def roda(j):
  sx,nome,cam=j
  src=cam.get('tex') or cam.get('glb')
  if not os.path.exists(src):return nome+' sem arquivo'
  if os.path.exists(f'outB/{sx}_{nome}_parado.png'):return nome+' já feito'
  json.dump({"rig":f"rig{sx}.glb","clipes":cm if sx=='m' else cf,"camada":cam},open(f'cfgs/{sx}_{nome}.json','w'))
  r=subprocess.run(['timeout','1200','node','lay.js',f'cfgs/{sx}_{nome}.json','outB',f'{sx}_{nome}'],capture_output=True,text=True)
  return (r.stdout+r.stderr).strip()[-200:]
with ThreadPoolExecutor(3) as ex:
  for r in ex.map(roda,J):print(r,flush=True)
