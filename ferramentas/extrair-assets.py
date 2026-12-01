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
vm=re.search(r"const VERSAO_JOGO='(v[0-9a-z]+)'",s)
if vm:s=s.replace('<head>','<head>\n<!-- VERSAO_JOGO=\''+vm.group(1)+'\' -->',1)
# o código principal vira arquivo separado com "defer": a tela de carregamento aparece e anima antes do código pesado rodar
ini="<script>\n(()=>{\n'use strict';window.__mainOk=1;"
if ini in s:
    a=s.index(ini);b=s.index('</script>',a)
    js=s[a+len('<script>'):b];h=hashlib.sha1(js.encode()).hexdigest()[:16];nome=f'a/{h}.js'
    open(os.path.join(out,nome),'w',encoding='utf-8').write(js)
    # só começa a baixar/rodar o código depois que a tela de carregamento já apareceu (senão, com o código guardado no
    # celular, ele roda antes do 1º desenho e a barra fica congelada em 0%). async=false mantém a ordem: supabase, depois o jogo.
    carrega=('<script>(function(){var f=0;function vai(){if(f)return;f=1;["libs/supabase-2.118.0.js","'+nome+'"].forEach(function(u){'
             'var e=document.createElement("script");e.src=u;e.async=false;e.onerror=function(){window.__erroCarga=1};document.body.appendChild(e)})}'
             'try{requestAnimationFrame(function(){setTimeout(vai,30)})}catch(e){}setTimeout(vai,400)})()</script>')
    s=s[:a]+carrega+s[b+len('</script>'):]
    assert s.count('<script src="libs/supabase-2.118.0.js"></script>')==1
    s=s.replace('<script src="libs/supabase-2.118.0.js"></script>','')
    print('código principal ->',nome,len(js.encode())//1024,'KB')
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(s)
print(f'{n[0]} arquivos tirados ({n[1]//1024} KB); index.html agora {len(s.encode())//1024} KB')
