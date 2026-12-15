import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as api from '@/lib/api/reservations'
import { apiError, reservation } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'

import { ReservationList } from './ReservationList'

vi.mock('@/lib/api/reservations')

beforeEach(() => {
  vi.resetAllMocks()
})

describe('ReservationList', () => {
  it('renders the empty state when the consumer has no reservations yet', async () => {
    vi.mocked(api.listReservations).mockResolvedValue([])
    renderWithProviders(<ReservationList />)

    expect(
      await screen.findByText('Você ainda não fez nenhuma reserva')
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /ver ofertas disponíveis/i })
    ).toHaveAttribute('href', '/offers')
  })

  it('lists the reservations of the authenticated consumer', async () => {
    vi.mocked(api.listReservations).mockResolvedValue([reservation])
    renderWithProviders(<ReservationList />)

    expect(await screen.findByText('#900')).toBeInTheDocument()
    expect(screen.getByText(reservation.resourceName)).toBeInTheDocument()
    expect(screen.getByText('Aguardando retirada')).toBeInTheDocument()
    expect(screen.getByText(/r\$\s*10,40/i)).toBeInTheDocument()
    expect(screen.getByLabelText('Código de retirada')).toHaveTextContent(
      'K7Q2XM'
    )
  })

  it('cancels a reservation that is waiting for pickup', async () => {
    vi.mocked(api.listReservations).mockResolvedValue([reservation])
    vi.mocked(api.cancelReservation).mockResolvedValue({
      ...reservation,
      status: 'CANCELLED',
      pickupCode: null,
    })
    const user = userEvent.setup()
    renderWithProviders(<ReservationList />)

    await user.click(await screen.findByRole('button', { name: /cancelar/i }))

    expect(api.cancelReservation).toHaveBeenCalledWith(reservation.id)
  })

  it('does not offer to cancel a reservation that was already picked up', async () => {
    vi.mocked(api.listReservations).mockResolvedValue([
      {
        ...reservation,
        status: 'RESCUED',
        pickupCode: null,
        rescuedAt: '2026-09-26T16:00:00',
      },
    ])
    renderWithProviders(<ReservationList />)

    expect(await screen.findByText('Retirado')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /cancelar/i })
    ).not.toBeInTheDocument()
  })

  it('shows an error alert when the request fails', async () => {
    vi.mocked(api.listReservations).mockRejectedValue(
      apiError(500, 'INTERNAL_ERROR')
    )
    renderWithProviders(<ReservationList />)

    expect(await screen.findByRole('alert')).toBeInTheDocument()
  })
})
