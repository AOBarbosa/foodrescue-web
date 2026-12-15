import type { ProductDTO } from '@/types/product'

/** FoodRescue's resource: mirrors `FoodItemDTO` and `RegisterFoodItemDTO` (`/food-items`). */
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

export type FoodItemDTO = ProductDTO & {
  allergens: Allergen[]
  storageTemperature: StorageTemperature
  /** Surprise bags are always 75% off (FoodItemPricingPolicy). */
  surpriseBag: boolean
}

export type CreateFoodItemRequest = {
  name: string
  category: string
  originalPrice: number
  photoUrl?: string
  allergens: Allergen[]
  storageTemperature: StorageTemperature
  surpriseBag: boolean
}

/** The establishment categories FoodRescue's API accepts. */
export const FOOD_OFFERER_CATEGORIES = [
  'BAKERY',
  'RESTAURANT',
  'MARKET',
  'SNACK_BAR',
] as const
