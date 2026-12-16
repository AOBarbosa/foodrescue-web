import { describe, expect, it } from 'vitest'

import {
  criticalDeadline,
  daysToDeadline,
  endOfMonth,
  expectedDiscount,
  formatYearMonth,
  getDeadlineStatus,
} from './deadline'

const TODAY = new Date(2026, 11, 15) // 2026-12-15

const batch = (batchExpiry: string, expirationDate: string | null = null) => ({
  batchExpiry,
  expirationDate,
})

describe('criticalDeadline', () => {
  it('is the end of the expiry month minus 30 days', () => {
    expect(endOfMonth('2028-02')).toBe('2028-02-29')
    expect(criticalDeadline(batch('2027-03'))).toBe('2027-03-01')
    expect(criticalDeadline(batch('2027-01'))).toBe('2027-01-01')
  })

  it('is the expiration date when it comes first, never later', () => {
    expect(criticalDeadline(batch('2027-03', '2027-02-10'))).toBe('2027-02-10')
    expect(criticalDeadline(batch('2027-03', '2027-03-20'))).toBe('2027-03-01')
  })
})

describe('expectedDiscount (mirrors MedicinePricingPolicy)', () => {
  it.each([
    [200, 10, 0],
    [120, 10, 0],
    [90, 10, 10],
    [89, 10, 10.33],
    [30, 10, 30],
    [0, 10, 40],
    [90, 30, 20],
    [90, 29, 10],
    [200, 30, 10],
  ])('%i days left and %i units: %d%%', (days, stock, discount) => {
    expect(expectedDiscount(days, stock)).toBe(discount)
  })
})

describe('getDeadlineStatus', () => {
  it.each([
    ['fullPrice', '2027-12'],
    ['dropping', '2027-04'],
    ['ending', '2027-01'],
    ['over', '2026-12'],
  ] as const)('is %s for a batch expiring %s', (status, expiry) => {
    expect(getDeadlineStatus(batch(expiry), TODAY)).toBe(status)
  })

  it('counts the days to the deadline', () => {
    expect(daysToDeadline(batch('2027-01'), TODAY)).toBe(17)
  })
})

it('formats the month as printed on the box', () => {
  expect(formatYearMonth('2027-03')).toBe('03/2027')
})
