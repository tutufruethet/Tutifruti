# Inventário

Feito em 23/12/2026, antes de escrever código.

## O que já existia

| Item procurado | Resultado | Decisão |
|---|---|---|
| `Estudio_das_Sombras_2D.zip` | Não está na pasta | Aplicação começa do zero |
| Skill `claudinho-estudio` | Instalada como plugin da conta, com 30 agentes antigos | Preservada. A nova fica em `.claude/skills/` deste projeto |
| Jogo anterior (artefato em pixel art no claude.ai) | Encontrado e lido, sem alterar | Preservado. Biblioteca de 8 nichos migrada como hipótese editável |
| Progresso salvo no jogo anterior | 1 campanha com 2 entregas | Importador próprio (Ajustes → Importar do jogo antigo). Os dados não entram no repositório |
| `Referencia-Escritorio.jpg` | Veio como `1000051714.jpg` | Lida. Usada só como direção de arte |

## Ambiente detectado na construção

| Ferramenta | Versão | Uso |
|---|---|---|
| Claude Code | 2.1.356, autorizado | Executor dos especialistas (`claude -p --agent`) |
| Node.js | 22.24 | Servidor local e SQLite embutido (`node:sqlite`) |
| Blender (módulo `bpy`) | 5.3.1 | Renderizar bonecos, maquete e capa. Não é preciso para usar o app |
| Chromium + Playwright | 1.63 | Testes de tela |

No Windows, o app só precisa de **Node.js 22.13 ou mais novo**. O Claude Code é opcional: sem ele a demonstração funciona e a barra do Diretor mostra "Desconectado".

## Skills avaliadas para construir

| Skill | Uso aqui |
|---|---|
| `frontend-design`, `emil-design-eng` | Hierarquia, tipografia, tempo e curva das animações |
| `blender-core`, `blender-rendering` | Referência para render sem janela |
| Estudo do repositório (`estudo/`) | Regras de layout, movimento e checklist de entrega |
| `site-alto-nivel`, `copy-lp-vendas` | Úteis para os sites reais que a equipe fizer. A Yara lista skills locais em todo projeto |
| Canva, Figma, Higgsfield | Não usadas. Gastariam crédito e o briefing pede recursos próprios |

## O que a CLI do Claude permite (medido)

- `--agent` com `--json-schema` devolve a entrega estruturada e validada.
- `stream-json` emite início, uso de ferramenta e fim, todos com `session_id`. É assim que cada evento é ligado à tarefa.
- `--safe-mode` esconde agentes personalizados, então não serve.
- Com `disableAllHooks` e `claudeMdExcludes` em `--settings`, a sessão filha não roda ganchos nem lê `CLAUDE.md`. Contexto por tarefa: cerca de 1,9 mil tokens.
- `SubagentStart` e `SubagentStop` só disparam quando a sessão principal chama um subagente. O app usa os dois caminhos: eventos do `stream-json` na fila automática e esses ganchos quando o Diretor trabalha dentro do Claude Code.

## Conflito entre fontes

`estudo/regras` pede 3 neutros + 1 acento e evita cartões arredondados. O briefing pede cartões verde-escuros arredondados e cores próprias para pendência e falha. **Segui o briefing** nesses dois pontos e o estudo no resto.
