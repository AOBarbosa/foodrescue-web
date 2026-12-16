import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  createMedicineItemSchema,
  type MedicineItemFormValues,
  toCreateMedicineItemRequest,
} from './schema'

const valid: MedicineItemFormValues = {
  name: 'Dipirona 500 mg',
  category: 'Analgésicos',
  originalPrice: '12,50',
  photoUrl: '',
  activeIngredient: ' dipirona ',
  batchNumber: 'L2391',
  batchExpiry: '2027-03',
  stripe: 'FREE',
}

function messages(values: MedicineItemFormValues) {
  const result = createMedicineItemSchema.safeParse(values)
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

describe('createMedicineItemSchema', () => {
  it('accepts a valid medicine expiring next month or later', () => {
    expect(messages(valid)).toEqual({})
    expect(
      messages({ ...valid, batchExpiry: '2027-01', stripe: 'RED' })
    ).toEqual({})
  })

  it('requires the medicine fields too', () => {
    expect(
      messages({
        ...valid,
        activeIngredient: ' ',
        batchNumber: '',
        batchExpiry: '',
        stripe: '',
      })
    ).toEqual({
      activeIngredient: 'Informe o princípio ativo.',
      batchNumber: 'Informe o lote.',
      batchExpiry: 'Informe a validade do lote.',
      stripe: 'Informe a tarja.',
    })
  })

  it('rejects a batch expiring this month or before (@Future)', () => {
    expect(messages({ ...valid, batchExpiry: '2026-12' })).toEqual({
      batchExpiry: 'O lote precisa vencer depois deste mês.',
    })
  })

  it('refuses controlled medicines (black stripe)', () => {
    expect(messages({ ...valid, stripe: 'BLACK' })).toEqual({
      stripe:
        'Medicamentos controlados (tarja preta) não podem ser oferecidos.',
    })
  })
})

describe('toCreateMedicineItemRequest', () => {
  it('builds the RegisterMedicineItemDTO payload', () => {
    expect(toCreateMedicineItemRequest(valid)).toEqual({
      name: 'Dipirona 500 mg',
      category: 'Analgésicos',
      originalPrice: 12.5,
      activeIngredient: 'dipirona',
      batchNumber: 'L2391',
      batchExpiry: '2027-03',
      stripe: 'FREE',
    })
  })
})
