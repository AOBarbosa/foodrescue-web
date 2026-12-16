import { parseIsoDate, toIsoDate } from '@/lib/format'
import { daysUntil } from '@/lib/product/expiration'

import type { FlowerItemDTO } from './types'

/*
 * Mirrors FlowerItem and FlowerPricingPolicy in the API: a flower's life
 * starts on the day it was cut and lasts `vaseLifeDays`. The API ends it at the
 * shop's closing time on the last day; here the day is enough.
 */

export type VaseLifeStatus = 'fresh' | 'halfway' | 'ending' | 'lastDay' | 'over'

/** `yyyy-MM-dd` of the last day of the vase life, or of the expiration date when it comes first. */
export function endOfVaseLife(
  flower: Pick<FlowerItemDTO, 'harvestDate' | 'vaseLifeDays' | 'expirationDate'>
): string {
  const end = parseIsoDate(flower.harvestDate)
  end.setDate(end.getDate() + flower.vaseLifeDays)
  const vaseLifeEnd = toIsoDate(end)
  return flower.expirationDate && flower.expirationDate < vaseLifeEnd
    ? flower.expirationDate
    : vaseLifeEnd
}

/** Whole days left until the end of the vase life (negative once it is over). */
export function vaseLifeDaysLeft(
  flower: Pick<
    FlowerItemDTO,
    'harvestDate' | 'vaseLifeDays' | 'expirationDate'
  >,
  today: Date = new Date()
): number {
  return daysUntil(endOfVaseLife(flower), today)
}

/** Share of the vase life already gone, from 0 (cut today) to 1 (over). */
export function vaseLifeUsed(
  flower: Pick<FlowerItemDTO, 'harvestDate' | 'vaseLifeDays'>,
  today: Date = new Date()
): number {
  if (flower.vaseLifeDays <= 0) return 1
  const elapsed = -daysUntil(flower.harvestDate, today)
  return Math.max(0, Math.min(1, elapsed / flower.vaseLifeDays))
}

/**
 * Same thresholds as the API's FlowerPricingPolicy (half of the life gone:
 * 20% off; three quarters: 40%), so the chip warns when the price starts to
 * drop.
 */
export function getVaseLifeStatus(
  flower: Pick<
    FlowerItemDTO,
    'harvestDate' | 'vaseLifeDays' | 'expirationDate'
  >,
  today: Date = new Date()
): VaseLifeStatus {
  const daysLeft = vaseLifeDaysLeft(flower, today)
  if (daysLeft < 0) return 'over'
  if (daysLeft === 0) return 'lastDay'
  const used = vaseLifeUsed(flower, today)
  if (used >= 0.75) return 'ending'
  if (used >= 0.5) return 'halfway'
  return 'fresh'
}
