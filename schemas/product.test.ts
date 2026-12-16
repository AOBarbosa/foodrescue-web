import { describe, expect, it } from 'vitest'

import {
  inventoryUpdateSchema,
  parsePrice,
  toUpdateInventoryRequest,
} from './product'

describe('parsePrice', () => {
  it.each([
    ['9,90', 9.9],
    ['9.90', 9.9],
    ['10', 10],
    ['1.234,50', 1234.5],
    ['-1', -1],
  ])('parses %s', (input, expected) => {
    expect(parsePrice(input)).toBe(expected)
  })

  it.each(['', 'abc', '9,999', '1,2,3'])('rejects %s', (input) => {
    expect(parsePrice(input)).toBeNull()
  })
})

describe('inventoryUpdateSchema', () => {
  const issues = (values: { stockQuantity: string; expirationDate: string }) =>
    Object.fromEntries(
      (inventoryUpdateSchema.safeParse(values).error?.issues ?? []).map((i) => [
        i.path.join('.'),
        i.message,
      ])
    )

  it('accepts stock only, date only, or both', () => {
    expect(issues({ stockQuantity: '0', expirationDate: '' })).toEqual({})
    expect(issues({ stockQuantity: '', expirationDate: '2026-10-01' })).toEqual(
      {}
    )
    expect(
      issues({ stockQuantity: '7', expirationDate: '2026-10-01' })
    ).toEqual({})
  })

  it('accepts a past expiration date (the backend only warns)', () => {
    expect(issues({ stockQuantity: '', expirationDate: '2020-01-01' })).toEqual(
      {}
    )
  })

  it('rejects an empty update', () => {
    expect(issues({ stockQuantity: '', expirationDate: '' })).toEqual({
      stockQuantity: 'Informe o estoque, a validade ou ambos.',
    })
  })

  it('rejects a negative or fractional stock', () => {
    expect(issues({ stockQuantity: '-1', expirationDate: '' })).toEqual({
      stockQuantity: 'O estoque não pode ser negativo.',
    })
    expect(issues({ stockQuantity: '1.5', expirationDate: '' })).toEqual({
      stockQuantity: 'Informe um número inteiro.',
    })
  })
})

describe('toUpdateInventoryRequest', () => {
  it('sends only the informed fields', () => {
    expect(
      toUpdateInventoryRequest({ stockQuantity: '5', expirationDate: '' })
    ).toEqual({ stockQuantity: 5 })
    expect(
      toUpdateInventoryRequest({
        stockQuantity: '',
        expirationDate: '2026-10-01',
      })
    ).toEqual({
      expirationDate: '2026-10-01',
    })
  })
})
