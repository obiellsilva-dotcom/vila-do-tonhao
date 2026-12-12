#!/usr/bin/env bash
# Publica o jogo no ar: copia index.html (e páginas) do ramo de trabalho para site/public no ramo main.
# O Cloudflare (Worker "viladotonhao", ligado ao GitHub, pasta /site) publica sozinho em 1-2 minutos.
# SÓ RODE COM O "pode"/"vamos subir" DO DONO.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
RAMO=$(git branch --show-current)
V=$(grep -o "VERSAO_JOGO='[^']*'" index.html | head -1 | cut -d"'" -f2)
echo "Versão a publicar: $V (ramo de trabalho: $RAMO)"
git diff --quiet && git diff --cached --quiet || { echo "Há mudanças sem commit. Faça commit antes."; exit 1; }
# confere se o JavaScript não tem erro de sintaxe
node -e "const s=require('fs').readFileSync('index.html','utf8');const re=/<script>([\s\S]*?)<\/script>/g;let m,n=0;while((m=re.exec(s))){try{new Function(m[1])}catch(e){console.log('ERRO JS:',e.message);n++}}process.exit(n?1:0)"
TMP=$(mktemp -d); for f in privacidade.html excluir-conta.html manifest.webmanifest; do cp "$f" "$TMP/"; done
# index.html leve: imagens e sons embutidos viram arquivos em a/ (o celular guarda e não baixa de novo)
python3 ferramentas/extrair-assets.py index.html "$TMP"
cp .well-known/assetlinks.json "$TMP/assetlinks.json"; mkdir -p "$TMP/icones"; cp icones/* "$TMP/icones/"; [ -d novidades ] && cp -r novidades "$TMP/novidades"; [ -d pets ] && cp -r pets "$TMP/pets"; [ -d arvores ] && cp -r arvores "$TMP/arvores"; [ -d sons ] && cp -r sons "$TMP/sons"; [ -d carregar ] && cp -r carregar "$TMP/carregar"; [ -d viaturas ] && cp -r viaturas "$TMP/viaturas"; [ -d bonecos ] && cp -r bonecos "$TMP/bonecos"; cp -r libs "$TMP/libs"
git fetch -q origin main
git checkout -q -B main origin/main
for f in index.html privacidade.html excluir-conta.html manifest.webmanifest; do cp "$TMP/$f" site/public/; done
cp "$TMP/assetlinks.json" site/public/.well-known/assetlinks.json; cp "$TMP/icones/"* site/public/icones/; mkdir -p site/public/a && cp "$TMP/a/"* site/public/a/
[ -d "$TMP/novidades" ] && mkdir -p site/public/novidades && cp -r "$TMP/novidades/"* site/public/novidades/
[ -d "$TMP/pets" ] && mkdir -p site/public/pets && cp -r "$TMP/pets/"* site/public/pets/
[ -d "$TMP/arvores" ] && mkdir -p site/public/arvores && cp -r "$TMP/arvores/"* site/public/arvores/
[ -d "$TMP/sons" ] && mkdir -p site/public/sons && cp -r "$TMP/sons/"* site/public/sons/
[ -d "$TMP/carregar" ] && mkdir -p site/public/carregar && cp -r "$TMP/carregar/"* site/public/carregar/
[ -d "$TMP/viaturas" ] && mkdir -p site/public/viaturas && cp -r "$TMP/viaturas/"* site/public/viaturas/
[ -d "$TMP/bonecos" ] && mkdir -p site/public/bonecos && cp -r "$TMP/bonecos/"* site/public/bonecos/
mkdir -p site/public/libs && cp -r "$TMP/libs/"* site/public/libs/
# arquivos de a/ têm o nome = conteúdo (hash): o celular pode guardar para sempre e não precisa perguntar de novo ao abrir o jogo
printf '/a/*\n  Cache-Control: public, max-age=31536000, immutable\n' > site/public/_headers
git add site
if git diff --cached --quiet; then echo "Nada mudou no site."; else git commit -qm "Site $V"; git push -q origin main; echo "Enviado ao main."; fi
git checkout -q "$RAMO"
echo "Esperando o Cloudflare publicar..."
for i in $(seq 1 16); do sleep 20; J=$(curl -s "https://viladotonhao.com.br/?v=$RANDOM" | grep -o "a/[0-9a-f]*\.js" | head -1); if [ -n "$J" ] && curl -s "https://viladotonhao.com.br/$J" | grep -q "$V"; then echo "NO AR: $V"; exit 0; fi; done
echo "Ainda não apareceu. Confira no Cloudflare (Workers & Pages > viladotonhao > Deployments)."
