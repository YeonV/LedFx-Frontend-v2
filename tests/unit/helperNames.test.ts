import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { EffectConfig, StoredSceneConfig, Virtual } from '../../src/api/ledfx.types'
import {
  blenderOf,
  helperOf,
  helpersOf,
  isPresetOf,
  listedIds,
  presetLabel,
  presetSceneName
} from '../../src/utils/helperNames.ts'

const virtual = (id: string, name: string, config: EffectConfig | null = null): Virtual => ({
  id,
  config: { name },
  is_device: false,
  auto_generated: false,
  segments: [],
  pixel_count: 10,
  active: true,
  streaming: false,
  effect: { config, name: '', type: config ? 'blender' : null }
})

const byId = (...virtuals: Virtual[]) => Object.fromEntries(virtuals.map((v) => [v.id, v]))

test('helpers and gaps are hidden by name, whatever their ids are', () => {
  const virtuals = byId(
    virtual('vrt_1', 'Desk'),
    virtual('vrt_2', 'Desk-mask'),
    virtual('vrt_3', 'gap-desk'),
    virtual('bike-mask', 'Bike mask')
  )
  assert.deepEqual(listedIds(virtuals), ['vrt_1', 'bike-mask'])
  assert.deepEqual(listedIds(virtuals, { showComplex: true }), ['vrt_1', 'vrt_2', 'bike-mask'])
  assert.deepEqual(listedIds(virtuals, { showGaps: true }), ['vrt_1', 'vrt_3', 'bike-mask'])
})

test("a blender's helpers are the ones in its settings", () => {
  const blender = virtual('vrt_1', 'Renamed', { mask: 'vrt_2', foreground: 'vrt_9' })
  const virtuals = byId(blender, virtual('vrt_2', 'desk-mask'), virtual('vrt_4', 'Kitchen'))
  assert.deepEqual(helpersOf(blender, virtuals), ['vrt_2'])
  assert.equal(blenderOf('vrt_2', virtuals), blender)
  assert.equal(blenderOf('vrt_4', virtuals), undefined)
})

test("a user's own virtual is never taken for a helper", () => {
  const blender = virtual('vrt_1', 'Desk', { mask: 'vrt_4' })
  assert.equal(helperOf('mask', blender, byId(blender, virtual('vrt_4', 'Kitchen'))), undefined)
})

test('while another effect runs, helpers are found by name, also by the older one', () => {
  const desk = virtual('desk-1', 'Desk')
  const virtuals = byId(desk, virtual('a', 'Desk-mask'), virtual('b', 'desk-1-foreground'))
  assert.deepEqual(helpersOf(desk, virtuals), ['a', 'b'])
})

test('helpers from before the update are found, named after the id a name gave then', () => {
  const names = { Front: 'front', 'Desk Strip': 'desk-strip', 'Küche  (oben)': 'k-che-oben' }
  for (const [name, oldId] of Object.entries(names)) {
    const blender = virtual('vrt_1', name)
    const virtuals = byId(blender, virtual('vrt_2', `${oldId}-mask`))
    assert.deepEqual(helpersOf(blender, virtuals), ['vrt_2'], name)
    assert.equal(blenderOf('vrt_2', virtuals), blender, name)
  }
})

test("a helper with today's name comes before one with the old name", () => {
  const front = virtual('vrt_1', 'Front')
  const virtuals = byId(front, virtual('vrt_2', 'front-mask'), virtual('vrt_3', 'Front-mask'))
  assert.equal(helperOf('mask', front, virtuals), 'vrt_3')
})

test('an old helper that may be of either of two virtuals is left alone', () => {
  const [plain, loud] = [virtual('vrt_1', 'Party'), virtual('vrt_2', 'Party!')]
  const virtuals = byId(plain, loud, virtual('vrt_3', 'party-mask'))
  assert.deepEqual([...helpersOf(plain, virtuals), ...helpersOf(loud, virtuals)], [])
})

test("a virtual whose name the update numbered doesn't take another's helper", () => {
  // Three called "Party" had the ids party, party-1 and party-2.
  const [second, third] = [virtual('vrt_2', 'Party (2)'), virtual('vrt_3', 'Party (3)')]
  const virtuals = byId(virtual('vrt_1', 'Party'), second, third, virtual('vrt_4', 'party-2-mask'))
  assert.deepEqual(helpersOf(second, virtuals), [])
})

test('a blender preset is found by the blender it holds', () => {
  const desk = virtual('vrt_1', 'Desk')
  const scene = (name: string, held: string, tags = 'blender'): StoredSceneConfig => ({
    name,
    scene_tags: tags,
    virtuals: { [held]: { type: 'blender', config: {} } }
  })
  assert.equal(isPresetOf(desk, scene('desk-Sunset', 'vrt_1')), true)
  assert.equal(isPresetOf(desk, scene('Desk-Sunset', 'vrt_2')), false)
  assert.equal(isPresetOf(desk, scene('Desk-Sunset', 'vrt_1', 'party')), false)
  assert.equal(presetSceneName(desk, 'Sunset'), 'Desk-Sunset')
  assert.equal(presetLabel(desk, scene('desk-Sunset', 'vrt_1')), 'Sunset')
  assert.equal(presetLabel(desk, scene('old-name-Sunset', 'vrt_1')), 'old-name-Sunset')
})
