import { parseIsoDate, toIsoDate } from '@/lib/format'
import { daysUntil } from '@/lib/product/expiration'

import type { MedicineItemDTO } from './types'

/*
 * Mirrors MedicineItem and MedicinePricingPolicy in the API. A batch's expiry
 * is a month (as printed on the box); the medicine has to leave the shelf 30
 * days before the end of that month. The price follows a continuous curve:
 * 0% off with 120 days or more left, rising linearly to 40% at the deadline,
 * plus 10 points while the batch holds 30 units or more.
 */

export const SAFETY_MARGIN_DAYS = 30
export const CURVE_DAYS = 120
export const CURVE_MAX_DISCOUNT = 40
export const LARGE_BATCH_UNITS = 30
export const LARGE_BATCH_BONUS = 10

/** `yyyy-MM-dd` of the last day of a `yyyy-MM` month. */
export function endOfMonth(yearMonth: string): string {
  const [year, month] = yearMonth.split('-').map(Number)
  return toIsoDate(new Date(year, month, 0))
}

/** `yyyy-MM-dd` of the critical deadline, or of the expiration date when it comes first. */
export function criticalDeadline(
  medicine: Pick<MedicineItemDTO, 'batchExpiry' | 'expirationDate'>
): string {
  const deadline = parseIsoDate(endOfMonth(medicine.batchExpiry))
  deadline.setDate(deadline.getDate() - SAFETY_MARGIN_DAYS)
  const iso = toIsoDate(deadline)
  return medicine.expirationDate && medicine.expirationDate < iso
    ? medicine.expirationDate
    : iso
}

/** Whole days left until the critical deadline (negative once it has passed). */
export function daysToDeadline(
  medicine: Pick<MedicineItemDTO, 'batchExpiry' | 'expirationDate'>,
  today: Date = new Date()
): number {
  return daysUntil(criticalDeadline(medicine), today)
}

/** The automatic discount (%) the API applies, by days left and stock. */
export function expectedDiscount(daysLeft: number, stock: number): number {
  const days = Math.max(0, Math.min(daysLeft, CURVE_DAYS))
  const curve = (1 - days / CURVE_DAYS) * CURVE_MAX_DISCOUNT
  const bonus = stock >= LARGE_BATCH_UNITS ? LARGE_BATCH_BONUS : 0
  return Math.round((curve + bonus) * 100) / 100
}

export type DeadlineStatus = 'fullPrice' | 'dropping' | 'ending' | 'over'

export function getDeadlineStatus(
  medicine: Pick<MedicineItemDTO, 'batchExpiry' | 'expirationDate'>,
  today: Date = new Date()
): DeadlineStatus {
  const days = daysToDeadline(medicine, today)
  if (days < 0) return 'over'
  if (days <= SAFETY_MARGIN_DAYS) return 'ending'
  if (days < CURVE_DAYS) return 'dropping'
  return 'fullPrice'
}

/** `03/2027` from `2027-03`. */
export function formatYearMonth(yearMonth: string): string {
  const [year, month] = yearMonth.split('-')
  return `${month}/${year}`
}
