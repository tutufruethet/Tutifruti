# Estúdio das Sombras

Escritório local de IA em jogo 2D. 30 especialistas, três salas, um Diretor. Para usar, leia [docs/INSTALACAO-WINDOWS.md](docs/INSTALACAO-WINDOWS.md).

```
node estudio.mjs abrir        abre ou reutiliza o escritório
node estudio.mjs ajuda        todos os comandos
```

## Pastas

| Pasta | O que tem |
|---|---|
| `catalogo/` | Fonte única: 30 especialistas, salas, nichos e ofertas |
| `compartilhado/` | Tipos, máquina de estados, contratos, nota, biblioteca de abordagens |
| `servidor/` | Banco, fila, coordenador, ponte com o Claude Code, decisões, entrega, API |
| `cliente/` | Menu, escritório, organograma, fichas, decisões, ajustes |
| `demo/` | Campanha e site fictícios, em banco separado |
| `arte/` | Scripts que esculpem e renderizam bonecos e maquete no Blender |
| `conectores/` | Seus canais reais, se quiser ligar algum |
| `ferramentas/` | Compilar, validar, instalar, empacotar, gancho do Claude Code |
| `testes/` | Regras, ponte, porta local, definições e navegador |
| `../.claude/` | Os 30 subagentes, a skill e os ganchos |

## Mexer no projeto

```
npm ci
npm run compilar      interface e servidor em dist/
npm run validar       confere as 30 posições, a skill e a arte
npm run teste         regras, ponte, porta e definições
npm run teste:tela    navegador, clicando
npm run agentes       refaz os 30 arquivos a partir do catálogo
npm run empacotar     gera o ZIP e a skill em pacote/
```

Duas provas usam a sua conta do Claude e só rodam se você confirmar:

```
node testes/tela/claude-real.mjs --confirmo     2 chamadas, dois especialistas
node testes/tela/diretor-real.mjs --confirmo    o Diretor no Claude Code, com ganchos
```

Decisões de projeto em [docs/PLANO.md](docs/PLANO.md), o que havia antes em [docs/INVENTARIO.md](docs/INVENTARIO.md) e o que foi provado em [docs/RELATORIO-DE-TESTES.md](docs/RELATORIO-DE-TESTES.md).
