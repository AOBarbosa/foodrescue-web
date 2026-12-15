import { describe, expect, it } from 'vitest'

import {
  type RegisterConsumerFormValues,
  registerConsumerSchema,
  toRegisterConsumerRequest,
} from './consumer'

const valid: RegisterConsumerFormValues = {
  name: 'Maria Silva',
  document: '529.982.247-25',
  email: 'maria@example.com',
  password: 'secret',
}

function messages(values: RegisterConsumerFormValues) {
  const result = registerConsumerSchema.safeParse(values)
  return Object.fromEntries(
    (result.error?.issues ?? []).map((i) => [i.path.join('.'), i.message])
  )
}

describe('registerConsumerSchema', () => {
  it('accepts valid consumer registration values', () => {
    expect(messages(valid)).toEqual({})
  })

  it('requires name, CPF, email and password', () => {
    expect(
      messages({
        name: '   ',
        document: '',
        email: '',
        password: '',
      })
    ).toEqual({
      name: 'Informe seu nome.',
      document: 'Informe seu CPF.',
      email: 'Informe o e-mail.',
      password: 'Informe a senha.',
    })
  })

  it('rejects an invalid email format', () => {
    expect(messages({ ...valid, email: 'nao-e-um-email' })).toEqual({
      email: 'E-mail inválido.',
    })
  })

  it('rejects a CPF with a wrong check digit', () => {
    expect(messages({ ...valid, document: '529.982.247-24' })).toEqual({
      document: 'CPF inválido.',
    })
  })
})

describe('toRegisterConsumerRequest', () => {
  it('sends the CPF without the mask', () => {
    expect(toRegisterConsumerRequest(valid)).toEqual({
      ...valid,
      document: '52998224725',
    })
  })
})
