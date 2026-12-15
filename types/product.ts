/**
 * FoodRescue's resource: mirrors `FoodItemDTO` and `RegisterFoodItemDTO`
 * (routes under `/food-items`). The fields up to `modificationDate` are the
 * framework's `PerishableResource`; the rest are food-specific.
 */
export const STORAGE_TEMPERATURES = [
  'AMBIENT',
  'REFRIGERATED',
  'HEATED',
] as const

export type StorageTemperature = (typeof STORAGE_TEMPERATURES)[number]

export const ALLERGENS = [
  'GLUTEN',
  'LACTOSE',
  'EGGS',
  'NUTS',
  'PEANUTS',
  'SOY',
  'FISH',
  'SHELLFISH',
] as const

export type Allergen = (typeof ALLERGENS)[number]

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
  allergens: Allergen[]
  storageTemperature: StorageTemperature
  /** Surprise bags are always 75% off (FoodItemPricingPolicy). */
  surpriseBag: boolean
}

export type CreateProductRequest = {
  name: string
  category: string
  originalPrice: number
  photoUrl?: string
  allergens: Allergen[]
  storageTemperature: StorageTemperature
  surpriseBag: boolean
}

/** At least one of the two fields must be present. */
export type UpdateInventoryRequest = {
  stockQuantity?: number
  /** `yyyy-MM-dd` */
  expirationDate?: string
}

/** Mirrors `ResourceInventoryUpdateDTO`: the framework returns the generic resource fields. */
export type UpdateInventoryResponse = {
  resource: Omit<ProductDTO, 'allergens' | 'storageTemperature' | 'surpriseBag'>
  /** Not an error: the backend saves it and only flags it. */
  expirationDateInPast: boolean
}
