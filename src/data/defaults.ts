import { BoardState, ColumnColorId, ColumnColorTheme } from '../types';

export const COLUMN_COLOR_THEMES: Record<ColumnColorId, ColumnColorTheme> = {
  emerald: {
    id: 'emerald',
    label: 'Verde Floresta',
    accentHex: '#10B981',
    columnBg: '#0E231D',
    cardBg: '#16332B',
    borderHex: '#234D41',
    buttonBg: '#059669',
    buttonHoverBg: '#047857',
  },
  violet: {
    id: 'violet',
    label: 'Roxo Violeta',
    accentHex: '#A855F7',
    columnBg: '#1B152C',
    cardBg: '#271F3F',
    borderHex: '#3D3163',
    buttonBg: '#7C3AED',
    buttonHoverBg: '#6D28D9',
  },
  blue: {
    id: 'blue',
    label: 'Azul Oceano',
    accentHex: '#3B82F6',
    columnBg: '#101F33',
    cardBg: '#172C47',
    borderHex: '#25446B',
    buttonBg: '#2563EB',
    buttonHoverBg: '#1D4ED8',
  },
  orange: {
    id: 'orange',
    label: 'Terracota',
    accentHex: '#F97316',
    columnBg: '#261811',
    cardBg: '#362319',
    borderHex: '#543728',
    buttonBg: '#C2410C',
    buttonHoverBg: '#9A3412',
  },
  rose: {
    id: 'rose',
    label: 'Rosa Carmim',
    accentHex: '#F43F5E',
    columnBg: '#28131D',
    cardBg: '#381C29',
    borderHex: '#592C41',
    buttonBg: '#E11D48',
    buttonHoverBg: '#BE123C',
  },
  cyan: {
    id: 'cyan',
    label: 'Ciano Petróleo',
    accentHex: '#06B6D4',
    columnBg: '#0E222A',
    cardBg: '#15313C',
    borderHex: '#224C5C',
    buttonBg: '#0E7490',
    buttonHoverBg: '#155E75',
  },
  indigo: {
    id: 'indigo',
    label: 'Índigo Noturno',
    accentHex: '#6366F1',
    columnBg: '#151930',
    cardBg: '#1E2445',
    borderHex: '#30396B',
    buttonBg: '#4F46E5',
    buttonHoverBg: '#4338CA',
  },
  olive: {
    id: 'olive',
    label: 'Verde Oliva',
    accentHex: '#84CC16',
    columnBg: '#1C2211',
    cardBg: '#283019',
    borderHex: '#414F29',
    buttonBg: '#4D7C0F',
    buttonHoverBg: '#3F6212',
  },
};

export const COLUMN_COLOR_ORDER: ColumnColorId[] = [
  'emerald',
  'violet',
  'blue',
  'orange',
  'rose',
  'cyan',
  'indigo',
  'olive',
];

export const DEFAULT_CREATORS = ['Giseli', 'Myara', 'Julia', 'Larissa'];

export const DEFAULT_BOARD_STATE: BoardState = {
  creators: DEFAULT_CREATORS,
  columns: [
    {
      id: 'col-solo',
      title: 'Vídeos Solo',
      colorId: 'emerald',
      items: [
        {
          id: 'vid-solo-1',
          title: 'Gancho de academia nos 3s iniciais',
          url: 'https://www.instagram.com/',
          summary:
            'Utilizar uma roupa de academia e encenar bem para chamar atenção nos primeiros 3 segundos de gravação e colocar a câmera no ângulo certo é importante.',
          sentTo: ['Julia'],
          createdAt: 1733100000000,
        },
        {
          id: 'vid-solo-2',
          title: 'Rotina matinal com transição rápida',
          url: 'https://www.tiktok.com/',
          summary:
            'Começar com corte seco no espelho, manter iluminação natural lateral e encerrar com pergunta direta na legenda para gerar comentários.',
          sentTo: [],
          createdAt: 1733100001000,
        },
      ],
    },
    {
      id: 'col-casal',
      title: 'Vídeos de Casal',
      colorId: 'violet',
      items: [
        {
          id: 'vid-casal-1',
          title: 'Desafio de reação espontânea',
          url: 'https://www.instagram.com/',
          summary:
            'Gravar em plano aberto para mostrar a reação dos dois ao mesmo tempo; áudio ambiente limpo valoriza a naturalidade da cena.',
          sentTo: ['Giseli', 'Julia'],
          createdAt: 1733100002000,
        },
        {
          id: 'vid-casal-2',
          title: 'Pergunta rápida com troca de olhar',
          url: 'https://www.youtube.com/',
          summary:
            'Usar enquadramento próximo da altura dos olhos e legendas centralizadas curtas para manter retenção até o final do diálogo.',
          sentTo: ['Julia'],
          createdAt: 1733100003000,
        },
      ],
    },
    {
      id: 'col-historinha',
      title: 'Historinha falada',
      colorId: 'blue',
      items: [
        {
          id: 'vid-hist-1',
          title: 'Storytime com corte dinâmico',
          url: 'https://www.tiktok.com/',
          summary:
            'Abrir já no clímax da história sem introdução longa. Trocar de ângulo ou aproximar o zoom a cada mudança de assunto.',
          sentTo: ['Myara'],
          createdAt: 1733100004000,
        },
      ],
    },
    {
      id: 'col-legenda',
      title: 'Legenda viral',
      colorId: 'orange',
      items: [
        {
          id: 'vid-leg-1',
          title: 'POV com texto forte no topo',
          url: 'https://www.instagram.com/',
          summary:
            'Deixar o vídeo limpo com expressão marcante e colocar uma frase curta de identificação no terço superior da tela.',
          sentTo: ['Larissa'],
          createdAt: 1733100005000,
        },
      ],
    },
  ],
};
