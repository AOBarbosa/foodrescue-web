import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as api from '@/lib/api/products'
import { product } from '@/test/fixtures'
import { router } from '@/test/navigation'
import { renderWithProviders } from '@/test/render'

import { DeadlineChip } from './DeadlineChip'
import { MedicineItemForm } from './MedicineItemForm'

vi.mock(
  'next/navigation',
  async () => (await import('@/test/navigation')).navigationMock
)
vi.mock('@/lib/api/products')

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(api.listProducts).mockResolvedValue([])
})

async function fillForm(
  user: ReturnType<typeof userEvent.setup>,
  stripe: string
) {
  await user.type(screen.getByLabelText(/^nome/i), 'Amoxicilina 500 mg')
  await user.type(screen.getByLabelText(/princípio ativo/i), 'amoxicilina')
  await user.click(screen.getByRole('combobox', { name: /tarja/i }))
  await user.click(screen.getByRole('option', { name: stripe }))
  await user.type(screen.getByLabelText(/^lote/i), 'L-77')
  fireEvent.change(screen.getByLabelText(/validade do lote/i), {
    target: { value: '2027-06' },
  })
  await user.type(
    screen.getByRole('combobox', { name: /categoria/i }),
    'Antibióticos'
  )
  await user.type(screen.getByLabelText(/preço original/i), '30,00')
}

describe('MedicineItemForm', () => {
  it('registers a prescription medicine and opens its page', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 15, 10, 0))
    vi.mocked(api.createProduct).mockResolvedValue({ ...product, id: 42 })
    const user = userEvent.setup()
    renderWithProviders(<MedicineItemForm />)

    await fillForm(user, 'Tarja vermelha')
    expect(
      screen.getByText(/informa o número da receita ao reservar/i)
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^cadastrar$/i }))

    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith(
        '/dashboard/products/42?created=1'
      )
    )
    expect(api.createProduct).toHaveBeenCalledWith({
      name: 'Amoxicilina 500 mg',
      category: 'Antibióticos',
      originalPrice: 30,
      activeIngredient: 'amoxicilina',
      batchNumber: 'L-77',
      batchExpiry: '2027-06',
      stripe: 'RED',
    })
    vi.useRealTimers()
  })

  it('blocks a controlled medicine before calling the API', async () => {
    const user = userEvent.setup()
    renderWithProviders(<MedicineItemForm />)

    await fillForm(user, 'Tarja preta (controlado)')
    await user.click(screen.getByRole('button', { name: /^cadastrar$/i }))

    expect(
      await screen.findByText(
        'Medicamentos controlados (tarja preta) não podem ser oferecidos.'
      )
    ).toBeInTheDocument()
    expect(api.createProduct).not.toHaveBeenCalled()
  })
})

describe('DeadlineChip', () => {
  const today = new Date(2026, 11, 15)
  const medicine = (batchExpiry: string, stockQuantity = 10) => ({
    ...product,
    stockQuantity,
    expirationDate: null,
    batchExpiry,
  })

  it.each([
    ['2027-12', 10, '351 dias até o prazo'],
    ['2027-04', 10, '106 dias até o prazo · 4,67% off'],
    ['2027-04', 30, '106 dias até o prazo · 14,67% off'],
    ['2026-12', 10, 'Prazo de venda encerrado'],
  ])('batch %s with %i units shows "%s"', (expiry, stock, text) => {
    renderWithProviders(
      <DeadlineChip resource={medicine(expiry, stock)} today={today} />
    )
    expect(screen.getByText(text)).toBeInTheDocument()
  })
})
