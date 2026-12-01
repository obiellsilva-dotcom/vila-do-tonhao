#!/usr/bin/env python3
"""Tira as imagens/sons embutidos (base64) do index.html e salva como arquivos separados em a/<hash>.<ext>.
O celular guarda esses arquivos e não baixa de novo a cada versão (o index.html fica ~1 MB).
Uso: python3 ferramentas/extrair-assets.py index.html PASTA_SAIDA   (gera PASTA_SAIDA/index.html e PASTA_SAIDA/a/)"""
import sys,re,os,base64,hashlib
src,out=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read();os.makedirs(os.path.join(out,'a'),exist_ok=True)
EXT={'UklG':'webp','iVBO':'png','/9j/':'jpg','SUQz':'mp3','//uQ':'mp3','//NE':'mp3','T2dn':'ogg','R0lG':'gif'}
MIN=8000;n=[0,0]
def salva(b64):
    raw=base64.b64decode(b64);ext=EXT.get(b64[:4],'bin');h=hashlib.sha1(raw).hexdigest()[:16];nome=f'a/{h}.{ext}'
    p=os.path.join(out,nome)
    if not os.path.exists(p):open(p,'wb').write(raw)
    n[1]+=len(raw);return nome
def troca_uri(m):
    n[0]+=1;return salva(m.group(2))
s=re.sub(r"data:(image|audio)/[a-z0-9.+-]+;base64,([A-Za-z0-9+/=]{%d,})"%MIN,troca_uri,s)
def troca_raw(m):
    b=m.group(1)
    if b[:4] not in EXT:return m.group(0)
    n[0]+=1;return "'"+salva(b)+"'"
s=re.sub(r"'([A-Za-z0-9+/=]{%d,})'"%MIN,troca_raw,s)
s=s.replace("'__NASSETS__'","'%d'"%len(set(re.findall(r"a/[0-9a-f]{16}\.[a-z0-9]+",s))))
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(s)
print(f'{n[0]} arquivos tirados ({n[1]//1024} KB); index.html agora {len(s.encode())//1024} KB')
