import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as api from '@/lib/api/products'
import { apiError, product } from '@/test/fixtures'
import { router } from '@/test/navigation'
import { renderWithProviders } from '@/test/render'

import { FlowerItemForm } from './FlowerItemForm'
import { VaseLifeChip } from './VaseLifeChip'

vi.mock(
  'next/navigation',
  async () => (await import('@/test/navigation')).navigationMock
)
vi.mock('@/lib/api/products')

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(api.listProducts).mockResolvedValue([])
})

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/^nome/i), 'Rosas vermelhas')
  await user.type(screen.getByLabelText(/espécie/i), 'Rosa gallica')
  await user.click(screen.getByRole('combobox', { name: /tipo/i }))
  await user.click(screen.getByRole('option', { name: 'Flor de corte' }))
  await user.type(screen.getByRole('combobox', { name: /categoria/i }), 'Rosas')
  await user.type(screen.getByLabelText(/preço original/i), '4,00')
  fireEvent.change(screen.getByLabelText(/data de corte/i), {
    target: { value: '2026-12-14' },
  })
  await user.type(screen.getByLabelText(/vida em vaso/i), '7')
}

describe('FlowerItemForm', () => {
  it('registers the flower with its vase life and opens its page', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 15, 10, 0))
    vi.mocked(api.createProduct).mockResolvedValue({ ...product, id: 42 })
    const user = userEvent.setup()
    renderWithProviders(<FlowerItemForm />)

    await fillForm(user)
    expect(
      screen.getByText(/maços de 5 hastes e retirada no mesmo dia/i)
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^cadastrar$/i }))

    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith(
        '/dashboard/products/42?created=1'
      )
    )
    expect(api.createProduct).toHaveBeenCalledWith({
      name: 'Rosas vermelhas',
      category: 'Rosas',
      originalPrice: 4,
      species: 'Rosa gallica',
      flowerType: 'CUT_FLOWER',
      harvestDate: '2026-12-14',
      vaseLifeDays: 7,
    })
    vi.useRealTimers()
  })

  it('blocks a missing vase life before calling the API', async () => {
    const user = userEvent.setup()
    renderWithProviders(<FlowerItemForm />)

    await user.click(screen.getByRole('button', { name: /^cadastrar$/i }))

    expect(
      await screen.findByText('Informe quantos dias a flor dura no vaso.')
    ).toBeInTheDocument()
    expect(api.createProduct).not.toHaveBeenCalled()
  })

  it("maps the backend's validation error onto the harvest date", async () => {
    vi.mocked(api.createProduct).mockRejectedValue(
      apiError(400, 'VALIDATION_ERROR', [
        {
          field: 'harvestDate',
          message: 'must be a date in the past or in the present',
        },
      ])
    )
    const user = userEvent.setup()
    renderWithProviders(<FlowerItemForm />)

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: /^cadastrar$/i }))

    expect(
      await screen.findByText('must be a date in the past or in the present')
    ).toBeInTheDocument()
  })
})

describe('VaseLifeChip', () => {
  const today = new Date(2026, 11, 15)
  const flower = (harvestDate: string, vaseLifeDays: number) => ({
    ...product,
    harvestDate,
    vaseLifeDays,
    expirationDate: null,
  })

  it.each([
    ['2026-12-14', 10, '9 dias restantes'],
    ['2026-12-11', 5, '1 dia restante'],
    ['2026-12-10', 5, 'Último dia'],
    ['2026-12-01', 5, 'Vida em vaso encerrada'],
  ])('flower cut on %s lasting %i days shows "%s"', (harvest, days, text) => {
    renderWithProviders(
      <VaseLifeChip resource={flower(harvest, days)} today={today} />
    )
    expect(screen.getByText(text)).toBeInTheDocument()
  })
})
