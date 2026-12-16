import EventAvailableIcon from '@mui/icons-material/EventAvailable'
import FastfoodOutlinedIcon from '@mui/icons-material/FastfoodOutlined'
import Inventory2Icon from '@mui/icons-material/Inventory2'
import SpaIcon from '@mui/icons-material/Spa'
import StorefrontIcon from '@mui/icons-material/Storefront'

import { ExpirationStatusChip } from '@/components/product/ExpirationStatusChip'
import type { ProductDTO } from '@/types/product'

import type { InstanceUi } from '../types'

import { FoodItemForm } from './FoodItemForm'
import { ALLERGEN_LABELS, STORAGE_TEMPERATURE_LABELS } from './labels'
import type { FoodItemDTO } from './types'

function FoodItemStatusChip({ resource }: { resource: ProductDTO }) {
  return <ExpirationStatusChip expirationDate={resource.expirationDate} />
}

/** FoodRescue's components: a food item's deadline is its expiration date. */
export const foodrescueUi: InstanceUi = {
  Icon: SpaIcon,
  ResourceIcon: FastfoodOutlinedIcon,
  homeStepIcons: [StorefrontIcon, Inventory2Icon, EventAvailableIcon],
  ResourceForm: FoodItemForm,
  ResourceStatusChip: FoodItemStatusChip,
  deadlineOf: (resource) => resource.expirationDate,
  summaryRows: (resource) => {
    const item = resource as FoodItemDTO
    const rows: [string, string][] = []
    if (item.storageTemperature) {
      rows.push([
        'Armazenamento',
        STORAGE_TEMPERATURE_LABELS[item.storageTemperature],
      ])
    }
    rows.push([
      'Alergênicos',
      item.allergens?.length
        ? item.allergens.map((a) => ALLERGEN_LABELS[a]).join(', ')
        : 'Nenhum informado',
    ])
    if (item.surpriseBag) {
      rows.push(['Sacola surpresa', 'Sim (sempre 75% de desconto)'])
    }
    return rows
  },
}
