import { describe, expect, it } from 'vitest'

import { formatCpf, isValidCpf } from './cpf'

describe('isValidCpf', () => {
  it.each(['52998224725', '529.982.247-25', '11144477735'])(
    'accepts %s',
    (cpf) => {
      expect(isValidCpf(cpf)).toBe(true)
    }
  )

  it.each([
    ['wrong check digit', '52998224724'],
    ['all digits equal', '11111111111'],
    ['too short', '5299822472'],
    ['empty', ''],
  ])('rejects %s', (_, cpf) => {
    expect(isValidCpf(cpf)).toBe(false)
  })
})

describe('formatCpf', () => {
  it.each([
    ['529', '529'],
    ['5299', '529.9'],
    ['5299822', '529.982.2'],
    ['52998224725', '529.982.247-25'],
    ['529982247259999', '529.982.247-25'],
  ])('formats %s as %s', (input, expected) => {
    expect(formatCpf(input)).toBe(expected)
  })
})
