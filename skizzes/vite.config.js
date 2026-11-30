import { defineConfig } from 'vite';
import { negocio } from './src/data/config.js';

const dias = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const fix = (h) => { const [a, b] = h.split(':').map(Number); return `${String(a % 24).padStart(2, '0')}:${String(b).padStart(2, '0')}`; };

function jsonLd() {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: negocio.nome,
    servesCuisine: ['Hambúrguer', 'Smash burger'],
    url: negocio.site,
    image: `${negocio.site}/og.jpg`,
    telephone: `+${negocio.whatsapp}`,
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: negocio.endereco.rua,
      addressLocality: negocio.cidade,
      addressRegion: negocio.uf,
      postalCode: negocio.endereco.cep,
      addressCountry: 'BR',
    },
    sameAs: [`https://instagram.com/${negocio.instagram}`],
    openingHoursSpecification: negocio.horarios.filter((h) => !h.fechado).map((h) => ({
      '@type': 'OpeningHoursSpecification', dayOfWeek: dias[h.dia], opens: h.abre, closes: fix(h.fecha),
    })),
  };
  return {
    name: 'skizzes-jsonld',
    transformIndexHtml: { order: 'pre', handler: (html) => html
      .replace('</head>', `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n</head>`)
      .replaceAll('%SITE%', negocio.site) },
  };
}

export default defineConfig({ plugins: [jsonLd()], build: { target: 'es2020', chunkSizeWarningLimit: 700 } });
