import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { Device } from '../../src/api/ledfx.types'
import {
  findLayoutDevices,
  withDeviceIds
} from '../../src/pages/Devices/EditVirtuals/EditMatrix/importMatrix.ts'

const device = (id: string, name: string): Device => ({
  id,
  config: { name },
  type: 'dummy',
  online: true,
  virtuals: [],
  active_virtuals: []
})
const devices = { dev_1: device('dev_1', 'Desk'), dev_2: device('dev_2', 'wled_1') }
const empty = { deviceId: '', pixel: 0 }

test('devices of a layout are found by id, by their name in the layout, or by an id that is a name', () => {
  const layout = [
    [{ deviceId: 'dev_1', pixel: 0 }, empty],
    [
      { deviceId: 'desk', pixel: 1, group: 'A' },
      { deviceId: 'wled_1', pixel: 2 }
    ]
  ]
  const { known, unknown } = findLayoutDevices(
    layout,
    [{ deviceId: 'desk', name: 'Desk' }],
    devices
  )
  assert.deepEqual(unknown, [])
  assert.deepEqual(withDeviceIds(layout, known), [
    [{ deviceId: 'dev_1', pixel: 0 }, empty],
    [
      { deviceId: 'dev_1', pixel: 1, group: 'A' },
      { deviceId: 'dev_2', pixel: 2 }
    ]
  ])
})

test('an unknown device has the pixels that the layout needs', () => {
  const layout = [
    [
      { deviceId: 'shelf', pixel: 7 },
      { deviceId: 'shelf', pixel: 3 },
      { deviceId: 'gap-matrix', pixel: 9 }
    ]
  ]
  assert.deepEqual(
    findLayoutDevices(layout, [{ deviceId: 'shelf', name: 'Top shelf' }], devices).unknown,
    [{ deviceId: 'shelf', name: 'Top shelf', pixelCount: 8 }]
  )
})
