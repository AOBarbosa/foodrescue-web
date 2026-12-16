import { florescueUi } from './florescue/ui'
import { foodrescueUi } from './foodrescue/ui'
import { pharmarescueUi } from './pharmarescue/ui'
import { INSTANCE_ID, type InstanceId } from './id'
import type { InstanceUi } from './types'

/** Every instance's components, for tests. */
export const INSTANCE_UIS: Record<InstanceId, InstanceUi> = {
  foodrescue: foodrescueUi,
  florescue: florescueUi,
  pharmarescue: pharmarescueUi,
}

/** The components of the instance this build serves; its data is in `instances/index.ts`. */
export const instanceUi: InstanceUi = INSTANCE_UIS[INSTANCE_ID]
