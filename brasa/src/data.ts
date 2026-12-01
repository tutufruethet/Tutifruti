const img = (n: string) => `./img/${n}.webp`

export type Item = {
  id: string
  name: string
  short: string
  img: string
  price: number
  tag: string
  desc: string
  ings: string[]
  burger?: boolean
  bg: string
  fg: string
  word: string
  specs: [string, string][]
}

export const ITEMS: Item[] = [
  {
    bg: '#c2401c', fg: '#f3ece1', word: 'Duplo', specs: [['2× smash', 'borda de renda'], ['Cheddar', 'em dobro']], id: 'duplo', name: 'Duplo', short: 'Duplo', img: img('hero-cut'), price: 42, tag: 'O mais pedido', burger: true,
    desc: 'Duas bolas de 80g esmagadas na chapa até a borda virar renda. Cheddar em dobro, brioche na manteiga.',
    ings: ['2× smash 80g', 'Cheddar em dobro', 'Borda de renda', 'Brioche tostado'],
  },
  {
    bg: '#d6a032', fg: '#1a0f08', word: 'Clássico', specs: [['Picles', 'da casa'], ['Cebola', 'cortada na hora']], id: 'classico', name: 'Clássico', short: 'Clássico', img: img('classico-cut'), price: 34, tag: 'O original', burger: true,
    desc: 'O começo de tudo. Um smash, cheddar inglês, picles da casa e cebola crua cortada na hora.',
    ings: ['Smash 80g', 'Cheddar inglês', 'Picles da casa', 'Cebola crua'],
  },
  {
    bg: '#5e1611', fg: '#f3ece1', word: 'Bacon', specs: [['3× smash', 'pra fome de 3h'], ['Bacon', 'no carvalho']], id: 'bacon', name: 'Triplo Bacon', short: 'Bacon', img: img('bacon-cut'), price: 46, tag: 'Pra fome de 3h', burger: true,
    desc: 'Três smash, bacon defumado no carvalho e barbecue escuro escorrendo pela lateral.',
    ings: ['3× smash 80g', 'Bacon no carvalho', 'Barbecue escuro', 'Cheddar'],
  },
  {
    bg: '#26351b', fg: '#f3ece1', word: 'Inferno', specs: [['Jalapeño', 'fresco'], ['Chipotle', 'na maionese']], id: 'inferno', name: 'Inferno', short: 'Inferno', img: img('picante-cut'), price: 39, tag: 'Arde de verdade', burger: true,
    desc: 'Pepper jack derretido, jalapeño fresco e maionese de chipotle. Peça um shake junto.',
    ings: ['Smash 80g', 'Pepper jack', 'Jalapeño fresco', 'Mayo de chipotle'],
  },
  {
    bg: '#1c2733', fg: '#f3ece1', word: 'Fritas', specs: [['Fritura', 'dupla'], ['Flor', 'de sal']], id: 'fritas', name: 'Fritas', short: 'Fritas', img: img('fritas-cut'), price: 18, tag: 'Fritura dupla',
    desc: 'Corte rústico, fritura dupla e flor de sal. Crocante por fora, macia por dentro.',
    ings: ['Batata asterix', 'Fritura dupla', 'Flor de sal'],
  },
  {
    bg: '#3e241b', fg: '#f3ece1', word: 'Shake', specs: [['Chocolate', '70%'], ['Caramelo', 'no maçarico']], id: 'shake', name: 'Shake Queimado', short: 'Shake', img: img('shake-cut'), price: 22, tag: 'Pra apagar o fogo',
    desc: 'Chocolate 70%, chantilly e caramelo queimado no maçarico na sua frente.',
    ings: ['Chocolate 70%', 'Chantilly', 'Caramelo queimado'],
  },
]

export const BURGERS = ITEMS.filter(i => i.burger)
export const EASE = [0.16, 1, 0.3, 1] as const
export const brl = (n: number) => `R$ ${n}`
