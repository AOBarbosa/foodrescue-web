import EventAvailableIcon from '@mui/icons-material/EventAvailable'
import LocalFloristIcon from '@mui/icons-material/LocalFlorist'
import LocalFloristOutlinedIcon from '@mui/icons-material/LocalFloristOutlined'
import StorefrontIcon from '@mui/icons-material/Storefront'
import YardIcon from '@mui/icons-material/Yard'

import { formatDate } from '@/lib/format'

import type { InstanceUi } from '../types'

import { FlowerItemForm } from './FlowerItemForm'
import { FLOWER_TYPE_LABELS } from './labels'
import type { FlowerItemDTO } from './types'
import { endOfVaseLife } from './vaseLife'
import { VaseLifeChip } from './VaseLifeChip'

/** FloRescue's components: a flower's deadline is the end of its vase life. */
export const florescueUi: InstanceUi = {
  Icon: LocalFloristIcon,
  ResourceIcon: LocalFloristOutlinedIcon,
  homeStepIcons: [StorefrontIcon, YardIcon, EventAvailableIcon],
  ResourceForm: FlowerItemForm,
  ResourceStatusChip: VaseLifeChip,
  deadlineOf: (resource) => {
    const flower = resource as FlowerItemDTO
    return flower.harvestDate && flower.vaseLifeDays
      ? endOfVaseLife(flower)
      : resource.expirationDate
  },
  summaryRows: (resource) => {
    const flower = resource as FlowerItemDTO
    if (!flower.harvestDate) return []
    return [
      ['Espécie', flower.species],
      ['Tipo', FLOWER_TYPE_LABELS[flower.flowerType]],
      ['Data de corte', formatDate(flower.harvestDate)],
      [
        'Vida em vaso',
        `${flower.vaseLifeDays} ${flower.vaseLifeDays === 1 ? 'dia' : 'dias'}, até ${formatDate(endOfVaseLife(flower))}`,
      ],
    ]
  },
}
