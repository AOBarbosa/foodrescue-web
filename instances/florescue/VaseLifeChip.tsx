import { Chip, type ChipProps } from '@mui/material'

import type { ProductDTO } from '@/types/product'

import type { FlowerItemDTO } from './types'
import { getVaseLifeStatus, vaseLifeDaysLeft } from './vaseLife'

const COLORS: Record<
  ReturnType<typeof getVaseLifeStatus>,
  ChipProps['color']
> = {
  fresh: 'success',
  halfway: 'warning',
  ending: 'warning',
  lastDay: 'error',
  over: 'error',
}

function label(flower: FlowerItemDTO, today: Date): string {
  const status = getVaseLifeStatus(flower, today)
  if (status === 'over') return 'Vida em vaso encerrada'
  if (status === 'lastDay') return 'Último dia'
  const days = vaseLifeDaysLeft(flower, today)
  return days === 1 ? '1 dia restante' : `${days} dias restantes`
}

/** How much of the flower's vase life is left (hot spot 1 of FloRescue). */
export function VaseLifeChip({
  resource,
  today = new Date(),
}: {
  resource: ProductDTO
  today?: Date
}) {
  const flower = resource as FlowerItemDTO
  if (!flower.harvestDate || !flower.vaseLifeDays) {
    return <Chip size="small" label="Sem data de corte" variant="outlined" />
  }
  const status = getVaseLifeStatus(flower, today)
  return (
    <Chip
      size="small"
      label={label(flower, today)}
      color={COLORS[status]}
      variant={status === 'fresh' ? 'outlined' : 'filled'}
    />
  )
}
