import { z } from 'zod'

import { onlyDigits } from '@/lib/validation/cnpj'
import { isValidCpf } from '@/lib/validation/cpf'
import type { RegisterConsumerRequest } from '@/types/consumer'

/*
 * Client-side mirror of the backend rules on BeneficiaryDTO (bean validation:
 * @NotBlank name, document, @Email email and password) and the CPF check in
 * BeneficiaryBusinessValidator. E-mail and CPF uniqueness come back as
 * `EMAIL_ALREADY_EXISTS` / `CPF_ALREADY_EXISTS` sub-errors mapped onto the fields.
 */

const requiredText = (message: string) =>
  z.string().trim().min(1, { error: message, abort: true })

const email = requiredText('Informe o e-mail.').pipe(
  z.email('E-mail inválido.')
)

export const registerConsumerSchema = z.object({
  name: requiredText('Informe seu nome.'),
  document: requiredText('Informe seu CPF.').refine(isValidCpf, {
    message: 'CPF inválido.',
  }),
  email,
  password: z.string().min(1, 'Informe a senha.'),
})

export type RegisterConsumerFormValues = z.infer<typeof registerConsumerSchema>

export const CONSUMER_FORM_FIELDS = [
  'name',
  'document',
  'email',
  'password',
] as const satisfies readonly (keyof RegisterConsumerFormValues)[]

export function toRegisterConsumerRequest(
  values: RegisterConsumerFormValues
): RegisterConsumerRequest {
  return { ...values, document: onlyDigits(values.document) }
}
