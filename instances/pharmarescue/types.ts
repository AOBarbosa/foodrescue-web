import type { ProductDTO } from '@/types/product'

/** PharmaRescue's resource: mirrors `MedicineItemDTO` and `RegisterMedicineItemDTO` (`/medicines`). */
export const STRIPES = ['FREE', 'RED', 'BLACK'] as const

export type Stripe = (typeof STRIPES)[number]

export type MedicineItemDTO = ProductDTO & {
  activeIngredient: string
  batchNumber: string
  /** `yyyy-MM`: the expiry month printed on the box ("VAL 03/2027"). */
  batchExpiry: string
  stripe: Stripe
}

export type CreateMedicineItemRequest = {
  name: string
  category: string
  originalPrice: number
  photoUrl?: string
  activeIngredient: string
  batchNumber: string
  /** `yyyy-MM`, after the current month (@Future). */
  batchExpiry: string
  stripe: Stripe
}

/** The offerer categories PharmaRescue's API accepts. */
export const PHARMACY_OFFERER_CATEGORIES = [
  'PHARMACY',
  'DRUGSTORE',
  'DISTRIBUTOR',
] as const

/** Reservation attribute the API's PrescriptionRequiredRule reads. */
export const PRESCRIPTION_ATTRIBUTE = 'prescriptionNumber'
