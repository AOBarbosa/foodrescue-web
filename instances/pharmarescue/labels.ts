import type { Stripe } from './types'

export const STRIPE_LABELS: Record<Stripe, string> = {
  FREE: 'Sem tarja (venda livre)',
  RED: 'Tarja vermelha',
  BLACK: 'Tarja preta (controlado)',
}

export const STRIPE_HINTS: Record<Stripe, string> = {
  FREE: 'Reservado sem receita.',
  RED: 'O cliente informa o número da receita ao reservar.',
  BLACK: 'Medicamentos controlados não podem ser oferecidos.',
}
