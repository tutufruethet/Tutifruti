# REVIEW — NICO EP01 "Valeu, Beto!"

## v2 (pedido do usuário: voz do Nico, explosão, começo na sala)
- Voz do Nico trocada para Leo (ElevenLabs), escolhida de ouvido pelo usuário entre 6 testes. Gritos tratados: tom +4%, 2% mais rápidos, presença em 2,6 kHz, saturação suave, volume subindo de −14 a −10 LUFS.
- Explosão reescrita com mais palavrão (versão aprovada pelo usuário), em 13 frases curtas para cada uma sair gritada. Visual: rosto avermelhando, veia pulsando, vapor nas orelhas, pisões, soco na mão, fôlego perdido, câmera fechando a cada grito. Ficou com 40 s (antes 27 s).
- Lia agora entra pela porta da cozinha e atravessa a sala com a câmera seguindo; poses de ajoelhar (joelhos no chão, sola dos pés atrás) e de sentar no chão (joelhos pra cima) refeitas.
- Créditos Higgsfield gastos no total: 19,60 (teto do usuário: 30).
- Duração v2: 2:37. Áudio do render: −11,2 LUFS (gritos); entregue com −2,8 dB no áudio todo → ~−14 LUFS, pico abaixo de −1 dBTP. Medido, não ouvido.


## Decisões criativas
- Roteiro do usuário seguido à risca (EP. 01, páginas 1–4). Sem storylines alternativas: o roteiro já é a história.
- Estilo da referência (cartoon 2D chapado, legenda CAPS com palavra em caixa vermelha), mas com **personagens próprios** desenhados do zero (Nico, Lia, Beto, Dona Cida, Seu Zé, André, clientes).
- Blender só no **cenário**: sala (dia/noite), padaria, rua e vestiário em 3D renderizados como desenho, a queda do PS5 e a porta do armário abrindo em 3D. Personagens em 2D até o usuário pedir upgrade.
- Narração em off (Nico) em legenda amarela, diálogo em branco, gritos maiores.
- Título da série ("NICO") entra uma vez, na fala "Na minha cidade…", e fecha na cartela final.

## O que foi medido e o que foi só olhado
- `hyperframes check`: ok, 0 erros. Contraste 21/21. Áudio do projeto sem avisos.
- Snapshots revisados de todos os 38 shots (meio de cada um). Correções feitas: flash no frame 0, contorno 4x nos cenários 2x, vídeo do PS5 encolhido, cabeças sob a legenda, UI de celular dentro do zoom, pizza na cara da Dona Cida, nariz de palhaço do botão REC.
- Vozes: transcritas com Whisper (pt) para conferir pronúncia; loudness normalizada (diálogo −16 LUFS, gritos até −11,5 LUFS, pico −1,5 dBTP).
- Render final (`hyperframes render --quality looks`): 1080x1920, 30 fps, 2:25.8, 58,7 MB. Quadros decodificados conferidos em 12 pontos.
- Áudio do MP4 medido: −12,9 LUFS integrado, pico real −1,0 dBTP, 0 clipping. Fica ~1 dB acima do alvo de rede social (−14): dá pra baixar 1–2 dB se soar alto.
- **O som foi medido, não ouvido.** Ninguém escutou a mixagem final.

## Mais fraco / o que eu mudaria com mais tempo
- Pose ajoelhada da Lia e Beto sentado no chão leem como "mais baixos", não como ajoelhado/sentado.
- Os motoboys passam rápido e pequenos na rua; o shot C4 é o menos legível.
- Sem trilha musical (não há catálogo de música conectado); só voz + efeitos.
- Duração ~2:26 (o roteiro estimava 2:00): as 35 falas sozinhas somam 113 s.

## Avisos mantidos de propósito
- `outside_safe_zone` nos cabeçalhos das telas de celular: é UI diegética, não texto de leitura.
- `text_below_floor` no texto miúdo da TV da padaria e no "online": decorativos.
- `duplicate_media_discovery_risk`: o mesmo fundo é reusado em vários shots.
- `overlapping_gsap_tweens` curtos entre piscada e troca de humor: inofensivos.
