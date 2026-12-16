import EventAvailableIcon from '@mui/icons-material/EventAvailable'
import LocalPharmacyIcon from '@mui/icons-material/LocalPharmacy'
import MedicationIcon from '@mui/icons-material/Medication'
import MedicationOutlinedIcon from '@mui/icons-material/MedicationOutlined'
import StorefrontIcon from '@mui/icons-material/Storefront'

import { formatDate } from '@/lib/format'

import type { InstanceUi } from '../types'

import { criticalDeadline, formatYearMonth } from './deadline'
import { DeadlineChip } from './DeadlineChip'
import { STRIPE_LABELS } from './labels'
import { MedicineItemForm } from './MedicineItemForm'
import type { MedicineItemDTO } from './types'

/** PharmaRescue's components: a medicine's deadline is 30 days before the end of its expiry month. */
export const pharmarescueUi: InstanceUi = {
  Icon: LocalPharmacyIcon,
  ResourceIcon: MedicationOutlinedIcon,
  homeStepIcons: [StorefrontIcon, MedicationIcon, EventAvailableIcon],
  ResourceForm: MedicineItemForm,
  ResourceStatusChip: DeadlineChip,
  deadlineOf: (resource) => {
    const medicine = resource as MedicineItemDTO
    return medicine.batchExpiry
      ? criticalDeadline(medicine)
      : resource.expirationDate
  },
  summaryRows: (resource) => {
    const medicine = resource as MedicineItemDTO
    if (!medicine.batchExpiry) return []
    return [
      ['Princípio ativo', medicine.activeIngredient],
      ['Tarja', STRIPE_LABELS[medicine.stripe]],
      ['Lote', medicine.batchNumber],
      ['Validade do lote', formatYearMonth(medicine.batchExpiry)],
      ['Prazo de venda', formatDate(criticalDeadline(medicine))],
    ]
  },
}
