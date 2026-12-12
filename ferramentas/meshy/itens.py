import json,urllib.request,sys,time
M=open('base_m.id').read().split()[0];F=open('base_f.id').read().split()[0]
K='same person, same body, same skin tone and same face, bald head. Clothes are plain and clean, painted tightly on the body. '
roupa={
'm1':(M,K+'Wearing a plain white crew neck short sleeve t-shirt, light grey jeans, white sneakers. Short full beard in light grey color.'),
'm2':(M,K+'Wearing a plain white tank top sleeveless, white knee length shorts, simple flip flop sandals on bare feet. Goatee beard in light grey color.'),
'm3':(M,K+'Wearing a plain white long sleeve button-up dress shirt with collar, white chino trousers, white leather dress shoes. Thick mustache only, light grey color, clean shaven chin.'),
'm4':(M,K+'Wearing a plain white polo shirt with collar and three buttons, white cargo pants with side pockets, white high-top sneakers. Short stubble beard in light grey color.'),
'm5':(M,K+'Wearing a plain white hoodie sweatshirt with long sleeves and front pocket, white jogger sweatpants, white running shoes. Clean shaven, no beard.'),
'm6':(M,K+'Wearing a plain white zip-up jacket with long sleeves, white jeans, white boots. Long thick lumberjack beard in light grey color.'),
'm7':(M,K+'Wearing a red and black plaid flannel shirt with long sleeves, classic blue denim jeans, brown leather boots. Thin chin strap beard in light grey color.'),
'm8':(M,K+'Wearing a yellow soccer jersey with green collar and green trim, plain white sport shorts, white sneakers with white socks. Mustache and goatee in light grey color.'),
'f1':(F,K+'Wearing a plain white fitted short sleeve t-shirt, light grey skinny jeans, white sneakers.'),
'f2':(F,K+'Wearing a plain white short crop top showing the belly, white high waist shorts, white strappy sandals.'),
'f3':(F,K+'Wearing a plain white blouse with short sleeves, white pencil skirt to the knees, white high heel shoes.'),
'f4':(F,K+'Wearing a plain white tank top, white full length leggings, white running shoes.'),
'f5':(F,K+'Wearing a plain white hoodie with long sleeves, white jogger sweatpants, white sneakers.'),
'f6':(F,K+'Wearing a plain white fitted sleeveless short dress ending above the knees, white flat sandals.'),
'f7':(F,K+'Wearing a red and black plaid flannel shirt with long sleeves, classic blue denim jeans, brown leather ankle boots.'),
'f8':(F,K+'Wearing a plain white long sleeve cardigan sweater, white mini skirt, white ankle boots.'),
}
cab={
'hm1':'short classic crew cut hairstyle for a man','hm2':'very short buzz cut hairstyle for a man','hm3':'big round curly afro hairstyle for a man','hm4':'medium length wavy hairstyle for a man reaching the ears',
'hm5':'shoulder length dreadlocks hairstyle for a man','hm6':'mohawk hairstyle with shaved sides for a man','hm7':'slicked back side part hairstyle for a man','hm8':'man bun hairstyle with hair tied on top of the head',
'hm9':'short spiky hairstyle for a man','hm10':'mullet hairstyle for a man, short on top long in the back',
'hf1':'long straight womens hairstyle reaching below the shoulders','hf2':'high ponytail womens hairstyle','hf3':'high top bun womens hairstyle','hf4':'long curly voluminous womens hairstyle',
'hf5':'short chin length bob cut womens hairstyle','hf6':'long box braids womens hairstyle','hf7':'very short pixie cut womens hairstyle','hf8':'two long braids womens hairstyle, one on each side',
'hf9':'shoulder length wavy womens hairstyle','hf10':'two afro puffs womens hairstyle, one puff on each side of the head'}
def post(url,body):
  r=urllib.request.Request(url,data=json.dumps(body).encode(),headers={'Content-Type':'application/json'},method='POST')
  return json.load(urllib.request.urlopen(r,timeout=60))
import os,urllib.error
ids={'m1':'01a26a01-ce2d-7205-9276-e7e2e44a8adb','m2':'01a26a01-d876-7346-8db6-b72e90ba301b','m3':'01a26a01-e14d-7573-9542-36a04fcada77','m4':'01a26a01-ece6-70d1-a22d-67e3f61d6073','m5':'01a26a01-f649-7502-a33d-9b3fff3bc006','m6':'01a26a01-ffd0-75aa-9d43-fbb37654a498','m7':'01a26a02-07cd-7476-bac1-aaf342d8513e','m8':'01a26a02-0f7f-77aa-94e6-7f69bf9579f4','f1':'01a26a02-195f-7018-9528-4ad562bdcdc1','f2':'01a26a02-2306-771a-b4a4-ef90358dd0d2'}
if os.path.exists('itens_ids.json'):ids.update(json.load(open('itens_ids.json')))
def envia(k,url,body):
  while True:
    try:
      d=post(url,body);ids[k]=d.get('id');print(k,d.get('id'),d.get('consumed_credits'),flush=True);json.dump(ids,open('itens_ids.json','w'));return
    except urllib.error.HTTPError as e:
      if e.code==429:time.sleep(30);continue
      print(k,'ERRO',e.code,e.read()[:200],flush=True);return
for k,(base,pr) in roupa.items():
  if k in ids:continue
  envia(k,'https://api.meshy.ai/openapi/v2/retexture',{'input_task_id':base,'texture_model':'meshy-7','uv_mode':'preserve','texture_prompt':pr})
for k,pr in cab.items():
  if k in ids:continue
  envia(k,'https://api.meshy.ai/openapi/v2/text-to-3d',{'prompt':'hair wig only, '+pr+', hollow inside, no head, no face, no mannequin, just the hair piece, game asset','ai_model':'meshy-t2.5','target_polycount':4000,'should_texture':False,'target_formats':['glb']})
print('fim')
