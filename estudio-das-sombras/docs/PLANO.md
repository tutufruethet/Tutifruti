# Plano

## Decisões

| Tema | Escolha | Por quê |
|---|---|---|
| Servidor | Node.js com `node:http` e `node:sqlite`, sem dependência em produção | No Windows roda sem compilar nada e sem `npm install` |
| Interface | React + TypeScript, servida pela mesma origem em `127.0.0.1` | Estado complexo, componentes acessíveis |
| Cenário | Maquete renderizada em 3D para sprites 2D, com camadas DOM por cima | Volume de vinil de verdade e cada mesa continua sendo um botão acessível |
| Tempo real | Server-Sent Events | Um sentido só, reconexão automática |
| Execução | Fila durável no SQLite + um coordenador por projeto | O navegador nunca fala direto com o Claude |
| Demonstração | Banco separado (`demo.db`) e executor próprio | Dado fictício não tem como entrar em métrica real |

## Partes

1. `catalogo/`: fonte única dos 30 agentes, salas, nichos e etapas.
2. `compartilhado/`: tipos, máquina de estados, contratos de entrega, nota, deduplicação, biblioteca de abordagens.
3. `servidor/`: banco, fila, coordenador, executores, decisões, entrega, Diretor, API.
4. `cliente/`: menu, equipe, novo projeto, escritório, organograma, fichas, decisões.
5. `.claude/`: 30 subagentes, skill e gancho de início de sessão.
6. `arte/`: scripts dos bonecos e da maquete.
7. `testes/`: unidade, integração e navegador.

## Dependências entre as partes

`catalogo` → `compartilhado` → `servidor` → `cliente`. A arte depende só do catálogo e roda em paralelo. Os 30 arquivos de agente são gerados do catálogo e conferidos por teste.

## Fluxo dos agentes

```
Yara → Hugo → [ Leads | Abordagem | Site ]

Leads:      Lia → Caio + Luna → Teo → Maya + Nina → Ivo → Rui → Davi → Mel
Abordagem:  Gael → Bia → Noa → Tom → Otto → Jade → você
            resposta → Gui → Eva (objeção) ou Liz (demonstração) → Tom → Otto → Jade → você
            envio confirmado → Sol
Site:       Léo → Mila → Cris ┐
                └→ Íris ──────┴→ Íris (texto final) → Ben → Zoe → Alex → Val → você
```

Nove etapas são código local e custam zero chamadas: inventário, plano, nota, segmentos, CRM, relatório, conformidade, aprovação e testes do site.

## Telas

| Tela | Conteúdo |
|---|---|
| Menu | Capa com a maquete, Diretor, resumo da última sessão, 5 ações |
| Conferir equipe | 30 posições, 5 totais, checagem local |
| Novo projeto | 4 passos com prévia no canal |
| Escritório | Maquete, câmera, ficha, Diretor, decisões |
| Organograma | Mesmo estado, em hierarquia |
| Entrega | Leitor por tipo: mensagem com diferenças, fichas, plano, site em duas larguras |
| Ajustes | Marca, remetente, conexão, limites, movimento, cópia de segurança |

## Regras que o servidor garante

- Só o navegador aprova. O token usado pela skill e pelos ganchos não tem essa permissão.
- A aprovação guarda versão, canal, destino e o hash do texto. Mudou qualquer um, ela cai.
- Uma aprovação gera no máximo um envio, mesmo com clique duplo ou reinício.
- Abrir o app nunca inicia trabalho. A fila volta parada e o Diretor pergunta se retoma.
- Tarefa interrompida é reconciliada antes de voltar para a fila.

## Critérios de aceite

Os sete do briefing, cada um ligado a um teste em `docs/RELATORIO-DE-TESTES.md`.
