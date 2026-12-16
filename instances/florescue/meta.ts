import type { InstanceMeta } from '../types'

import { FLOWER_OFFERER_CATEGORIES } from './types'

/** FloRescue: cut flowers, potted plants and arrangements close to wilting. */
export const florescueMeta: InstanceMeta = {
  id: 'florescue',
  name: 'FloRescue',
  description:
    'Conecta floriculturas com flores e plantas perto de murchar a consumidores, reduzindo o desperdício de flores.',
  cookiePrefix: 'flo',
  // Orchid pink and leaf green.
  palette: { primary: '#b5367a', secondary: '#3d8b5f', background: '#fbf6f8' },
  home: {
    title: 'Menos flores no lixo, mais cor nos lares.',
    subtitle:
      'O FloRescue conecta floriculturas com flores e plantas perto de murchar a quem quer aproveitá-las.',
    steps: [
      {
        title: 'Cadastre sua floricultura',
        description: 'Floriculturas, garden centers e atacados de flores.',
      },
      {
        title: 'Registre flores e plantas',
        description:
          'Espécie, tipo, data de corte e quantos dias duram no vaso.',
      },
      {
        title: 'Acompanhe a vida em vaso',
        description:
          'Saiba o que está perto de murchar antes que vire desperdício.',
      },
    ],
  },
  offerer: {
    categories: FLOWER_OFFERER_CATEGORIES,
    categoryLabels: {
      FLOWER_SHOP: 'Floricultura',
      GARDEN_CENTER: 'Garden center',
      WHOLESALER: 'Atacado de flores',
    },
    examples: 'Floriculturas, garden centers e atacados de flores',
  },
  resource: {
    apiPath: '/flowers',
    deadlineLabel: 'Fim da vida em vaso',
    listSubtitle:
      'As flores e plantas da sua loja, das que murcham primeiro às que duram mais.',
    newSubtitle: 'O estoque é informado depois, na página do item.',
    emptyDescription:
      'Cadastre as flores e plantas que você vende para acompanhar estoque e vida em vaso.',
    suggestedCategories: [
      'Arranjos',
      'Buquês',
      'Folhagens',
      'Girassóis',
      'Lírios',
      'Orquídeas',
      'Plantas em vaso',
      'Rosas',
      'Tulipas',
    ],
  },
  horizon: {
    until: 'até o fim da vida em vaso',
    at: 'no fim da vida em vaso',
  },
  indicators: {
    savedUnitsTitle: 'Flores Salvas',
    pageSubtitle:
      'Consulte quantas flores e plantas foram salvas do descarte, a receita recuperada e o aproveitamento das recomendações.',
  },
}
