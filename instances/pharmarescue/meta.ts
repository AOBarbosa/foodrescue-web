import type { InstanceMeta } from '../types'

import { PHARMACY_OFFERER_CATEGORIES, PRESCRIPTION_ATTRIBUTE } from './types'

/** PharmaRescue: medicines close to their expiry date. */
export const pharmarescueMeta: InstanceMeta = {
  id: 'pharmarescue',
  name: 'PharmaRescue',
  description:
    'Conecta farmácias com medicamentos perto do vencimento a consumidores, reduzindo o descarte de medicamentos.',
  cookiePrefix: 'ph',
  // Pharmacy teal and a calm blue.
  palette: { primary: '#0b7a75', secondary: '#2f5d9e', background: '#f4f9f9' },
  home: {
    title: 'Remédio bom não vai para o lixo.',
    subtitle:
      'O PharmaRescue conecta farmácias com medicamentos perto do vencimento a quem precisa deles, com desconto e dentro das regras.',
    steps: [
      {
        title: 'Cadastre sua farmácia',
        description: 'Farmácias, drogarias e distribuidoras.',
      },
      {
        title: 'Registre os lotes',
        description:
          'Princípio ativo, lote, validade (mês/ano) e tarja. Controlados não entram.',
      },
      {
        title: 'Acompanhe o prazo',
        description:
          'O preço cai aos poucos nos últimos 4 meses antes do prazo de venda.',
      },
    ],
  },
  offerer: {
    categories: PHARMACY_OFFERER_CATEGORIES,
    categoryLabels: {
      PHARMACY: 'Farmácia',
      DRUGSTORE: 'Drogaria',
      DISTRIBUTOR: 'Distribuidora',
    },
    examples: 'Farmácias, drogarias e distribuidoras',
  },
  resource: {
    apiPath: '/medicines',
    deadlineLabel: 'Prazo de venda',
    listSubtitle:
      'Os medicamentos da sua farmácia, dos que saem da prateleira primeiro aos que têm mais prazo.',
    newSubtitle: 'O estoque é informado depois, na página do medicamento.',
    emptyDescription:
      'Cadastre os lotes que você vende para acompanhar estoque e prazo de venda.',
    suggestedCategories: [
      'Analgésicos',
      'Antialérgicos',
      'Antibióticos',
      'Anti-inflamatórios',
      'Dermocosméticos',
      'Suplementos',
      'Vitaminas',
    ],
    deadlineUntil:
      'até o prazo de venda, 30 dias antes do fim do mês da validade',
    hideEmptyExpiration: true,
  },
  horizon: {
    until: 'nas próximas 4 semanas',
    at: 'daqui a 4 semanas',
  },
  indicators: {
    savedUnitsTitle: 'Medicamentos Salvos',
    pageSubtitle:
      'Consulte quantos medicamentos foram salvos do descarte, a receita recuperada e o aproveitamento das recomendações.',
  },
  reservation: {
    attributes: [
      {
        name: PRESCRIPTION_ATTRIBUTE,
        label: 'Número da receita',
        helperText: 'Obrigatório para medicamentos de tarja vermelha.',
      },
    ],
  },
}
