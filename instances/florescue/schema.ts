import { z } from 'zod'

import { toIsoDate } from '@/lib/format'
import {
  requiredText,
  RESOURCE_BASE_FORM_FIELDS,
  resourceBaseShape,
  toResourceBaseRequest,
} from '@/schemas/product'

import {
  type CreateFlowerItemRequest,
  FLOWER_TYPES,
  type FlowerType,
} from './types'

/*
 * Client-side mirror of RegisterFlowerItemDTO: the resource's shared fields,
 * species and flowerType required, harvestDate required and not in the
 * future (@PastOrPresent), vaseLifeDays a positive whole number (@Positive).
 */
export const createFlowerItemSchema = z.object({
  ...resourceBaseShape,
  species: requiredText('Informe a espécie.'),
  flowerType: z
    .string()
    .refine((value) => (FLOWER_TYPES as readonly string[]).includes(value), {
      message: 'Informe o tipo.',
    }),
  harvestDate: z
    .string()
    .min(1, { error: 'Informe a data de corte.', abort: true })
    .pipe(z.iso.date({ error: 'Data inválida.' }))
    .refine((value) => value <= toIsoDate(new Date()), {
      message: 'A data de corte não pode estar no futuro.',
    }),
  vaseLifeDays: z
    .string()
    .trim()
    .min(1, { error: 'Informe quantos dias a flor dura no vaso.', abort: true })
    .refine((value) => /^\d+$/.test(value) && Number(value) > 0, {
      message: 'Informe um número inteiro de dias, maior que zero.',
    }),
})

export type FlowerItemFormValues = z.infer<typeof createFlowerItemSchema>

export const FLOWER_ITEM_FORM_FIELDS = [
  ...RESOURCE_BASE_FORM_FIELDS,
  'species',
  'flowerType',
  'harvestDate',
  'vaseLifeDays',
] as const satisfies readonly (keyof FlowerItemFormValues)[]

export function toCreateFlowerItemRequest(
  values: FlowerItemFormValues
): CreateFlowerItemRequest {
  return {
    ...toResourceBaseRequest(values),
    species: values.species,
    flowerType: values.flowerType as FlowerType,
    harvestDate: values.harvestDate,
    vaseLifeDays: Number(values.vaseLifeDays),
  }
}
