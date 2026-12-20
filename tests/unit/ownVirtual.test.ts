import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { Device, Virtual } from '../../src/api/ledfx.types'
import {
  deviceLabel,
  deviceOf,
  isOnLaunchpad,
  ownVirtualId,
  previewedVirtualId,
  previewFilter
} from '../../src/utils/ownVirtual.ts'

const device = (id: string, name: string, own_virtual_id?: string | null): Device => ({
  id,
  config: { name },
  type: 'dummy',
  online: true,
  virtuals: [],
  active_virtuals: [],
  own_virtual_id
})
const virtual = (id: string, name: string, is_device: string | false): Virtual => ({
  id,
  config: { name },
  is_device,
  auto_generated: false,
  segments: [],
  pixel_count: 1,
  active: true,
  streaming: false,
  effect: { config: null, name: '', type: null }
})

// The virtual "strip" is not the device "strip": a user made it before adding the device.
const devices = { strip: device('strip', 'Strip', 'strip-1'), bare: device('bare', 'Bare', null) }
const virtuals = {
  strip: virtual('strip', 'Both strips', false),
  'strip-1': virtual('strip-1', 'Desk', 'strip')
}

test('a device is found by is_device, not by an equal id', () => {
  assert.equal(deviceOf(virtuals['strip-1'], devices), devices.strip)
  assert.equal(deviceOf(virtuals.strip, devices), undefined)
  assert.equal(deviceOf(undefined, devices), undefined)
})

test('an own virtual is found with and without own_virtual_id', () => {
  assert.equal(ownVirtualId('strip', devices, virtuals), 'strip-1')
  assert.equal(ownVirtualId('strip', { strip: device('strip', 'Strip') }, virtuals), 'strip-1')
  assert.equal(ownVirtualId('bare', devices, virtuals), undefined)
})

test('a device is labelled with the name of its own virtual, which a user can change', () => {
  assert.equal(deviceLabel('strip', devices, virtuals), 'Desk')
  assert.equal(deviceLabel('bare', devices, virtuals), 'Bare')
  assert.equal(deviceLabel('gone', devices, virtuals), undefined)
})

test('a preview subscribes with the device and its frames come back to the virtual', () => {
  for (const virtId of Object.keys(virtuals)) {
    const frame = previewFilter(virtId, virtuals)
    assert.equal(previewedVirtualId(frame, devices, virtuals), virtId)
  }
  assert.deepEqual(previewFilter('strip-1', virtuals), { vis_id: 'strip', is_device: true })
  assert.deepEqual(previewFilter('strip', virtuals), { vis_id: 'strip', is_device: false })
})

test('a Launchpad and its parts are found by its type', () => {
  const pad = { pad: { ...device('pad', 'My pad'), type: 'launchpad' as const } }
  const ring = { ...virtual('v2', 'Ring', false), part_of: { device_id: 'pad', part: 'Matrix' } }
  assert.equal(isOnLaunchpad(virtual('v1', 'My pad', 'pad'), pad), true)
  assert.equal(isOnLaunchpad(ring, pad), true)
  assert.equal(isOnLaunchpad(virtual('launchpad-x', 'Launchpad X', 'strip'), devices), false)
})
