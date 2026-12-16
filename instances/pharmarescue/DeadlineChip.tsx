import { Chip, type ChipProps } from '@mui/material'

import type { ProductDTO } from '@/types/product'

import { daysToDeadline, expectedDiscount, getDeadlineStatus } from './deadline'
import type { MedicineItemDTO } from './types'

const COLORS: Record<
  ReturnType<typeof getDeadlineStatus>,
  ChipProps['color']
> = {
  fullPrice: 'success',
  dropping: 'warning',
  ending: 'error',
  over: 'error',
}

function label(medicine: MedicineItemDTO, today: Date): string {
  const days = daysToDeadline(medicine, today)
  if (days < 0) return 'Prazo de venda encerrado'
  const left = days === 1 ? '1 dia até o prazo' : `${days} dias até o prazo`
  const discount = expectedDiscount(days, medicine.stockQuantity)
  return discount > 0
    ? `${left} · ${discount.toLocaleString('pt-BR')}% off`
    : left
}

/** Days left until the critical deadline and the automatic discount (hot spots 1 and 2). */
export function DeadlineChip({
  resource,
  today = new Date(),
}: {
  resource: ProductDTO
  today?: Date
}) {
  const medicine = resource as MedicineItemDTO
  if (!medicine.batchExpiry) {
    return <Chip size="small" label="Sem validade do lote" variant="outlined" />
  }
  const status = getDeadlineStatus(medicine, today)
  return (
    <Chip
      size="small"
      label={label(medicine, today)}
      color={COLORS[status]}
      variant={status === 'fullPrice' ? 'outlined' : 'filled'}
    />
  )
}
