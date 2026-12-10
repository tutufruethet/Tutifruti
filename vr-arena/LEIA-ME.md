# VR Arena Janga em 3D

Explorar a arena em primeira pessoa, como num jogo (só olhar e andar).

## Controles
- **Computador:** W A S D ou setas para andar, Shift para correr, arrastar o mouse para olhar. Q/E giram. Teclas 1–8 levam às áreas, V abre a vista aérea.
- **Celular:** joystick no canto esquerdo para andar (empurre até a borda para correr), arraste no resto da tela para olhar.
- A lista embaixo é a viagem rápida entre as 8 áreas. "Vista aérea" mostra o modelo inteiro.

## Rodar no computador
Na pasta `vr-arena`, abra o terminal e rode `py -m http.server 8000` (ou `python3 -m http.server 8000`). Acesse http://localhost:8000. Abrir o `index.html` com dois cliques não funciona: o navegador bloqueia o modelo fora de um servidor.

## Publicar
Suba estes arquivos juntos numa hospedagem estática (GitHub Pages, Netlify, Vercel):
`index.html`, `viewer.js`, `VR-Arena-revisado.glb` e a pasta `fotos/tour/` (usada na página sem WebGL).
Para editar o código: `npm install`, mexer em `src/app.js` e rodar `npm run build`.

## O que mudou no modelo
`ferramentas/limpar_glb.py` gera `VR-Arena-revisado.glb` a partir do GLB original:
- Tira triângulos esticados, faces com textura arrastada e pedaços soltos: 251.997 → 241.829 triângulos.
- Recomprime as texturas: o arquivo cai de 15,6 MB para 10,9 MB.
- Mantém os grupos `Estereo` (medido), `Planos_estimados` (superfícies estimadas) e `Pontos_COLMAP`. Cada malha guarda em `extras.revisao` o que foi removido.

No visualizador:
- As superfícies estimadas cedem onde se sobrepõem à geometria medida.
- Um chão escuro cobre os buracos do piso.
- Todas as camadas podem ser ligadas e desligadas em "Camadas".

## Limite honesto
O modelo saiu de 21 fotos, e 3 não alinharam. Por isso só o campo, a fachada e a varanda ficam convincentes. O resto aparece em pedaços, e nenhuma limpeza resolve o que não foi fotografado.

## Recaptura que resolve
Grave um vídeo de 2 a 3 minutos andando devagar (ou tire umas 100 fotos com bastante sobreposição), de dia e com a arena vazia. Ângulos que faltam:
1. **Passagem do campo para o pátio amarelo:** hoje os dois blocos não se ligam.
2. **Volta completa na piscina:** hoje só existe a superfície da água.
3. **Balanço e área kids:** de vários lados, contornando os brinquedos.
4. **Bar e geladeira:** as fotos 22 e 23 não alinharam.
5. **Corredor entre a varanda e o pátio:** a foto 25 saiu tremida.
6. **Cada parede de frente, a ~3 m:** depois uma segunda passada mais baixa, na altura do peito.

Com esse material, o Scaniverse no modo Splat gera um modelo bem mais completo que esta reconstrução.
