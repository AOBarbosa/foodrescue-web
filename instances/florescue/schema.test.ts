import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  createFlowerItemSchema,
  type FlowerItemFormValues,
  toCreateFlowerItemRequest,
} from './schema'

const valid: FlowerItemFormValues = {
  name: 'Rosas vermelhas',
  category: 'Rosas',
  originalPrice: '4,00',
  photoUrl: '',
  species: 'Rosa gallica',
  flowerType: 'CUT_FLOWER',
  harvestDate: '2026-12-14',
  vaseLifeDays: '7',
}

function messages(values: FlowerItemFormValues) {
  const result = createFlowerItemSchema.safeParse(values)
  return Object.fromEntries(
    (result.error?.issues ?? []).map((i) => [i.path.join('.'), i.message])
  )
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 15, 10, 0))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('createFlowerItemSchema', () => {
  it('accepts a valid flower, cut today or before', () => {
    expect(messages(valid)).toEqual({})
    expect(messages({ ...valid, harvestDate: '2026-12-15' })).toEqual({})
  })

  it('requires the flower fields too', () => {
    expect(
      messages({
        ...valid,
        species: ' ',
        flowerType: '',
        harvestDate: '',
        vaseLifeDays: '',
      })
    ).toEqual({
      species: 'Informe a espécie.',
      flowerType: 'Informe o tipo.',
      harvestDate: 'Informe a data de corte.',
      vaseLifeDays: 'Informe quantos dias a flor dura no vaso.',
    })
  })

  it('rejects a harvest in the future (@PastOrPresent)', () => {
    expect(messages({ ...valid, harvestDate: '2026-12-16' })).toEqual({
      harvestDate: 'A data de corte não pode estar no futuro.',
    })
  })

  it.each(['0', '-2', '2,5', 'sete'])(
    'rejects %s days of vase life',
    (vaseLifeDays) => {
      expect(messages({ ...valid, vaseLifeDays })).toEqual({
        vaseLifeDays: 'Informe um número inteiro de dias, maior que zero.',
      })
    }
  )
})

describe('toCreateFlowerItemRequest', () => {
  it('builds the RegisterFlowerItemDTO payload', () => {
    expect(toCreateFlowerItemRequest(valid)).toEqual({
      name: 'Rosas vermelhas',
      category: 'Rosas',
      originalPrice: 4,
      species: 'Rosa gallica',
      flowerType: 'CUT_FLOWER',
      harvestDate: '2026-12-14',
      vaseLifeDays: 7,
    })
  })
})
