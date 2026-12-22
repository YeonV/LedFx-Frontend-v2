import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { Device } from '../../src/api/ledfx.types'
import {
  processArray,
  reverseProcessArray,
  withEmptyGaps
} from '../../src/pages/Devices/EditVirtuals/EditMatrix/processMatrix.ts'

const device = (id: string, type: 'dummy' | 'wled'): Device => ({
  id,
  config: { name: id },
  type,
  online: true,
  virtuals: [],
  active_virtuals: []
})
const devices = {
  strip: device('strip', 'wled'),
  'gap-old': device('gap-old', 'dummy'),
  'gap-filler': device('gap-filler', 'wled')
}
const empty = { deviceId: '', pixel: 0 }

test('empty cells are saved as gaps that need no device', () => {
  const row = [
    empty,
    { deviceId: 'strip', pixel: 4 },
    { deviceId: 'strip', pixel: 5 },
    empty,
    empty
  ]
  const segments = processArray(row)
  assert.deepEqual(segments, [
    ['gap', 0, 0, false],
    ['strip', 4, 5, false],
    ['gap', 3, 4, false]
  ])
  const [loaded] = reverseProcessArray(segments, devices)
  assert.deepEqual(
    loaded.map(({ deviceId }) => deviceId),
    ['', 'strip', 'strip', '', '']
  )
})

test('gaps of earlier versions are read, and a real device called that stays a device', () => {
  const [loaded] = reverseProcessArray(
    [
      ['gap-old', 0, 0, false],
      ['gap-gone', 1, 1, false],
      ['gap-filler', 0, 0, false]
    ],
    devices
  )
  assert.deepEqual(
    loaded.map(({ deviceId }) => deviceId),
    ['', '', 'gap-filler']
  )
})

test('gaps in an imported layout become empty cells', () => {
  const strip = { deviceId: 'strip', pixel: 1 }
  const [row] = withEmptyGaps([[{ deviceId: 'gap-wall', pixel: 3 }, strip]], devices)
  assert.equal(row[0].deviceId, '')
  assert.equal(row[1], strip)
})
