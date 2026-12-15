import { describe, expect, it } from 'vitest'

import { apiError } from '@/test/fixtures'
import { RESERVATION_STATUSES } from '@/types/reservation'

import {
  describePickupError,
  describeReserveOfferError,
  isOfferExpired,
  isOfferNotActive,
  offerDiscountPercent,
  parseOnlyUnitsLeft,
  RESERVATION_STATUS_LABELS,
} from './describe'

describe('RESERVATION_STATUS_LABELS', () => {
  it('names every status the backend can return', () => {
    expect(Object.keys(RESERVATION_STATUS_LABELS)).toEqual([
      ...RESERVATION_STATUSES,
    ])
  })
})

describe('describePickupError', () => {
  it('translates a wrong pickup code', () => {
    expect(
      describePickupError(
        apiError(
          422,
          'BUSINESS_RULE_VIOLATION',
          [],
          'pickup code does not match'
        )
      )
    ).toBe(
      'Código de retirada incorreto. Confira com o cliente e tente novamente.'
    )
  })

  it('translates a reservation that is no longer waiting', () => {
    expect(
      describePickupError(
        apiError(
          422,
          'BUSINESS_RULE_VIOLATION',
          [],
          'reservation 900 is not waiting for pickup: current status is RESCUED'
        )
      )
    ).toBe('Esta reserva não está mais aguardando retirada.')
  })

  it('leaves any other error to the generic handling', () => {
    expect(describePickupError(apiError(500, 'INTERNAL_ERROR'))).toBeNull()
  })
})

describe('offerDiscountPercent', () => {
  it('computes the discount relative to the original price', () => {
    expect(
      offerDiscountPercent({ originalPrice: 20, discountedPrice: 15 })
    ).toBe(25)
  })

  it('returns 0 when there is no price reduction', () => {
    expect(
      offerDiscountPercent({ originalPrice: 10, discountedPrice: 10 })
    ).toBe(0)
    expect(offerDiscountPercent({ originalPrice: 0, discountedPrice: 5 })).toBe(
      0
    )
  })
})

describe('parseOnlyUnitsLeft', () => {
  it('extracts the remaining units from the backend 422 message', () => {
    expect(parseOnlyUnitsLeft('offer 700 has only 2 units left')).toBe(2)
    expect(parseOnlyUnitsLeft('offer 700 has expired')).toBeNull()
  })
})

describe('isOfferExpired & isOfferNotActive', () => {
  it('recognizes expired and closed offer 422 messages', () => {
    expect(isOfferExpired('offer 700 has expired at 2026-09-26T22:00')).toBe(
      true
    )
    expect(isOfferExpired('offer 700 has only 1 units left')).toBe(false)

    expect(
      isOfferNotActive(
        'offer 700 is not available: current status is WITHDRAWN'
      )
    ).toBe(true)
    expect(isOfferNotActive('offer 700 has expired')).toBe(false)
  })
})

describe('describeReserveOfferError', () => {
  it('describes 409 optimistic lock conflict (two simultaneous reservations)', () => {
    const result = describeReserveOfferError(
      apiError(409, 'OPTIMISTIC_LOCK_CONFLICT')
    )
    expect(result).toEqual({
      formError:
        'Outro consumidor reservou esta oferta ao mesmo tempo. A disponibilidade foi atualizada — confira a quantidade restante e tente novamente.',
      shouldRefetchOffers: true,
    })
  })

  it('describes 422 when requested quantity exceeds remaining units', () => {
    const result = describeReserveOfferError(
      apiError(
        422,
        'BUSINESS_RULE_VIOLATION',
        undefined,
        'offer 700 has only 2 units left'
      )
    )
    expect(result).toEqual({
      fieldError: 'Quantidade indisponível.',
      formError:
        'Quantidade indisponível para esta reserva: restam 2 unidades na oferta.',
      shouldRefetchOffers: true,
    })
  })

  it('describes 422 when the offer expired before confirmation', () => {
    const result = describeReserveOfferError(
      apiError(
        422,
        'BUSINESS_RULE_VIOLATION',
        undefined,
        'offer 700 has expired at 2026-09-26T22:00'
      )
    )
    expect(result).toEqual({
      formError:
        'Esta oferta expirou antes da confirmação da reserva. A lista de ofertas foi atualizada.',
      shouldRefetchOffers: true,
    })
  })

  it('describes 422 when the offer is already closed', () => {
    const result = describeReserveOfferError(
      apiError(
        422,
        'BUSINESS_RULE_VIOLATION',
        undefined,
        'offer 700 is not available: current status is WITHDRAWN'
      )
    )
    expect(result).toEqual({
      formError:
        'Esta oferta já foi encerrada e não aceita novas reservas. A lista de ofertas foi atualizada.',
      shouldRefetchOffers: true,
    })
  })

  it('returns null for validation errors so applyServerErrors can map sub-errors', () => {
    expect(
      describeReserveOfferError(apiError(422, 'VALIDATION_ERROR'))
    ).toBeNull()
  })
})
