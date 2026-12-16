import { florescueMeta } from './florescue/meta'
import { foodrescueMeta } from './foodrescue/meta'
import { pharmarescueMeta } from './pharmarescue/meta'
import { INSTANCE_ID, type InstanceId } from './id'
import type { InstanceMeta } from './types'

/** Every instance's data, for tests and anything that compares them. */
export const INSTANCES: Record<InstanceId, InstanceMeta> = {
  foodrescue: foodrescueMeta,
  florescue: florescueMeta,
  pharmarescue: pharmarescueMeta,
}

/**
 * The data of the instance this build serves (`NEXT_PUBLIC_INSTANCE`,
 * FoodRescue by default). Its components live in `instances/ui.ts`.
 */
export const instance: InstanceMeta = INSTANCES[INSTANCE_ID]
