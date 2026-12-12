# Vídeo de anúncio (redes sociais)

1. Rode `ferramentas/video-play/prep.sh` para montar o jogo de teste e crie um link `g` aqui apontando para a pasta montada.
2. Grave cada cena com `node rec.js <cena>`. As cenas estão em `cenas.js`: gancho, visual, namoro, casamento, casa, horta, pets, carro, negocio, trabalhos, bar, fim.
3. Junte tudo com a música rodando `python3 montar.py`. O resultado é `anuncio-vila-do-tonhao.mp4`, 1080x1920 a 60 fps, com cerca de 40 s.

## Vídeo "Neste jogo você pode" (12/12)
- Cenas em `cenas2.js`: gancho, trabalhar, casa, namorar, casar, carro, moto, loja, amigos, fim. Para gravar: `CENAS=./cenas2.js node rec.js <cena>`.
- Para montar: `python3 montar2.py`. Junta as cenas com transições, música e efeitos (whoosh nas trocas, pop nas legendas). Precisa de `whoosh.wav` e `pop.wav` na pasta; eles são gerados por ffmpeg, veja os comandos abaixo.
- Com a narração: `python3 montar2.py narracao.mp3`. A música fica mais baixa embaixo da voz. O texto está em `narracao-neste-jogo.txt`.
- Efeitos: `ffmpeg -f lavfi -i "anoisesrc=d=0.45:c=pink:a=0.9" -af "highpass=f=500,lowpass=f=5000,afade=t=in:st=0:d=0.22:curve=exp,afade=t=out:st=0.22:d=0.23,volume=1.4" -ar 44100 -ac 2 whoosh.wav` e `ffmpeg -f lavfi -i "aevalsrc=0.8*sin(2*PI*(1400-3000*t)*t)*exp(-28*t):d=0.16:s=44100" -ac 2 pop.wav`.
- A janela da eleição (`#mEle`) fica escondida na gravação (CSS em `base.js`).
