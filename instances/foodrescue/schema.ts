import { z } from 'zod'

import {
  RESOURCE_BASE_FORM_FIELDS,
  resourceBaseShape,
  toResourceBaseRequest,
} from '@/schemas/product'

import {
  ALLERGENS,
  type CreateFoodItemRequest,
  STORAGE_TEMPERATURES,
  type StorageTemperature,
} from './types'

/*
 * Client-side mirror of RegisterFoodItemDTO: the resource's shared fields,
 * storageTemperature required, allergens and surpriseBag optional.
 */
export const createFoodItemSchema = z.object({
  ...resourceBaseShape,
  storageTemperature: z
    .string()
    .refine(
      (value) => (STORAGE_TEMPERATURES as readonly string[]).includes(value),
      { message: 'Informe como o produto é armazenado.' }
    ),
  allergens: z.array(z.enum(ALLERGENS)),
  surpriseBag: z.boolean(),
})

export type FoodItemFormValues = z.infer<typeof createFoodItemSchema>

export const FOOD_ITEM_FORM_FIELDS = [
  ...RESOURCE_BASE_FORM_FIELDS,
  'storageTemperature',
  'allergens',
  'surpriseBag',
] as const satisfies readonly (keyof FoodItemFormValues)[]

export function toCreateFoodItemRequest(
  values: FoodItemFormValues
): CreateFoodItemRequest {
  return {
    ...toResourceBaseRequest(values),
    storageTemperature: values.storageTemperature as StorageTemperature,
    allergens: values.allergens,
    surpriseBag: values.surpriseBag,
  }
}
