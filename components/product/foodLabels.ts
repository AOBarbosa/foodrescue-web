import type { Allergen, StorageTemperature } from '@/types/product'

export const STORAGE_TEMPERATURE_LABELS: Record<StorageTemperature, string> = {
  AMBIENT: 'Temperatura ambiente',
  REFRIGERATED: 'Refrigerado',
  HEATED: 'Aquecido',
}

export const ALLERGEN_LABELS: Record<Allergen, string> = {
  GLUTEN: 'Glúten',
  LACTOSE: 'Lactose',
  EGGS: 'Ovos',
  NUTS: 'Castanhas',
  PEANUTS: 'Amendoim',
  SOY: 'Soja',
  FISH: 'Peixe',
  SHELLFISH: 'Frutos do mar',
}
