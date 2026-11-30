// Dados do negócio. Tudo marcado com TODO cliente precisa ser trocado pelo dado real antes de publicar.
export const negocio = {
  nome: 'Hamburgueria Skizzes',
  cidade: 'Recife',
  uf: 'PE',
  // TODO cliente: endereço completo
  endereco: { rua: '[INSERIR RUA E NÚMERO]', bairro: '[INSERIR BAIRRO]', cep: '[INSERIR CEP]' },
  // TODO cliente: WhatsApp só com números, com DDI 55 e DDD 81 (ex.: 5581999999999)
  whatsapp: '5581900000000',
  // TODO cliente: telefone para exibir
  telefoneExibicao: '(81) 9 0000-0000',
  // TODO cliente: link do iFood
  ifood: 'https://www.ifood.com.br/',
  // TODO cliente: @ do Instagram (sem @)
  instagram: 'skizzes',
  // TODO cliente: URL de embed do Google Maps (Compartilhar > Incorporar mapa > copiar o src)
  mapsEmbed: '',
  // TODO cliente: link do Google Maps para "Como chegar"
  mapsLink: 'https://maps.google.com/?q=Recife+PE',
  // TODO cliente: domínio final
  site: 'https://skizzes.com.br',
  // TODO cliente: horários reais. dia: 0=domingo ... 6=sábado. Fechamento depois da meia-noite pode passar de 24 (ex.: '25:00').
  horarios: [
    { dia: 0, abre: '18:00', fecha: '23:30' },
    { dia: 1, fechado: true },
    { dia: 2, abre: '18:00', fecha: '23:30' },
    { dia: 3, abre: '18:00', fecha: '23:30' },
    { dia: 4, abre: '18:00', fecha: '23:30' },
    { dia: 5, abre: '18:00', fecha: '25:00' },
    { dia: 6, abre: '18:00', fecha: '25:00' },
  ],
  // TODO cliente: mude para true quando as fotos reais estiverem em src/assets/img (nomes da lista FOTOS.md)
  fotosProntas: false,
};

export const categorias = ['Burgers', 'Combos', 'Acompanhamentos', 'Bebidas'];

// TODO cliente: cardápio real. Todos os itens abaixo são EXEMPLO (exemplo: true) e aparecem rotulados no site.
// camadas: desenho do mini-burger no card (pao, carne, queijo, bacon, alface, tomate, cebola, molho)
export const cardapio = [
  { id: 'classico', categoria: 'Burgers', nome: 'Skizzes Clássico', desc: 'Smash 90g, cheddar, picles e molho da casa no brioche.', preco: 24, foto: 'burger-classico.webp', camadas: ['pao', 'molho', 'carne', 'queijo', 'pao'], exemplo: true },
  { id: 'duplo', categoria: 'Burgers', nome: 'Duplo Arretado', desc: 'Dois smash, cheddar duplo e cebola caramelizada.', preco: 34, foto: 'burger-duplo.webp', camadas: ['pao', 'carne', 'queijo', 'cebola', 'carne', 'queijo', 'pao'], exemplo: true },
  { id: 'bacon', categoria: 'Burgers', nome: 'Bacon do Marco Zero', desc: 'Smash, bacon crocante, cheddar e maionese defumada.', preco: 32, foto: 'burger-bacon.webp', camadas: ['pao', 'bacon', 'carne', 'queijo', 'pao'], exemplo: true },
  { id: 'salada', categoria: 'Burgers', nome: 'Salada Fresca', desc: 'Smash, queijo prato, alface, tomate e molho verde.', preco: 28, foto: 'burger-salada.webp', camadas: ['pao', 'alface', 'tomate', 'carne', 'queijo', 'pao'], exemplo: true },
  { id: 'combo-classico', categoria: 'Combos', nome: 'Combo Clássico', desc: 'Skizzes Clássico, fritas pequenas e refri lata.', preco: 39, foto: 'combo-classico.webp', camadas: ['pao', 'carne', 'queijo', 'pao'], exemplo: true },
  { id: 'fritas', categoria: 'Acompanhamentos', nome: 'Fritas da Casa', desc: 'Batata rústica com páprica e alho.', preco: 16, foto: 'fritas.webp', tipo: 'fritas', exemplo: true },
  { id: 'onion', categoria: 'Acompanhamentos', nome: 'Onion Rings', desc: 'Anéis de cebola empanados, molho barbecue.', preco: 18, foto: 'onion-rings.webp', tipo: 'fritas', exemplo: true },
  { id: 'refri', categoria: 'Bebidas', nome: 'Refri Lata', desc: '350ml. Pergunte os sabores do dia.', preco: 7, foto: 'refri.webp', tipo: 'bebida', exemplo: true },
];

// TODO cliente: preços reais do configurador (valores abaixo são EXEMPLO)
export const configurador = {
  base: 22, // burger com pão, 1 smash e queijo
  grupos: [
    { id: 'pao', titulo: 'Pão', tipo: 'radio', opcoes: [
      { id: 'brioche', nome: 'Brioche', preco: 0 },
      { id: 'australiano', nome: 'Australiano', preco: 3 },
    ] },
    { id: 'carne', titulo: 'Carne', tipo: 'radio', opcoes: [
      { id: '1x', nome: 'Smash 1x', preco: 0 },
      { id: '2x', nome: 'Smash 2x', preco: 8 },
      { id: '3x', nome: 'Smash 3x', preco: 15 },
    ] },
    { id: 'queijo', titulo: 'Queijo', tipo: 'radio', opcoes: [
      { id: 'cheddar', nome: 'Cheddar', preco: 0 },
      { id: 'prato', nome: 'Prato', preco: 0 },
      { id: 'coalho', nome: 'Coalho na chapa', preco: 4 },
      { id: 'sem', nome: 'Sem queijo', preco: 0 },
    ] },
    { id: 'extras', titulo: 'Extras', tipo: 'checkbox', opcoes: [
      { id: 'bacon', nome: 'Bacon', preco: 6 },
      { id: 'cebola', nome: 'Cebola caramelizada', preco: 4 },
      { id: 'alface', nome: 'Alface e tomate', preco: 3 },
      { id: 'picles', nome: 'Picles', preco: 2 },
    ] },
  ],
};

// Enquanto for false, o site mostra o selo "preço de exemplo" ao lado de todo valor.
export const precosDefinidos = false; // TODO cliente: troque para true quando preencher os preços reais

// TODO cliente: avaliações reais do Google. Deixe vazio até ter. Formato: { nome, nota, texto, data }
export const avaliacoes = [];
