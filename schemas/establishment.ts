import { z } from 'zod'

import { isValidCnpj, onlyDigits } from '@/lib/validation/cnpj'
import {
  ESTABLISHMENT_CATEGORIES,
  type EstablishmentCategory,
  type LoginRequest,
  type RegisterEstablishmentRequest,
  type UpdateEstablishmentRequest,
} from '@/types/establishment'

/*
 * Client-side mirror of the backend rules (bean validation on
 * EstablishmentDTO / EstablishmentUpdateDTO / LoginRequest, plus the CNPJ
 * format check in EstablishmentBusinessValidator). Uniqueness of CNPJ and
 * e-mail can only be checked by the backend; those errors come back as
 * sub-errors and are mapped onto the fields by `applyServerErrors`.
 */

const requiredText = (message: string) =>
  z.string().trim().min(1, { error: message, abort: true })

const email = requiredText('Informe o e-mail.').pipe(
  z.email('E-mail inválido.')
)

const category = z
  .string()
  .refine(
    (value) => (ESTABLISHMENT_CATEGORIES as readonly string[]).includes(value),
    {
      message: 'Selecione a categoria.',
    }
  )

/** `HH:mm`, as an `<input type="time">` gives it. */
const time = (message: string) =>
  z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, { message })

const establishmentFields = {
  name: requiredText('Informe o nome do estabelecimento.'),
  cnpj: requiredText('Informe o CNPJ.').refine(isValidCnpj, {
    message: 'CNPJ inválido.',
  }),
  address: requiredText('Informe o endereço.'),
  category,
  openingTime: time('Informe o horário de abertura.'),
  closingTime: time('Informe o horário de fechamento.'),
  email,
}

/** Mirrors the backend rule: the opening time must be before the closing time. */
function opensBeforeClosing(values: {
  openingTime: string
  closingTime: string
}) {
  return values.openingTime.slice(0, 5) < values.closingTime.slice(0, 5)
}

const OPENS_BEFORE_CLOSING = {
  message: 'O fechamento deve ser depois da abertura.',
  path: ['closingTime'],
}

export const registerEstablishmentSchema = z
  .object({
    ...establishmentFields,
    password: z.string().min(1, 'Informe a senha.'),
  })
  .refine(opensBeforeClosing, OPENS_BEFORE_CLOSING)

/** Same fields as registration; a blank password keeps the current one. */
export const updateEstablishmentSchema = z
  .object({
    ...establishmentFields,
    password: z.string(),
  })
  .refine(opensBeforeClosing, OPENS_BEFORE_CLOSING)

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Informe a senha.'),
})

/** Shared by the register and edit forms (same fields, different password rule). */
export type EstablishmentFormValues = z.infer<
  typeof registerEstablishmentSchema
>
export type LoginFormValues = z.infer<typeof loginSchema>

export const ESTABLISHMENT_FORM_FIELDS = [
  'name',
  'cnpj',
  'address',
  'category',
  'openingTime',
  'closingTime',
  'email',
  'password',
] as const satisfies readonly (keyof EstablishmentFormValues)[]

export function toRegisterEstablishmentRequest(
  values: EstablishmentFormValues
): RegisterEstablishmentRequest {
  return {
    ...values,
    cnpj: onlyDigits(values.cnpj),
    category: values.category as EstablishmentCategory,
  }
}

export function toUpdateEstablishmentRequest(
  values: EstablishmentFormValues
): UpdateEstablishmentRequest {
  const { password, ...rest } = values
  return {
    ...rest,
    cnpj: onlyDigits(values.cnpj),
    category: values.category as EstablishmentCategory,
    ...(password.trim() ? { password } : {}),
  }
}

export function toLoginRequest(values: LoginFormValues): LoginRequest {
  return values
}
