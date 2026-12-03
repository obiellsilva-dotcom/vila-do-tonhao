# Viaturas PM (pinturas por unidade)

Modelo 3D: "PM Trailblazer" de matheus endercraft (Sketchfab), licença CC BY 4.0.
O arquivo .glb (28 MB) NÃO fica no git. Coloque-o nesta pasta como `trail.glb`.
A textura original deve estar aqui com o nome `vtex.jpg`, e o `vmask2.png` (máscara da lataria) já está aqui.

Como funciona (`viat-render.html`):
- A tinta é decidida por pixel no shader: `vmask2.png` diz onde era lataria, e há caixas fixas no espaço do carro:
  - portas, capô e teto sempre levam tinta;
  - faróis, placas, vidros e giroflex nunca levam;
  - grade, neblina e lanternas só levam tinta onde o original era lataria branca.
- A arte é desenhada em 5 telas (lado esquerdo e direito, cima, frente, trás) com medidas do carro, o que alinha capô e laterais.
- As colunas brancas entre os vidros ficam pretas.
- A fonte é Liberation Sans Bold, no estilo Helvetica dos adesivos da PM.

Uso: sirva a pasta em http://localhost:8765 e rode `bash ver.sh <convencional|tatica|baep|rota> <prefixo>`.
A folha do jogo sai com `node viat.run '[["liv","rota","x"],["sheet","body","rota.png"]]'`
(são 32 quadros de 320 px e só a lataria; as rodas são desenhadas à parte no jogo).
