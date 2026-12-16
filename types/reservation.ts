/**
 * Mirrors `ReservationDTO`, `ReserveOfferRequest`, `ConfirmPickupRequest` and
 * `ReservationStatus` in the PerishRescue framework (routes under
 * `/reservations`).
 *
 * Lifecycle: RESERVED (waiting for the in-person pickup) → RESCUED (picked
 * up), CANCELLED (by the consumer) or EXPIRED (not picked up in time).
 */
export const RESERVATION_STATUSES = [
  'RESERVED',
  'RESCUED',
  'EXPIRED',
  'CANCELLED',
] as const

export type ReservationStatus = (typeof RESERVATION_STATUSES)[number]

export type ReserveOfferRequest = {
  offerId: number
  quantity: number
  /** Extra data for the instance's rescue rules, e.g. `prescriptionNumber`. */
  attributes?: Record<string, string>
}

export type ConfirmPickupRequest = {
  pickupCode: string
}

export type ReservationDTO = {
  id: number
  offerId: number
  resourceId: number
  resourceName: string
  beneficiaryId: number
  quantity: number
  /** Frozen when the reservation was made. */
  unitPrice: number
  /** `unitPrice * quantity`, calculated by the backend. */
  totalPrice: number
  status: ReservationStatus
  /**
   * Shown to the consumer while the reservation waits for pickup; the
   * establishment types it in to confirm. `null` in the establishment's
   * listing and once the reservation is no longer waiting.
   */
  pickupCode: string | null
  /** ISO local datetime: after this the reservation expires. */
  pickupDeadline: string | null
  /** ISO local datetime of the confirmed pickup. */
  rescuedAt: string | null
  /** ISO local datetime */
  createdAt: string | null
}
