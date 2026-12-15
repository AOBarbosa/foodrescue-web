/**
 * The framework's resource (`ResourceDTO` / `PerishableResource`): the fields
 * every instance's resource has. The instance's routes (e.g. `/food-items`,
 * `/flowers`) return these plus their own fields; see `instances/<id>/types.ts`.
 */
export type ProductDTO = {
  id: number
  name: string
  /** Free text, not an enum. */
  category: string
  originalPrice: number
  /** Defaults to `originalPrice`; set by the backend only. */
  currentPrice: number
  photoUrl: string | null
  stockQuantity: number
  /** `yyyy-MM-dd` */
  expirationDate: string | null
  offererId: number
  /** ISO local datetime */
  modificationDate: string | null
}

/**
 * The shared part of a registration request. Each instance's form adds its
 * own fields (its `Register...DTO` in the API).
 */
export type CreateProductRequest = {
  name: string
  category: string
  originalPrice: number
  photoUrl?: string
} & Record<string, unknown>

/** At least one of the two fields must be present. */
export type UpdateInventoryRequest = {
  stockQuantity?: number
  /** `yyyy-MM-dd` */
  expirationDate?: string
}

/** Mirrors `ResourceInventoryUpdateDTO`: the framework returns the generic resource fields. */
export type UpdateInventoryResponse = {
  resource: ProductDTO
  /** Not an error: the backend saves it and only flags it. */
  expirationDateInPast: boolean
}
