import type { ProductDTO } from '@/types/product'

/** FloRescue's resource: mirrors `FlowerItemDTO` and `RegisterFlowerItemDTO` (`/flowers`). */
export const FLOWER_TYPES = [
  'CUT_FLOWER',
  'POTTED_PLANT',
  'ARRANGEMENT',
] as const

export type FlowerType = (typeof FLOWER_TYPES)[number]

export type FlowerItemDTO = ProductDTO & {
  species: string
  flowerType: FlowerType
  /** `yyyy-MM-dd`: the day the flower was cut; its life starts there. */
  harvestDate: string
  /** How many days the flower lasts after the harvest. */
  vaseLifeDays: number
}

export type CreateFlowerItemRequest = {
  name: string
  category: string
  originalPrice: number
  photoUrl?: string
  species: string
  flowerType: FlowerType
  /** `yyyy-MM-dd`, not in the future. */
  harvestDate: string
  vaseLifeDays: number
}

/** The offerer categories FloRescue's API accepts. */
export const FLOWER_OFFERER_CATEGORIES = [
  'FLOWER_SHOP',
  'GARDEN_CENTER',
  'WHOLESALER',
] as const
