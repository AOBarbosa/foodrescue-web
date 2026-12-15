import { act, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as api from '@/lib/api/reservations'
import { apiError, availableOffer, reservation } from '@/test/fixtures'
import { renderHookWithProviders } from '@/test/render'

import {
  reservationKeys,
  useAvailableOffers,
  useReservation,
  useReservations,
  useReserveOffer,
} from './useReservations'

vi.mock('@/lib/api/reservations')

beforeEach(() => {
  vi.resetAllMocks()
})

describe('useAvailableOffers', () => {
  it('lists the active offers available to order', async () => {
    vi.mocked(api.listAvailableOffers).mockResolvedValue([availableOffer])

    const { result } = renderHookWithProviders(() => useAvailableOffers())

    await waitFor(() => expect(result.current.data).toEqual([availableOffer]))
    expect(api.listAvailableOffers).toHaveBeenCalledOnce()
  })
})

describe('useReservations & useReservation', () => {
  it('lists the reservations of the authenticated consumer', async () => {
    vi.mocked(api.listReservations).mockResolvedValue([reservation])

    const { result } = renderHookWithProviders(() => useReservations())

    await waitFor(() => expect(result.current.data).toEqual([reservation]))
    expect(api.listReservations).toHaveBeenCalledOnce()
  })

  it('fetches a specific reservation when id is provided', async () => {
    vi.mocked(api.getReservation).mockResolvedValue(reservation)

    const { result } = renderHookWithProviders(() =>
      useReservation(reservation.id)
    )

    await waitFor(() => expect(result.current.data).toEqual(reservation))
    expect(api.getReservation).toHaveBeenCalledWith(reservation.id)
  })
})

describe('useReserveOffer', () => {
  it('invalidates available offers and the consumer order list on success', async () => {
    vi.mocked(api.reserveOffer).mockResolvedValue(reservation)

    const { result, queryClient } = renderHookWithProviders(() =>
      useReserveOffer()
    )
    queryClient.setQueryData(reservationKeys.availableOffers(), [
      availableOffer,
    ])
    queryClient.setQueryData(reservationKeys.list(), [])

    await act(() =>
      result.current.mutateAsync({
        offerId: availableOffer.id,
        quantity: 2,
      })
    )

    expect(
      queryClient.getQueryState(reservationKeys.availableOffers())
        ?.isInvalidated
    ).toBe(true)
    expect(
      queryClient.getQueryState(reservationKeys.list())?.isInvalidated
    ).toBe(true)
  })

  it('invalidates available offers when a 409 optimistic lock conflict occurs', async () => {
    vi.mocked(api.reserveOffer).mockRejectedValue(
      apiError(409, 'OPTIMISTIC_LOCK_CONFLICT')
    )

    const { result, queryClient } = renderHookWithProviders(() =>
      useReserveOffer()
    )
    queryClient.setQueryData(reservationKeys.availableOffers(), [
      availableOffer,
    ])

    await act(async () => {
      await expect(
        result.current.mutateAsync({
          offerId: availableOffer.id,
          quantity: 2,
        })
      ).rejects.toMatchObject({ status: 409, code: 'OPTIMISTIC_LOCK_CONFLICT' })
    })

    expect(
      queryClient.getQueryState(reservationKeys.availableOffers())
        ?.isInvalidated
    ).toBe(true)
  })
})
