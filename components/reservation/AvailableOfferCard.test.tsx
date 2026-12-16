import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { pharmarescueMeta } from '@/instances/pharmarescue/meta'
import * as api from '@/lib/api/reservations'
import { apiError, availableOffer, reservation } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'

import { AvailableOfferCard } from './AvailableOfferCard'

vi.mock('@/lib/api/reservations')

const prescription = pharmarescueMeta.reservation!.attributes

beforeEach(() => {
  vi.resetAllMocks()
})

describe('AvailableOfferCard with instance reservation fields', () => {
  it('shows no extra field when the instance has none', () => {
    renderWithProviders(
      <AvailableOfferCard offer={availableOffer} attributeFields={[]} />
    )
    expect(screen.queryByLabelText(/receita/i)).not.toBeInTheDocument()
  })

  it('sends the prescription number in the attributes', async () => {
    vi.mocked(api.reserveOffer).mockResolvedValue(reservation)
    const user = userEvent.setup()
    renderWithProviders(
      <AvailableOfferCard
        offer={availableOffer}
        attributeFields={prescription}
      />
    )

    await user.type(screen.getByLabelText(/número da receita/i), ' RX-42 ')
    await user.click(screen.getByRole('button', { name: /reservar/i }))

    await waitFor(() =>
      expect(api.reserveOffer).toHaveBeenCalledWith({
        offerId: availableOffer.id,
        quantity: 1,
        attributes: { prescriptionNumber: 'RX-42' },
      })
    )
  })

  it('omits a blank field and shows the rule error on it', async () => {
    vi.mocked(api.reserveOffer).mockRejectedValue(
      apiError(422, 'VALIDATION_ERROR', [
        {
          field: 'attributes.prescriptionNumber',
          code: 'PRESCRIPTION_REQUIRED',
          message: 'a prescription is required',
        },
      ])
    )
    const user = userEvent.setup()
    renderWithProviders(
      <AvailableOfferCard
        offer={availableOffer}
        attributeFields={prescription}
      />
    )

    await user.click(screen.getByRole('button', { name: /reservar/i }))

    expect(
      await screen.findByText(
        'Este medicamento é de tarja vermelha: informe o número da receita.'
      )
    ).toBeInTheDocument()
    expect(api.reserveOffer).toHaveBeenCalledWith({
      offerId: availableOffer.id,
      quantity: 1,
    })
  })

  it('explains the one-per-active-ingredient rule in the form', async () => {
    vi.mocked(api.reserveOffer).mockRejectedValue(
      apiError(422, 'VALIDATION_ERROR', [
        {
          field: 'offerId',
          code: 'ACTIVE_INGREDIENT_ALREADY_RESERVED',
          message: 'already reserved',
        },
      ])
    )
    const user = userEvent.setup()
    renderWithProviders(
      <AvailableOfferCard
        offer={availableOffer}
        attributeFields={prescription}
      />
    )

    await user.click(screen.getByRole('button', { name: /reservar/i }))

    expect(
      await screen.findByText(
        /já tem uma reserva aberta com este princípio ativo/i
      )
    ).toBeInTheDocument()
  })
})
