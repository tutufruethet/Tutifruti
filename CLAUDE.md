# Instruções para o Claude

Respostas em português, curtas e diretas. As regras de contribuição completas estão em [CONTRIBUTING.md](CONTRIBUTING.md); aqui fica o essencial.

## Mapa do repositório

| Pasta | O que é | Deploy |
|---|---|---|
| `apps/` | Aplicações com build (Node, Next.js). Cada uma tem `package.json`, `README.md` e testes próprios. | Um projeto Vercel por app, com Root Directory na pasta do app |
| `sites/` | Sites estáticos (HTML, CSS e JS puros, sem build). Podem usar arquivos uns dos outros (`../portfolio/fotos/`). | Um projeto Vercel só para a pasta `sites/` inteira (`sites/vercel.json`) |
| `docs/estudo/` | Vault do Obsidian com as regras de design e as referências. | Não vai para o ar |
| `.github/` | CI, templates de issue e PR, Dependabot e as imagens do README (`.github/assets/`). | — |

A raiz guarda só arquivos de configuração e documentação. Não crie pastas de projeto na raiz.

## Projeto novo

1. Escolha o lugar: tem build (`npm run build`)? Vai em `apps/<nome>`. É HTML estático? Vai em `sites/<nome>`.
2. Nome da pasta em kebab-case, sem acento (`hamburgueria-centro`, não `Hamburgueria Centro`).
3. Todo projeto tem um `README.md` curto: o que é, como rodar e como testar.
4. Coloque uma linha na tabela de projetos do [README.md](README.md) raiz, com print em `.github/assets/<nome>.webp` (1440×900).
5. App em `apps/` com testes: crie um workflow em [.github/workflows/](.github/workflows/) seguindo o do Football Legacy.
6. Projeto visual: crie a nota de prática em `docs/estudo/` e ligue no índice.

## Design, UI, landing page, 3D ou animação

1. Leia [docs/estudo/README.md](docs/estudo/README.md) e todas as notas em `docs/estudo/regras/`.
2. Siga essas regras; elas valem mais que seus padrões de design.
3. Antes de entregar, passe pelo [checklist de entrega](docs/estudo/checklist-de-entrega.md) e confira com screenshots em desktop (1440px) e celular (375px).
4. Quando aprender algo novo de design (correção do usuário, referência nova), registre na nota certa em `docs/estudo/` e ligue com `Related:`.

## Comandos

```bash
# Football Legacy
cd apps/football-legacy && npm ci
npm run dev        # http://localhost:3000
npm test           # vitest
npm run typecheck  # tsc
npm run build

# Sites estáticos (precisam de HTTP por causa do WebGL e dos módulos ES)
python3 -m http.server 8000 -d sites   # http://localhost:8000/mundo/, /portfolio/, /demo/
```

## Antes de dizer que terminou

- Rode os testes, o typecheck e o build do app que você mexeu. Nada de "deve funcionar".
- Mudou um site? Abra no navegador e tire screenshot.
- Mudou um link ou moveu um arquivo? Procure com `grep` quem apontava para o caminho antigo.

## Git

- Mensagem de commit em português, no formato `Área: o que mudou` (ex.: `Vestiário: entende mais mensagens`, `Mundo: corrige o carro no celular`). A área é o projeto ou a parte dele.
- Um assunto por commit. Não misture reorganização com feature.
- Nunca commite `node_modules/`, `.next/`, `.env*` nem prints de teste.

## Arquivos temporários

Prints e scripts de teste vão só no scratchpad, nunca dentro do repositório (use caminhos absolutos: o diretório atual pode mudar). A única exceção são as imagens do README, em `.github/assets/`.
