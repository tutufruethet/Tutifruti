<div align="center">

# Tutifruti®

**Sites que se mexem, mundos que você dirige e um jogo de futebol que lembra de tudo.**

[![Football Legacy](https://github.com/tutufruethet/Tutifruti/actions/workflows/football-legacy.yml/badge.svg?branch=Main)](https://github.com/tutufruethet/Tutifruti/actions/workflows/football-legacy.yml)
[![Links](https://github.com/tutufruethet/Tutifruti/actions/workflows/links.yml/badge.svg?branch=Main)](https://github.com/tutufruethet/Tutifruti/actions/workflows/links.yml)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-1f2bff)](LICENSE)

<a href="https://tutifruti-mu.vercel.app/mundo/"><img src=".github/assets/mundo.webp" alt="Ilha 3D: um portfólio que você dirige" width="100%"></a>

</div>

## Projetos

<table>
<tr>
<td width="50%" valign="top">
<a href="https://tutifruti-mu.vercel.app/mundo/"><img src=".github/assets/mundo.webp" alt="Ilha 3D"></a>
<h3>Ilha 3D</h3>
Portfólio em dois níveis: página editorial e uma ilha em Three.js com um carro para dirigir até as fotos.<br>
<a href="https://tutifruti-mu.vercel.app/mundo/">Abrir</a> · <a href="sites/mundo/">Código</a> · <code>Three.js</code> <code>WebGL</code>
</td>
<td width="50%" valign="top">
<a href="https://tutifruti-hfuv.vercel.app"><img src=".github/assets/football-legacy.webp" alt="Football Legacy"></a>
<h3>Football Legacy</h3>
Simulador de carreira de futebol, como jogador ou treinador, com Vestiário de amizades, empresário e vida pessoal.<br>
<a href="https://tutifruti-hfuv.vercel.app">Jogar</a> · <a href="apps/football-legacy/">Código</a> · <code>Next.js</code> <code>TypeScript</code> <code>Zustand</code>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://tutifruti-mu.vercel.app/portfolio/"><img src=".github/assets/portfolio.webp" alt="Portfólio de fotografia"></a>
<h3>Portfólio de fotografia</h3>
Fotos em séries, hero em WebGL que reage ao cursor e galeria em tela cheia.<br>
<a href="https://tutifruti-mu.vercel.app/portfolio/">Abrir</a> · <a href="sites/portfolio/">Código</a> · <code>WebGL</code>
</td>
<td width="50%" valign="top">
<a href="https://tutifruti-mu.vercel.app/demo/"><img src=".github/assets/demo.webp" alt="Demo Tutifruti"></a>
<h3>Demo de estúdio</h3>
Landing page que aplica todas as regras do estudo de design, com fundo vivo em WebGL puro.<br>
<a href="https://tutifruti-mu.vercel.app/demo/">Abrir</a> · <a href="sites/demo/">Código</a> · <code>WebGL</code> <code>zero dependências</code>
</td>
</tr>
</table>

## Estrutura

```
apps/                aplicações com build
  football-legacy/   Next.js · testes com Vitest
sites/               sites estáticos, publicados juntos
  mundo/  portfolio/  demo/
docs/estudo/         regras de design e referências (vault do Obsidian)
.github/             CI, Dependabot, templates e imagens deste README
```

## Rodar localmente

```bash
# Football Legacy
cd apps/football-legacy
npm ci
npm run dev                              # http://localhost:3000

# Sites estáticos (precisam de HTTP por causa do WebGL)
python3 -m http.server 8000 -d sites     # http://localhost:8000/mundo/
```

## Design

Todo trabalho visual segue o [estudo de design](docs/estudo/README.md): regras de tipografia, cor, grid, movimento, 3D e performance, tiradas de Lusion, Bruno Simon, Locomotive, Instrument, Resn e Active Theory. Antes de entregar, passa pelo [checklist](docs/estudo/checklist-de-entrega.md) em 1440px e 375px.

## Contribuir

Veja o [CONTRIBUTING.md](CONTRIBUTING.md). Em resumo: projeto com build vai em `apps/`, HTML estático vai em `sites/`, commits no formato `Área: o que mudou`, e o CI precisa ficar verde.

## Licença

Código sob [MIT](LICENSE). As fotos em `sites/portfolio/fotos/` têm todos os direitos reservados.
