export type FragId = 'sal' | 'figo' | 'fumo' | 'ambar'

export type Fragrancia = {
  id: FragId
  n: string
  nome: string
  lugar: string
  hora: string
  frase: string
  notas: { chegada: string[]; permanencia: string[]; memoria: string[] }
  perfil: { esq: string; dir: string; valor: number }[]
  cores: { ink: string; mist: string; grey: string; acc: string }
  /** acento em "r,g,b" para fundos que pedem rgb */
  rgb: string
  video: string
  close: string
}

export const FRAGRANCIAS: Fragrancia[] = [
  {
    id: 'sal', n: '01', nome: 'Sal', lugar: 'mar de inverno', hora: '7h, maré baixa',
    frase: 'Sal na boca, vento frio, o mar ainda dormindo.',
    notas: { chegada: ['sal marinho', 'bergamota', 'pimenta rosa'], permanencia: ['alga', 'íris', 'sálvia'], memoria: ['âmbar cinza', 'madeira flutuante', 'almíscar'] },
    perfil: [{ esq: 'fresco', dir: 'quente', valor: 18 }, { esq: 'leve', dir: 'denso', valor: 32 }, { esq: 'dia', dir: 'noite', valor: 22 }],
    cores: { ink: '#0e171d', mist: '#d5dfe3', grey: '#86a0ab', acc: '#8fd3e0' }, rgb: '143,211,224',
    video: '/media/sal-mar', close: '/media/sal-onda',
  },
  {
    id: 'figo', n: '02', nome: 'Figo', lugar: 'figueira ao meio-dia', hora: '12h, sombra curta',
    frase: 'Sombra verde, leite da folha quebrada, terra quente.',
    notas: { chegada: ['folha de figo', 'limão siciliano', 'cassis'], permanencia: ['leite de figo', 'coco', 'jasmim'], memoria: ['cedro', 'terra molhada', 'musgo'] },
    perfil: [{ esq: 'fresco', dir: 'quente', valor: 42 }, { esq: 'leve', dir: 'denso', valor: 48 }, { esq: 'dia', dir: 'noite', valor: 28 }],
    cores: { ink: '#10160d', mist: '#e2e6d2', grey: '#97a184', acc: '#b5cf63' }, rgb: '181,207,99',
    video: '/media/figo-galhos', close: '/media/figo-galhos',
  },
  {
    id: 'fumo', n: '03', nome: 'Fumo', lugar: 'capela fechada', hora: '21h, última vela',
    frase: 'Pedra fria, vela acesa, incenso preso no teto.',
    notas: { chegada: ['pimenta preta', 'cardamomo', 'cominho'], permanencia: ['incenso', 'couro', 'rosa escura'], memoria: ['bétula defumada', 'vetiver', 'mirra'] },
    perfil: [{ esq: 'fresco', dir: 'quente', valor: 78 }, { esq: 'leve', dir: 'denso', valor: 86 }, { esq: 'dia', dir: 'noite', valor: 92 }],
    cores: { ink: '#0c0a09', mist: '#e8e0d6', grey: '#a3978b', acc: '#ff6a2b' }, rgb: '255,106,43',
    video: '/media/fumo-capela', close: '/media/fumo-incenso',
  },
  {
    id: 'ambar', n: '04', nome: 'Âmbar', lugar: 'pele às seis da tarde', hora: '18h, luz baixa',
    frase: 'Luz baixa, mel no pulso, o dia indo embora devagar.',
    notas: { chegada: ['tangerina', 'açafrão', 'pimenta rosa'], permanencia: ['mel', 'rosa seca', 'flor de laranjeira'], memoria: ['âmbar', 'baunilha', 'sândalo'] },
    perfil: [{ esq: 'fresco', dir: 'quente', valor: 74 }, { esq: 'leve', dir: 'denso', valor: 68 }, { esq: 'dia', dir: 'noite', valor: 62 }],
    cores: { ink: '#1a0e07', mist: '#f3e4cd', grey: '#b79c84', acc: '#f2a541' }, rgb: '242,165,65',
    video: '/media/ambar-campo', close: '/media/ambar-mel',
  },
]

/** Dados factuais que o cliente precisa preencher antes de publicar. */
export const PENDENTE = {
  preco: 'R$ [INSERIR]',
  envio: '[INSERIR prazo de envio]',
  tamanhos: [
    { id: 'bolso', titulo: 'Frasco de bolso', ml: '[INSERIR] ml' },
    { id: 'frasco', titulo: 'Frasco', ml: '[INSERIR] ml' },
    { id: 'grande', titulo: 'Frasco grande', ml: '[INSERIR] ml' },
  ],
}

export const TAMANHO_NOME: Record<string, string> = Object.fromEntries(PENDENTE.tamanhos.map(t => [t.id, t.titulo]))
