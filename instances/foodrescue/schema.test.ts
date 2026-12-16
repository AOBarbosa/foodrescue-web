import { describe, expect, it } from 'vitest'

import {
  createFoodItemSchema,
  type FoodItemFormValues,
  toCreateFoodItemRequest,
} from './schema'

const valid: FoodItemFormValues = {
  name: 'Pão de forma integral',
  category: 'Padaria',
  originalPrice: '9,90',
  photoUrl: '',
  storageTemperature: 'AMBIENT',
  allergens: [],
  surpriseBag: false,
}

function messages(values: FoodItemFormValues) {
  const result = createFoodItemSchema.safeParse(values)
  return Object.fromEntries(
    (result.error?.issues ?? []).map((i) => [i.path.join('.'), i.message])
  )
}

describe('createFoodItemSchema', () => {
  it('accepts a valid product, with or without photo', () => {
    expect(messages(valid)).toEqual({})
    expect(
      messages({ ...valid, photoUrl: 'https://example.com/pao.jpg' })
    ).toEqual({})
  })

  it('requires name, category and price', () => {
    expect(
      messages({
        ...valid,
        name: '',
        category: ' ',
        originalPrice: '',
        storageTemperature: '',
      })
    ).toEqual({
      name: 'Informe o nome do produto.',
      category: 'Informe a categoria.',
      originalPrice: 'Informe o preço.',
      storageTemperature: 'Informe como o produto é armazenado.',
    })
  })

  it.each(['0', '0,00', '-5'])('rejects price %s (must be > 0)', (price) => {
    expect(messages({ ...valid, originalPrice: price })).toEqual({
      originalPrice: 'O preço deve ser maior que zero.',
    })
  })

  it('rejects a non-numeric price and an invalid photo URL', () => {
    expect(
      messages({ ...valid, originalPrice: 'dez', photoUrl: 'not a url' })
    ).toEqual({
      originalPrice: 'Informe um valor como 9,90.',
      photoUrl: 'Informe um endereço (URL) válido.',
    })
  })
})

describe('toCreateFoodItemRequest', () => {
  it('converts the price and omits an empty photo', () => {
    expect(toCreateFoodItemRequest(valid)).toEqual({
      name: 'Pão de forma integral',
      category: 'Padaria',
      originalPrice: 9.9,
      storageTemperature: 'AMBIENT',
      allergens: [],
      surpriseBag: false,
    })
  })

  it('sends the food attributes', () => {
    expect(
      toCreateFoodItemRequest({
        ...valid,
        storageTemperature: 'REFRIGERATED',
        allergens: ['LACTOSE', 'EGGS'],
        surpriseBag: true,
      })
    ).toMatchObject({
      storageTemperature: 'REFRIGERATED',
      allergens: ['LACTOSE', 'EGGS'],
      surpriseBag: true,
    })
  })
})
