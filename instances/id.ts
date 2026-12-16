/**
 * Which PerishRescue instance this build of the frontend serves, chosen at
 * build time by `NEXT_PUBLIC_INSTANCE` (inlined by Next.js). Kept apart from
 * the instance configs so `proxy.ts` and the session cookies can read it
 * without pulling in any component.
 */
export const INSTANCE_IDS = ['foodrescue', 'florescue', 'pharmarescue'] as const

export type InstanceId = (typeof INSTANCE_IDS)[number]

export const DEFAULT_INSTANCE_ID: InstanceId = 'foodrescue'

export function parseInstanceId(value: string | undefined): InstanceId {
  return (INSTANCE_IDS as readonly string[]).includes(value ?? '')
    ? (value as InstanceId)
    : DEFAULT_INSTANCE_ID
}

export const INSTANCE_ID: InstanceId = parseInstanceId(
  process.env.NEXT_PUBLIC_INSTANCE
)
