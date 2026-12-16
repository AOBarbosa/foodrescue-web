import { z } from 'zod'

import type {
  ConfirmPickupRequest,
  ReserveOfferRequest,
} from '@/types/reservation'

/*
 * Client-side mirror of ReserveOfferRequest (@NotNull, @Positive) and the
 * available-quantity check in OfferService.decreaseQuantity (422 when the
 * requested quantity exceeds what is left in the offer).
 */

export function reserveOfferSchema(availableQuantity: number) {
  return z.object({
    quantity: z
      .string()
      .trim()
      .superRefine((value, ctx) => {
        if (value === '') {
          ctx.addIssue({
            code: 'custom',
            message: 'Informe a quantidade desejada.',
            fatal: true,
          })
          return z.NEVER
        }
        if (!/^-?\d+$/.test(value)) {
          ctx.addIssue({
            code: 'custom',
            message: 'Informe um número inteiro.',
            fatal: true,
          })
          return z.NEVER
        }
        const quantity = Number(value)
        if (quantity <= 0) {
          ctx.addIssue({
            code: 'custom',
            message: 'A quantidade deve ser maior que zero.',
          })
        } else if (quantity > availableQuantity) {
          ctx.addIssue({
            code: 'custom',
            message: `Quantidade indisponível: há ${availableQuantity} ${availableQuantity === 1 ? 'unidade disponível' : 'unidades disponíveis'} na oferta.`,
          })
        }
      }),
    /** Instance fields (`InstanceMeta.reservation`); blank ones are not sent. */
    attributes: z.record(z.string(), z.string()).optional(),
  })
}

export type ReserveOfferFormValues = z.infer<
  ReturnType<typeof reserveOfferSchema>
>

export const RESERVE_OFFER_FORM_FIELDS = [
  'quantity',
] as const satisfies readonly (keyof ReserveOfferFormValues)[]

export function toReserveOfferRequest(
  offerId: number,
  values: ReserveOfferFormValues
): ReserveOfferRequest {
  const attributes = Object.fromEntries(
    Object.entries(values.attributes ?? {})
      .map(([name, value]) => [name, value.trim()] as const)
      .filter(([, value]) => value !== '')
  )
  return {
    offerId,
    quantity: Number(values.quantity),
    ...(Object.keys(attributes).length > 0 ? { attributes } : {}),
  }
}

/*
 * Client-side mirror of ConfirmPickupRequest (@NotBlank pickupCode). Whether
 * the code matches is only known by the backend (422 "pickup code does not
 * match").
 */
export const confirmPickupSchema = z.object({
  pickupCode: z
    .string()
    .trim()
    .min(1, { error: 'Informe o código que o cliente mostrou.' }),
})

export type ConfirmPickupFormValues = z.infer<typeof confirmPickupSchema>

export const CONFIRM_PICKUP_FORM_FIELDS = [
  'pickupCode',
] as const satisfies readonly (keyof ConfirmPickupFormValues)[]

/** Codes are shown in upper case; typing them in lower case still matches. */
export function toConfirmPickupRequest(
  values: ConfirmPickupFormValues
): ConfirmPickupRequest {
  return { pickupCode: values.pickupCode.trim().toUpperCase() }
}
