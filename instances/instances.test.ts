import { describe, expect, it } from 'vitest'

import { DEFAULT_INSTANCE_ID, INSTANCE_IDS, parseInstanceId } from './id'
import { INSTANCES } from './index'
import { INSTANCE_UIS } from './ui'

describe('parseInstanceId', () => {
  it('accepts the known instances', () => {
    expect(parseInstanceId('foodrescue')).toBe('foodrescue')
    expect(parseInstanceId('florescue')).toBe('florescue')
    expect(parseInstanceId('pharmarescue')).toBe('pharmarescue')
  })

  it('falls back to FoodRescue when unset or unknown', () => {
    expect(parseInstanceId(undefined)).toBe(DEFAULT_INSTANCE_ID)
    expect(parseInstanceId('unknown')).toBe(DEFAULT_INSTANCE_ID)
  })
})

describe.each(INSTANCE_IDS)('instance %s', (id) => {
  const meta = INSTANCES[id]
  const ui = INSTANCE_UIS[id]

  it('is registered under its own id', () => {
    expect(meta.id).toBe(id)
  })

  it('has a label for every offerer category its API accepts', () => {
    expect(meta.offerer.categories.length).toBeGreaterThan(0)
    for (const category of meta.offerer.categories) {
      expect(meta.offerer.categoryLabels[category]).toBeTruthy()
    }
  })

  it('has a valid palette and the home steps its icons illustrate', () => {
    for (const color of Object.values(meta.palette)) {
      expect(color).toMatch(/^#[0-9a-f]{6}$/i)
    }
    expect(meta.home.steps).toHaveLength(ui.homeStepIcons.length)
  })

  it('points at a resource route of the API', () => {
    expect(meta.resource.apiPath).toMatch(/^\/[a-z-]+$/)
  })

  it('provides every component the shared screens need', () => {
    expect(ui.Icon).toBeDefined()
    expect(ui.ResourceIcon).toBeDefined()
    expect(ui.ResourceForm).toBeTypeOf('function')
    expect(ui.ResourceStatusChip).toBeTypeOf('function')
    expect(ui.deadlineOf).toBeTypeOf('function')
    expect(ui.summaryRows).toBeTypeOf('function')
  })
})

describe('instances side by side', () => {
  const metas = INSTANCE_IDS.map((id) => INSTANCES[id])

  it('never share session cookies or resource routes', () => {
    expect(new Set(metas.map((m) => m.cookiePrefix)).size).toBe(metas.length)
    expect(new Set(metas.map((m) => m.resource.apiPath)).size).toBe(
      metas.length
    )
  })

  it('keeps FoodRescue on the cookies it always used', () => {
    expect(INSTANCES.foodrescue.cookiePrefix).toBe('fr')
  })
})
