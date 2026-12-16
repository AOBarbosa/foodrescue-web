import type { NextConfig } from 'next'

/*
 * One frontend, one build per PerishRescue instance (NEXT_PUBLIC_INSTANCE).
 * Each instance builds into its own directory, so FoodRescue and FloRescue can
 * run side by side from this folder without overwriting each other's build.
 */
const instance = process.env.NEXT_PUBLIC_INSTANCE ?? 'foodrescue'

const nextConfig: NextConfig = {
  distDir: instance === 'foodrescue' ? '.next' : `.next-${instance}`,
}

export default nextConfig
