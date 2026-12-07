# Vídeo da Play Store (60 fps, sem HUD)
1. `prep.sh` cria a cópia de gravação em `$S/promo/g` (usa `mkcas.sh`/`mkvt.sh`; relógio controlado, HUD escondido, legenda `__cap`, logo final `__logo`, setinhas desligadas). Ajuste a variável `S` (pasta de rascunho) nos scripts.
2. `cenas.js` = roteiro (12 cenas). `node rec.js cena prev` tira só fotos de conferência; `node rec.js cena` grava os quadros e gera `fr/cena.mp4`.
3. `tudo.sh` grava todas (3 por vez). `montar.py` junta com transição de 0,35 s e a música `musicas/festa-boa.mp3` → `vila-do-tonhao-play-store.mp4`.
4. `narrar.py` coloca a narração do ElevenLabs (`narr/voz.mp3`): corta nas pausas (`cortes`), põe cada frase no começo da cena (`inicio`) e abaixa a música quando a voz fala → `vila-do-tonhao-play-store-narrado.mp4`.
