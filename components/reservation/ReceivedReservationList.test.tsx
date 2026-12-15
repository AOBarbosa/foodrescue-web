import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as api from '@/lib/api/reservations'
import { apiError, reservation } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'

import { ReceivedReservationList } from './ReceivedReservationList'

vi.mock('@/lib/api/reservations')

// The establishment's listing never carries the consumer's pickup code.
const received = { ...reservation, pickupCode: null }
const rescued = {
  ...received,
  id: 901,
  status: 'RESCUED' as const,
  rescuedAt: '2026-09-26T16:00:00',
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('ReceivedReservationList', () => {
  it('lists only the reservations waiting for pickup by default', async () => {
    vi.mocked(api.listReceivedReservations).mockResolvedValue([
      received,
      rescued,
    ])
    const user = userEvent.setup()
    renderWithProviders(<ReceivedReservationList />)

    expect(await screen.findByText('#900')).toBeInTheDocument()
    expect(screen.queryByText('#901')).not.toBeInTheDocument()

    await user.click(screen.getByLabelText(/só as que aguardam retirada/i))
    expect(screen.getByText('#901')).toBeInTheDocument()
  })

  it('confirms the pickup with the code the consumer shows', async () => {
    vi.mocked(api.listReceivedReservations).mockResolvedValue([received])
    vi.mocked(api.confirmPickup).mockResolvedValue({
      ...received,
      status: 'RESCUED',
      rescuedAt: '2026-09-26T16:00:00',
    })
    const user = userEvent.setup()
    renderWithProviders(<ReceivedReservationList />)

    await user.click(
      await screen.findByRole('button', { name: /confirmar retirada/i })
    )
    const dialog = screen.getByRole('dialog')
    await user.type(
      within(dialog).getByLabelText(/código de retirada/i),
      'k7q2xm'
    )
    await user.click(
      within(dialog).getByRole('button', { name: /^confirmar$/i })
    )

    expect(
      await screen.findByText(/retirada do pedido #900 confirmada/i)
    ).toBeInTheDocument()
    expect(api.confirmPickup).toHaveBeenCalledWith(received.id, {
      pickupCode: 'K7Q2XM',
    })
  })

  it('shows a wrong code on the code field and keeps the dialog open', async () => {
    vi.mocked(api.listReceivedReservations).mockResolvedValue([received])
    vi.mocked(api.confirmPickup).mockRejectedValue(
      apiError(422, 'BUSINESS_RULE_VIOLATION', [], 'pickup code does not match')
    )
    const user = userEvent.setup()
    renderWithProviders(<ReceivedReservationList />)

    await user.click(
      await screen.findByRole('button', { name: /confirmar retirada/i })
    )
    const dialog = screen.getByRole('dialog')
    await user.type(
      within(dialog).getByLabelText(/código de retirada/i),
      'AAAAAA'
    )
    await user.click(
      within(dialog).getByRole('button', { name: /^confirmar$/i })
    )

    expect(
      await within(dialog).findByText(/código de retirada incorreto/i)
    ).toBeInTheDocument()
  })

  it('requires the code before calling the API', async () => {
    vi.mocked(api.listReceivedReservations).mockResolvedValue([received])
    const user = userEvent.setup()
    renderWithProviders(<ReceivedReservationList />)

    await user.click(
      await screen.findByRole('button', { name: /confirmar retirada/i })
    )
    const dialog = screen.getByRole('dialog')
    await user.click(
      within(dialog).getByRole('button', { name: /^confirmar$/i })
    )

    expect(
      await within(dialog).findByText('Informe o código que o cliente mostrou.')
    ).toBeInTheDocument()
    expect(api.confirmPickup).not.toHaveBeenCalled()
  })
})
