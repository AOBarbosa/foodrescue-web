import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { indicatorKeys } from '@/hooks/useIndicators'
import { offerKeys } from '@/hooks/useOffers'
import { productKeys } from '@/hooks/useProducts'
import { saleKeys } from '@/hooks/useSales'
import {
  cancelReservation,
  confirmPickup,
  getReservation,
  listAvailableOffers,
  listReceivedReservations,
  listReservations,
  reserveOffer,
} from '@/lib/api/reservations'
import { describeReserveOfferError } from '@/lib/reservation/describe'
import type {
  ConfirmPickupRequest,
  ReserveOfferRequest,
} from '@/types/reservation'

export const reservationKeys = {
  all: ['reservations'] as const,
  availableOffers: () => [...reservationKeys.all, 'available-offers'] as const,
  list: () => [...reservationKeys.all, 'list'] as const,
  received: () => [...reservationKeys.all, 'received'] as const,
  detail: (id: number) => [...reservationKeys.all, 'detail', id] as const,
}

export function useAvailableOffers() {
  return useQuery({
    queryKey: reservationKeys.availableOffers(),
    queryFn: listAvailableOffers,
  })
}

export function useReservations() {
  return useQuery({
    queryKey: reservationKeys.list(),
    queryFn: listReservations,
  })
}

export function useReservation(id: number | undefined) {
  return useQuery({
    queryKey: reservationKeys.detail(id ?? -1),
    queryFn: () => getReservation(id!),
    enabled: id !== undefined,
  })
}

/** Reservations made on the logged-in establishment's offers. */
export function useReceivedReservations() {
  return useQuery({
    queryKey: reservationKeys.received(),
    queryFn: listReceivedReservations,
  })
}

/**
 * Reserving an offer decrements its `availableQuantity` (and makes it sold
 * out when the last unit is taken), so the available offers and the
 * consumer's reservation list are refetched. Stale-state failures (409
 * concurrency conflict or 422 expired/unavailable/insufficient units) also
 * refetch the available offers so the UI reflects the latest quantities.
 */
export function useReserveOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: ReserveOfferRequest) => reserveOffer(request),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: reservationKeys.all })
    },
    onError: (error) => {
      if (describeReserveOfferError(error)?.shouldRefetchOffers) {
        void queryClient.invalidateQueries({
          queryKey: reservationKeys.availableOffers(),
        })
      }
    },
  })
}

/** Cancelling gives the units back to the offer (a sold-out offer reopens). */
export function useCancelReservation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => cancelReservation(id),
    onSuccess: (reservation) => {
      queryClient.setQueryData(
        reservationKeys.detail(reservation.id),
        reservation
      )
      void queryClient.invalidateQueries({ queryKey: reservationKeys.all })
    },
  })
}

/**
 * A confirmed pickup is recorded as a sale at the reserved price, so the
 * establishment's stock, offers, sales and indicators are refetched too.
 */
export function useConfirmPickup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: number
      request: ConfirmPickupRequest
    }) => confirmPickup(id, request),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: reservationKeys.all })
      void queryClient.invalidateQueries({ queryKey: productKeys.all })
      void queryClient.invalidateQueries({ queryKey: offerKeys.all })
      void queryClient.invalidateQueries({ queryKey: saleKeys.all })
      void queryClient.invalidateQueries({ queryKey: indicatorKeys.all })
    },
  })
}
