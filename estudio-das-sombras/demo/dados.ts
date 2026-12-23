import type { Briefing, FichaBruta } from '../compartilhado/tipos.ts';

export const DEMO_ID = 'demo-pizza';
const dias = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);
export const url = (f: string) => `/demo/fontes/${f}`;

export const briefingDemo = (texto: string): Briefing => ({
  objetivo: 'completo', nicho: 'Pizzarias', nicho_id: 'pizzarias', cidade: 'Recife', uf: 'PE', online: false, oferta: 'Site com cardápio e pedido pelo WhatsApp', oferta_id: 'pedido', publico: 'Quem pede pizza à noite no bairro',
  meta_leads: 4, filtros: { site_nao_localizado: true, excluir: [] }, canal: 'whatsapp', tom: 'Direto e simpático', remetente: { nome: 'Duda', marca: 'Heaven' }, abordagem: { id: 'oportunidade', nome: 'Mostrar uma oportunidade', texto, personalizada: false },
  site: null, tem_lista: true, limites: { paralelo: 3, max_chamadas: 40, max_usd: null },
});
/** Quatro fichas. As duas primeiras são a mesma empresa, escrita de dois jeitos. */
export const fichasDemo = (): FichaBruta[] => [
  { empresa: 'Forno da Várzea', cidade: 'Recife', uf: 'PE', bairro: 'Várzea', canal: '@fornodavarzea.exemplo', url: url('forno-da-varzea'), origem: 'Perfil da empresa (fictício)', data: dias(1) },
  { empresa: 'Forno da Varzea Pizzaria', cidade: 'Recife', uf: 'PE', bairro: 'Várzea', canal: '@fornodavarzea.exemplo', url: url('guia-da-varzea'), origem: 'Guia do bairro (fictício)', data: dias(190) },
  { empresa: 'Maré de Queijo', cidade: 'Recife', uf: 'PE', bairro: 'Boa Viagem', canal: '@maredequeijo.exemplo', url: url('mare-de-queijo'), origem: 'Página da empresa (fictícia)', data: dias(1) },
  { empresa: 'Massa do Capibaribe', cidade: 'Recife', uf: 'PE', bairro: 'Casa Forte', canal: '', url: url('massa-do-capibaribe'), origem: 'Comentário em guia (fictício)', data: dias(240) },
];
export const RESPOSTA_CLIENTE = 'Oi, Duda! Gostei da ideia. Dá pra ver como ficaria com o nosso cardápio?';

const OI = 'Oi, pessoal! Aqui é Duda, da Heaven.', IDEIA = 'Já pensaram em deixar o cliente escolher os sabores numa página e mandar o pedido montado pro WhatsApp?';
export const TEXTOS = {
  v1: `${OI} ${IDEIA} Se fizer sentido, posso explicar como funcionaria pra vocês.`,
  v2: `${OI} Vi o cardápio nos destaques e que os pedidos são fechados via WhatsApp. ${IDEIA} Se fizer sentido, posso explicar como funcionaria pra vocês.`,
  v3: `${OI} Vi o cardápio nos destaques e que vocês fecham os pedidos pelo WhatsApp. ${IDEIA} Se fizer sentido, eu explico como funcionaria.`,
  resposta: 'Oi! Que bom que gostaram. Vou montar uma página de demonstração com o cardápio de vocês, sem compromisso. Quais são os dois sabores que mais saem?',
};

/** Na demonstração, Bia entende alguns pedidos sem chamar o Claude. */
export function ajustarTexto(texto: string, pedido: string, empresa: string): { texto: string; fez: string } | null {
  const k = pedido.toLowerCase(), fez: string[] = []; let t = texto;
  const frases = () => t.split(/(?<=[.!?])\s+/);
  if (/curt|menor|encurt|resum|enxut/.test(k)) { t = frases().map((f) => f.replace(/^Vi o cardápio nos destaques e .*$/, 'Vi o cardápio nos destaques.')).filter((f) => !/^Se fizer sentido|sem compromisso/i.test(f)).join(' '); fez.push('encurtei'); }
  if (/pergunta/.test(k) && !/\?\s*$/.test(t)) { const f = frases(), i = f.findLastIndex((x) => x.endsWith('?')); t = i >= 0 ? f.slice(0, i + 1).join(' ') : `${t} O que acham?`; fez.push('terminei com a pergunta'); } else if (/pergunta/.test(k)) fez.push('terminei com a pergunta');
  if (/formal|séri/.test(k)) { t = t.replace(/^Oi, pessoal!|^Oi!/, 'Olá, equipe!').replace(/\bpro\b/g, 'para o').replace(/\bpra\b/g, 'para'); fez.push('deixei mais formal'); }
  if (/nome da empresa|nome deles|cita(r)? a empresa/.test(k) && !t.includes(empresa)) { t = t.replace(/^(Oi, pessoal|Olá, equipe)/, `$1 do ${empresa}`); fez.push(`citei ${empresa}`); }
  return fez.length && t !== texto ? { texto: t, fez: fez.join(' e ') } : null;
}

