# Como contribuir

Guia curto para quem mexe neste repositório, pessoa ou agente. O [CLAUDE.md](CLAUDE.md) resume o mesmo para o Claude.

## Estrutura

```
apps/            aplicações com build (Next.js, Node)
  football-legacy/
sites/           sites estáticos, publicados juntos
  demo/  mundo/  portfolio/
docs/estudo/     regras de design e referências (vault do Obsidian)
.github/         CI, templates, Dependabot e imagens do README
```

- **Tem build?** Vai em `apps/<nome>`. **É HTML estático?** Vai em `sites/<nome>`.
- Pastas em kebab-case, sem acento.
- Todo projeto tem `README.md` com: o que é, como rodar, como testar.
- A raiz só tem configuração e documentação.

## Fluxo

1. Crie uma branch a partir de `Main`.
2. Faça commits pequenos, um assunto por commit, no formato `Área: o que mudou`.
3. Rode as verificações do projeto que você mexeu (abaixo).
4. Abra o PR usando o template. O CI precisa ficar verde.

## Verificações

| Projeto | Comando |
|---|---|
| `apps/football-legacy` | `npm ci && npm run typecheck && npm test && npm run build` |
| `sites/*` | `python3 -m http.server 8000 -d sites` e abrir em desktop (1440px) e celular (375px) |
| Links dos `.md` | rodados pelo CI (job `links`) |

## Design

Trabalho visual segue as regras em [docs/estudo](docs/estudo/README.md) e passa pelo [checklist de entrega](docs/estudo/checklist-de-entrega.md).

## Deploy (Vercel)

| Projeto Vercel | Root Directory |
|---|---|
| `tutifruti` | `sites` (a raiz do domínio abre o `mundo/`) |
| Football Legacy | `apps/football-legacy` |

Cada projeto só faz build quando a própria pasta muda.
