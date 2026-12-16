import { z } from 'zod'

import {
  requiredText,
  RESOURCE_BASE_FORM_FIELDS,
  resourceBaseShape,
  toResourceBaseRequest,
} from '@/schemas/product'

import { type CreateMedicineItemRequest, type Stripe, STRIPES } from './types'

/** `yyyy-MM` of the current month. */
export function currentYearMonth(today: Date = new Date()): string {
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
}

/*
 * Client-side mirror of RegisterMedicineItemDTO and MedicineItem: the
 * resource's shared fields, active ingredient and batch required, the batch
 * expiry a month after the current one (@Future YearMonth), and the stripe
 * required but never black (@AssertFalse isControlled).
 */
export const createMedicineItemSchema = z.object({
  ...resourceBaseShape,
  activeIngredient: requiredText('Informe o princípio ativo.'),
  batchNumber: requiredText('Informe o lote.'),
  batchExpiry: z
    .string()
    .min(1, { error: 'Informe a validade do lote.', abort: true })
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, {
      error: 'Informe mês e ano, como 03/2027.',
      abort: true,
    })
    .refine((value) => value > currentYearMonth(), {
      message: 'O lote precisa vencer depois deste mês.',
    }),
  stripe: z
    .string()
    .refine((value) => (STRIPES as readonly string[]).includes(value), {
      message: 'Informe a tarja.',
      abort: true,
    })
    .refine((value) => value !== 'BLACK', {
      message:
        'Medicamentos controlados (tarja preta) não podem ser oferecidos.',
    }),
})

export type MedicineItemFormValues = z.infer<typeof createMedicineItemSchema>

export const MEDICINE_ITEM_FORM_FIELDS = [
  ...RESOURCE_BASE_FORM_FIELDS,
  'activeIngredient',
  'batchNumber',
  'batchExpiry',
  'stripe',
] as const satisfies readonly (keyof MedicineItemFormValues)[]

export function toCreateMedicineItemRequest(
  values: MedicineItemFormValues
): CreateMedicineItemRequest {
  return {
    ...toResourceBaseRequest(values),
    activeIngredient: values.activeIngredient.trim(),
    batchNumber: values.batchNumber.trim(),
    batchExpiry: values.batchExpiry,
    stripe: values.stripe as Stripe,
  }
}
