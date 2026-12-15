import type { InstanceMeta } from '../types'

import { FOOD_OFFERER_CATEGORIES } from './types'

/** FoodRescue: food and ready meals close to their expiration date. */
export const foodrescueMeta: InstanceMeta = {
  id: 'foodrescue',
  name: 'FoodRescue',
  description:
    'Conecta estabelecimentos com produtos perto do vencimento a consumidores, reduzindo o desperdício de alimentos.',
  cookiePrefix: 'fr',
  palette: { primary: '#1b7f4c', secondary: '#e8772e', background: '#f6f8f5' },
  home: {
    title: 'Menos desperdício, mais comida na mesa.',
    subtitle:
      'O FoodRescue conecta estabelecimentos com produtos perto do vencimento a consumidores que querem aproveitá-los.',
    steps: [
      {
        title: 'Cadastre seu estabelecimento',
        description: 'Padarias, restaurantes, mercados e lanchonetes.',
      },
      {
        title: 'Registre seus produtos',
        description: 'Nome, categoria e preço de cada item que você vende.',
      },
      {
        title: 'Acompanhe estoque e validade',
        description:
          'Saiba o que está perto de vencer antes que vire desperdício.',
      },
    ],
  },
  offerer: {
    categories: FOOD_OFFERER_CATEGORIES,
    categoryLabels: {
      BAKERY: 'Padaria',
      RESTAURANT: 'Restaurante',
      MARKET: 'Mercado',
      SNACK_BAR: 'Lanchonete',
    },
    examples: 'Padarias, restaurantes, mercados e lanchonetes',
  },
  resource: {
    apiPath: '/food-items',
    deadlineLabel: 'Validade',
    listSubtitle:
      'Os produtos do seu estabelecimento, dos que vencem primeiro aos sem validade.',
    newSubtitle:
      'Estoque e validade são informados depois, na página do produto.',
    emptyDescription:
      'Cadastre os produtos que você vende para acompanhar estoque e validade.',
    suggestedCategories: [
      'Pães',
      'Bolos e doces',
      'Salgados',
      'Refeições',
      'Laticínios',
      'Frios',
      'Hortifrúti',
      'Bebidas',
    ],
  },
  horizon: {
    until: 'até o fechamento de hoje',
    at: 'no fechamento',
  },
  indicators: {
    savedUnitsTitle: 'Alimentos Salvos',
    pageSubtitle:
      'Consulte o volume de alimentos salvos do descarte, a receita financeira recuperada e o aproveitamento das recomendações da IA.',
  },
}
