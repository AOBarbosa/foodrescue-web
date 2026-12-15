export const ESTABLISHMENT_CATEGORIES = [
  'BAKERY',
  'RESTAURANT',
  'MARKET',
  'SNACK_BAR',
] as const

export type EstablishmentCategory = (typeof ESTABLISHMENT_CATEGORIES)[number]

/**
 * Mirrors `OffererDTO`. `password` is always `null` on the way out: the
 * backend never returns it. Times are `HH:mm` or `HH:mm:ss` (Java `LocalTime`).
 */
export type EstablishmentDTO = {
  id: number
  name: string
  cnpj: string
  address: string
  category: EstablishmentCategory
  /** Opening time; must be before `closingTime`. */
  openingTime: string
  closingTime: string
  email: string
  password: null
}

export type RegisterEstablishmentRequest = {
  name: string
  cnpj: string
  address: string
  category: EstablishmentCategory
  openingTime: string
  closingTime: string
  email: string
  password: string
}

/** Blank or omitted `password` keeps the current one. */
export type UpdateEstablishmentRequest = Omit<
  RegisterEstablishmentRequest,
  'password'
> & {
  password?: string
}

export type LoginRequest = {
  email: string
  password: string
}

/** Mirrors `OffererAuthResponse`. */
export type EstablishmentAuthResponse = {
  offerer: EstablishmentDTO
  token: string
}
