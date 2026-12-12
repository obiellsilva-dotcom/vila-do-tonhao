# Personagens 3D do Meshy -> imagens para o jogo

A chave do Meshy NÃO fica aqui: o ambiente da nuvem coloca a chave sozinho nas chamadas para api.meshy.ai.

1. Modelo: `POST /openapi/v2/text-to-3d` com `ai_model: meshy-t2.5`, `pose_mode: a-pose`, `texture_model: meshy-7` (15 créditos).
2. Esqueleto: `POST /openapi/v2/rigging` com `input_task_id` e `height_meters: 1.7` (5 créditos). Já vem andar e correr.
3. Animações: `POST /openapi/v2/animations` com `rig_task_id` e `action_ids` (3 créditos cada). Usadas no teste: 0 parado, 33 sentado, 343 sentado bebendo, 64 dança, 28 acenar, 313 conversar.
4. Esperar: `./poll.sh <id>`.
5. Imagens: servir esta pasta (`python3 -m http.server 8320`, com `node_modules/three` ao lado) e rodar
   `node rend.js arquivo.glb x QUADROS CELULA saida.png [indice_do_clipe]` -> folha com 8 linhas (direções) e QUADROS colunas.
   A câmera fica a 30° de altura (ângulo do jogo) e o quadril fica centralizado em cada quadro.
