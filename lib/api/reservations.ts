import type { ApiResponse } from '@/types/api'
import type { OfferDTO } from '@/types/offer'
import type {
  ConfirmPickupRequest,
  ReservationDTO,
  ReserveOfferRequest,
} from '@/types/reservation'

import { apiClient, unwrap } from './client'

/*
 * ReservationController. The consumer (BENEFICIARY role) browses the open
 * offers, reserves, lists and cancels its reservations; the establishment
 * (OFFERER role) lists the reservations it received and confirms the pickup.
 */

/**
 * Open offers with units left, highlighted ones first, then the earliest
 * deadline (OfferRankingPolicy).
 */
export async function listAvailableOffers(): Promise<OfferDTO[]> {
  return unwrap(
    await apiClient.get<ApiResponse<OfferDTO[]>>('/offers/available')
  )
}

/**
 * Reserves units of an open offer; they leave the stock right away and wait
 * for the in-person pickup.
 *
 * - `422 VALIDATION_ERROR` with sub-errors when one of the instance's rescue
 *   rules refuses it (daily quota, business hours, ...).
 * - `422 BUSINESS_RULE_VIOLATION` when the quantity exceeds what is left, the
 *   offer has expired or it is no longer available.
 * - `409 OPTIMISTIC_LOCK_CONFLICT` when two reservations compete for the
 *   same offer.
 */
export async function reserveOffer(
  request: ReserveOfferRequest
): Promise<ReservationDTO> {
  return unwrap(
    await apiClient.post<ApiResponse<ReservationDTO>>('/reservations', request)
  )
}

/** Reservations of the authenticated consumer, newest first. */
export async function listReservations(): Promise<ReservationDTO[]> {
  return unwrap(
    await apiClient.get<ApiResponse<ReservationDTO[]>>('/reservations')
  )
}

export async function getReservation(id: number): Promise<ReservationDTO> {
  return unwrap(
    await apiClient.get<ApiResponse<ReservationDTO>>(`/reservations/${id}`)
  )
}

/** The consumer gives up a reservation; its units go back to the offer. */
export async function cancelReservation(id: number): Promise<ReservationDTO> {
  return unwrap(
    await apiClient.post<ApiResponse<ReservationDTO>>(
      `/reservations/${id}/cancel`
    )
  )
}

/** Reservations made on the authenticated establishment's offers. */
export async function listReceivedReservations(): Promise<ReservationDTO[]> {
  return unwrap(
    await apiClient.get<ApiResponse<ReservationDTO[]>>('/reservations/received')
  )
}

/**
 * The establishment confirms the pickup with the code the consumer shows; the
 * backend records it as a sale at the reserved price.
 *
 * - `422 BUSINESS_RULE_VIOLATION` when the code does not match or the
 *   reservation is no longer waiting for pickup.
 */
export async function confirmPickup(
  id: number,
  request: ConfirmPickupRequest
): Promise<ReservationDTO> {
  return unwrap(
    await apiClient.post<ApiResponse<ReservationDTO>>(
      `/reservations/${id}/pickup`,
      request
    )
  )
}
