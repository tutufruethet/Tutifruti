# NICO — EP. 01 "Valeu, Beto!" (spec)

Fonte: roteiro do usuário, páginas 1–4 (EP. 01, 02:00). Falas verbatim. Referência de estilo: vídeo vertical em cartoon 2D chapado (TikTok), personagens próprios desenhados do zero no mesmo estilo.

```text
GOAL:    o espectador ri do Nico humilhado, sente o estalo da traição da Lia e fecha no "Eu quero o divórcio" querendo o EP. 02.
OUTPUT:  HyperFrames, 1080 x 1920, 30 fps, vertical.
TIME:    ~121 s x 30 = ~3630 frames. A voz é o relógio (37 falas, 113 s de fala, Higgsfield/ElevenLabs).
LOOK:    cenário = 3D do Blender renderizado como cartoon: cor chapada + 2 faixas de luz (sombra 0.72, luz 1.0),
         contorno Freestyle #2a1f1d 2.2 px, céu em degradê de 2 cores; sem textura, sem sombra projetada.
         personagens = SVG 2D chapado, contorno #2a1f1d 5 px, 1 tom de sombra (x0.8) só na roupa,
         olhos brancos grandes (raio 26 px) com pupila #1d1513, boca trocada por estado.
         legenda = Montserrat 900 itálico, 76 px, branca, contorno 10 px #1b1414 + sombra 0 6 px 0 #1b1414,
         caixa alta, palavra-chave em caixa vermelha #e3342f com rotação -2°; faixa y 300–560 px.
         acento vermelho #e3342f só em: palavra-chave da legenda, a explosão (filtro vermelho), o REC da câmera.
OBJECTS: PS5 genérico (torre branca com miolo preto, sem logo), vassoura de piaçava, pá de lixo azul,
         baguete, celular com grupo "BAIRRO 24H" e figurinha "VALEU, BETO!", armário de metal com farda PM
         e papel "SELEÇÃO BOPE 14/03", pizza de calabresa (rodelas vermelhas), reflexo da Lia na TV preta.
MOTION:  entrada de personagem: back.out(1.6) 0.45 s; corte seco entre shots (sem fade);
         câmera: push-in power2.inOut, 4–8% de escala por shot; explosão: +18% por grito, shake 6–22 px a 24 Hz semeado;
         piscar a cada 2.4–4.1 s (semeado), 4 frames; boca segue o envelope RMS da fala (abre acima de -32 dBFS);
         respiração idle 1.2% scaleY em 3.2 s; cabeça lidera, braço segue 3 frames depois.
SHOTS:   (tempos finais saem do gerador build/build.mjs, que encaixa as falas com 0.25–0.6 s de respiro)
  A SALA DE CASA          A1 PS5 cai e se espatifa (Blender, 3D) | A2 Lia corre e ajoelha, câmera esconde pra quem
                          A3 "Amor, tu se machucou?" | A4 Nico "Tô bem." | A5 revela Beto no chão: "Tô falando com meu irmão"
  B A PAZINHA             B1 Beto esconde o riso | B2 Nico "de boa" | B3 Lia braços cruzados | B4 Dona Cida aponta da cozinha
                          B5 close nos pés descalços + cacos | B6 Nico varre, Beto segura a pá, "Valeu, Beto."
  C NA PADARIA            C1 celular: vídeo no grupo, "kkkk", vira figurinha | C2 Seu Zé quebra a baguete (CRAC)
                          C3 fila ri, Nico força sorriso e amassa o pão | C4 rua: motoboys passam buzinando
  D NO QUARTEL            D1 armário abre: farda, papel do BOPE, vassoura; Nico digita pra Lia | D2 mãos apertam o cabo
                          D3 André no banco | D4 "mil vezes" | D5 "senta aqui"
  E O VÍDEO INTEIRO       E1 vídeo no celular: Beto com o PS5 | E2 push-in na TV preta | E3 reflexo: é a Lia
                          E4 maxilar trava, apaga a mensagem letra por letra
  F DE VOLTA PRA CASA     F1 noite, pizza, Beto estende a fatia | F2 Dona Cida cobra | F3 4 cortes acelerando + eco distorcido
  G A EXPLOSÃO            v2: 13 gritos curtos com mais palavrão (pedido do usuário), câmera chegando mais perto a cada um,
                          rosto avermelhando, veia pulsando, vapor nas orelhas, pisão, soco na mão, fôlego perdido no meio;
                          Dona Cida miúda entre o 10º e o 11º grito
  H A CÂMERA              H1 Lia ergue o celular, vermelho some na hora | H2–H3 "tá gravando?" "tô." | H4 POV do celular, olhar na lente
  END                     cartela NICO / EP. 01 — VALEU, BETO! (2 s)
BANNED:  fundo preto/azul-marinho vazio; glow, partículas, lens flare; gradiente roxo/azul; cards de vidro;
         tudo entrando com fade + slide-up; texto que se mexe enquanto é lido; logo no canto;
         marca d'água ou UI do TikTok copiada da referência; personagens copiados da referência;
         legenda repetindo palavra por palavra o que a imagem já mostra sem voz.
QA:      frame 0 (PS5 no ar + legenda), A5 (revelação do Beto), B6 (pá), C1 (figurinha), C2 (CRAC),
         D1 (armário), E3 (reflexo da Lia), F3 (cortes), G5 (close máximo), H4 (olhar na lente), END.
```

## Som
- Voz: 37 falas (Higgsfield text2speech_v2 / ElevenLabs), normalizadas: diálogo −16 LUFS, gritos −14 → −11,5 LUFS, pico −1,5 dBTP.
- Efeitos só com causa na tela: queda/estilhaço do PS5, crac da baguete, buzina dos motoboys, porta do armário, notificação no celular, risada da fila.
- Música: sem catálogo de música conectado (HeyGen sem login). Ver nota de entrega.

## Elenco de vozes
| Personagem | Voz (preset Higgsfield) |
|---|---|
| Nico | Leo (ElevenLabs), gritos com tom +4%, saturação e volume subindo de −14 a −10 LUFS |
| Lia | Elena |
| Beto | Benji |
| Dona Cida | Marisol |
| Seu Zé | Barrett |
| André | Andre |
| Motoboys | Knox + Gideon |
