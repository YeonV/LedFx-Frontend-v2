import { test } from 'node:test'
import assert from 'node:assert/strict'
import { listedIds } from '../../src/utils/helperNames.ts'

const named = (names: Record<string, string>) =>
  Object.fromEntries(Object.entries(names).map(([id, name]) => [id, { config: { name } }]))

test('helpers and gaps are hidden by name, whatever their ids are', () => {
  const virtuals = named({
    vrt_1: 'Desk',
    vrt_2: 'Desk-mask',
    vrt_3: 'gap-desk',
    'bike-mask': 'Bike mask'
  })
  assert.deepEqual(listedIds(virtuals), ['vrt_1', 'bike-mask'])
  assert.deepEqual(listedIds(virtuals, { showComplex: true }), ['vrt_1', 'vrt_2', 'bike-mask'])
  assert.deepEqual(listedIds(virtuals, { showGaps: true }), ['vrt_1', 'vrt_3', 'bike-mask'])
})
