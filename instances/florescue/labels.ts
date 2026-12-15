import type { FlowerType } from './types'

export const FLOWER_TYPE_LABELS: Record<FlowerType, string> = {
  CUT_FLOWER: 'Flor de corte',
  POTTED_PLANT: 'Planta em vaso',
  ARRANGEMENT: 'Arranjo',
}

export const FLOWER_TYPE_HINTS: Record<FlowerType, string> = {
  CUT_FLOWER:
    'Reservada em maços de 5 hastes e retirada no mesmo dia da reserva.',
  POTTED_PLANT: 'Reservada por unidade.',
  ARRANGEMENT: 'Reservado por unidade.',
}
