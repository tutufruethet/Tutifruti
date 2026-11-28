// Tudo marcado com CONFIRMAR é provisório: troque pelos dados reais antes de publicar.

export const WHATSAPP = '5500000000000' // CONFIRMAR: número com DDI e DDD, só dígitos
export const INSTAGRAM = 'nonna.pizzaria' // CONFIRMAR
export const CIDADE = '[Cidade]' // CONFIRMAR
export const ENDERECO = '[Rua, número · Bairro]' // CONFIRMAR
export const BAIRROS = '[bairros atendidos]' // CONFIRMAR
export const HORARIO = 'Ter a dom · 18h às 23h' // CONFIRMAR

export const waLink = (texto = 'Oi, Nonna! Quero fazer um pedido.') =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}&utm_source=site`

// Preços: CONFIRMAR
export const PIZZAS = [
  {
    slug: 'nonna',
    nome: 'Della Nonna',
    nota: 'A da casa',
    ingredientes: 'Pepperoni, tomate-cereja, azeitona preta, mussarela e manjericão fresco.',
    preco: 64,
  },
  {
    slug: 'margherita',
    nome: 'Margherita',
    nota: 'A clássica',
    ingredientes: 'Molho de tomate da casa, mussarela, tomate fatiado, orégano e manjericão.',
    preco: 52,
  },
  {
    slug: 'rustica',
    nome: 'Rústica',
    nota: 'Com azeite',
    ingredientes: 'Pepperoni, tomate-cereja assado, mussarela e um fio de azeite no fim.',
    preco: 62,
  },
  {
    slug: 'salame',
    nome: 'Salame Nero',
    nota: 'Mais intensa',
    ingredientes: 'Salame italiano, azeitona preta, mussarela e um ramo de manjericão.',
    preco: 66,
  },
  {
    slug: 'pepperoni',
    nome: 'Pepperoni',
    nota: 'Em dobro',
    ingredientes: 'Pepperoni em dobro, mussarela e orégano. Chega cortada em oito.',
    preco: 58,
  },
]

// Números do forno: CONFIRMAR com a pizzaria
export const FORNO = [
  { valor: 48, sufixo: 'h', rotulo: 'de descanso da massa' },
  { valor: 400, sufixo: '°C', rotulo: 'no forno a lenha' },
  { valor: 90, sufixo: 's', rotulo: 'do forno até a caixa' },
]

export const FAQ = [
  { p: 'Qual o horário?', r: `${HORARIO}. Fora desse horário, deixa a mensagem que a gente responde quando abrir.` },
  { p: 'Entrega no meu bairro?', r: `Entregamos em ${BAIRROS}. Manda o endereço no WhatsApp e a gente confirma na hora.` },
  { p: 'Dá pra pedir meio a meio?', r: 'Dá sim, com qualquer pizza do cardápio. É só avisar no pedido.' }, // CONFIRMAR
  { p: 'Como eu pago?', r: 'Pix, cartão na entrega ou dinheiro. Se precisar de troco, avisa no pedido.' }, // CONFIRMAR
  { p: 'Quanto tempo demora?', r: 'Em média 40 minutos entre o pedido e a campainha. Retirada no balcão sai antes.' }, // CONFIRMAR
]

export const img = (slug) => ({
  src: `img/${slug}-1200.webp`,
  srcSet: `img/${slug}-640.webp 640w, img/${slug}-1200.webp 1200w`,
})