const secoes = [
  { id: 'montar', titulo: 'Sua pizza, meio a meio', texto: 'Escolha o tamanho e até dois sabores. O total aparece antes de você pedir.', botao: 'Pôr no pedido' },
  { id: 'cardapio', titulo: 'O que sai do forno', texto: 'Seis sabores com ingredientes e preço de exemplo.', botao: '' },
  { id: 'pedido', titulo: 'Seu pedido', texto: 'Itens, retirada ou entrega, observação e total em um só lugar.', botao: 'Conferir o pedido' },
  { id: 'duvidas', titulo: 'Antes de pedir', texto: 'Três dúvidas que travam o pedido, respondidas em uma frase.', botao: '' },
];
export const PENDENCIAS = ['Confirmar preços e tamanhos', 'Confirmar horário e taxa de entrega', 'Trocar as ilustrações por fotos do cliente, com autorização'];
export const SITE = {
  estrutura: { acao_principal: 'Montar a pizza e conferir o pedido', secoes: [
    { id: 'montar', titulo: 'Montagem', duvida: 'Como faço uma pizza meio a meio?', conteudo: 'Tamanho, metades e total na hora' }, { id: 'cardapio', titulo: 'Cardápio', duvida: 'O que vem em cada sabor e quanto custa?', conteudo: 'Lista com ingredientes e botão para pôr inteira' },
    { id: 'pedido', titulo: 'Pedido', duvida: 'Pedi certo?', conteudo: 'Itens, observação, entrega e total' }, { id: 'duvidas', titulo: 'Dúvidas', duvida: 'E o pagamento e a entrega?', conteudo: 'Três respostas curtas' }] },
  textos: { secoes: [{ ...secoes[0], titulo: 'A melhor pizza da região', texto: 'Feita com amor para momentos inesquecíveis.' }, ...secoes.slice(1)], perguntas: [{ p: 'Posso escolher sabor doce e salgado na mesma pizza?', r: 'Pode. Cada metade é montada separada.' }, { p: 'Quando eu pago?', r: 'Na conversa, depois que a pizzaria confirma.' }], pendencias: PENDENCIAS },
  humanizacao: { secoes, trocas: [
    { antes: 'A melhor pizza da região', depois: 'Sua pizza, meio a meio', motivo: 'Não dá para provar que é a melhor. O novo título diz o que a pessoa faz ali.' },
    { antes: 'Feita com amor para momentos inesquecíveis.', depois: 'Escolha o tamanho e até dois sabores. O total aparece antes de você pedir.', motivo: 'A frase servia para qualquer pizzaria. Esta explica como o pedido funciona.' }], confirmar: PENDENCIAS },
  visual: { cores: [{ nome: 'Tijolo', hex: '#C5341A', uso: 'Fundo da montagem e marca' }, { nome: 'Massa', hex: '#FFE3A3', uso: 'Botão principal e pedido' }, { nome: 'Folha', hex: '#1D5A3B', uso: 'Confirmação e detalhes' }, { nome: 'Forno', hex: '#2B1310', uso: 'Textos' }, { nome: 'Papel', hex: '#FFF8E8', uso: 'Fundo geral' }], tipografia: { titulos: 'Arial Black, pesada e apertada, como impressão de caixa de pizza', textos: 'Segoe UI, boa para ler no celular' }, desenho: 'Uma pizza grande, vista de cima, dividida em duas metades. Cada sabor escolhido troca os ingredientes daquele lado.', elemento_marcante: 'Pizza desenhada que muda a cada metade escolhida, e uma faixa de cobogó, criação do Recife.', componentes: ['Seletor de tamanho', 'Seletor de metades', 'Lista de sabores', 'Resumo do pedido', 'Perguntas em sanfona'], estados: ['Sabor escolhido em creme', 'Foco com contorno grosso', 'Pedido vazio explicado'] },
  interacoes: [{ o_que: 'Ingredientes caem na metade trocada', quando: 'Ao escolher um sabor', reduzido: 'A metade troca sem movimento' }, { o_que: 'A pizza assenta na mesa', quando: 'Ao mudar o tamanho', reduzido: 'Muda de tamanho direto' }, { o_que: 'O contador do pedido salta', quando: 'Ao pôr uma pizza', reduzido: 'Só o número muda' }],
  marca: { itens: [{ criterio: 'Cores do cliente, não do estúdio', ok: true, ajuste: '', responsavel: '' }, { criterio: 'Nome e cidade corretos', ok: true, ajuste: '', responsavel: '' }, { criterio: 'Preços marcados como exemplo', ok: true, ajuste: '', responsavel: '' }, { criterio: 'Nenhum depoimento ou número inventado', ok: true, ajuste: '', responsavel: '' }, { criterio: 'Imagens com origem: ilustrações próprias', ok: true, ajuste: '', responsavel: '' }], aceite: true },
};
