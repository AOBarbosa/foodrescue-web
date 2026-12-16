import { describe, expect, it } from 'vitest'

import {
  endOfVaseLife,
  getVaseLifeStatus,
  vaseLifeDaysLeft,
  vaseLifeUsed,
} from './vaseLife'

const TODAY = new Date(2026, 11, 15) // 2026-12-15

const rose = (harvestDate: string, vaseLifeDays: number) => ({
  harvestDate,
  vaseLifeDays,
  expirationDate: null,
})

describe('endOfVaseLife', () => {
  it('is the harvest day plus the vase life', () => {
    expect(endOfVaseLife(rose('2026-12-10', 5))).toBe('2026-12-15')
    expect(endOfVaseLife(rose('2026-12-30', 5))).toBe('2027-01-04')
  })

  it('is the expiration date when it comes first, never later', () => {
    expect(
      endOfVaseLife({ ...rose('2026-12-10', 5), expirationDate: '2026-12-12' })
    ).toBe('2026-12-12')
    expect(
      endOfVaseLife({ ...rose('2026-12-10', 5), expirationDate: '2026-12-30' })
    ).toBe('2026-12-15')
  })
})

describe('vaseLifeDaysLeft and vaseLifeUsed', () => {
  it('count from the harvest to the end of the vase life', () => {
    expect(vaseLifeDaysLeft(rose('2026-12-11', 10), TODAY)).toBe(6)
    expect(vaseLifeUsed(rose('2026-12-11', 10), TODAY)).toBeCloseTo(0.4)
  })

  it('stay within 0 and 1', () => {
    expect(vaseLifeUsed(rose('2026-12-15', 10), TODAY)).toBe(0)
    expect(vaseLifeUsed(rose('2026-11-01', 10), TODAY)).toBe(1)
  })
})

describe('getVaseLifeStatus', () => {
  it.each([
    ['fresh', '2026-12-14', 10],
    ['halfway', '2026-12-10', 10],
    ['ending', '2026-12-07', 10],
    ['lastDay', '2026-12-05', 10],
    ['over', '2026-12-01', 10],
  ] as const)(
    'is %s for a flower cut on %s lasting %i days',
    (status, harvest, days) => {
      expect(getVaseLifeStatus(rose(harvest, days), TODAY)).toBe(status)
    }
  )

  it('uses the share of the life, so a long-lived plant stays fresh longer', () => {
    // 5 days after the cut: halfway for a 10-day rose, fresh for a 30-day plant
    expect(getVaseLifeStatus(rose('2026-12-10', 10), TODAY)).toBe('halfway')
    expect(getVaseLifeStatus(rose('2026-12-10', 30), TODAY)).toBe('fresh')
  })
})
