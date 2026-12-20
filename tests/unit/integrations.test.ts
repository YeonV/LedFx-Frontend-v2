import { test } from 'node:test'
import assert from 'node:assert/strict'
import { integrationOfType } from '../../src/utils/integrations.ts'

const integration = (id: string, type: string, active: boolean) => ({
  id,
  type,
  active,
  config: {},
  data: {}
})

test('an integration is found by its type, whatever it is called', () => {
  const mine = integration('my-music', 'spotify', false)
  assert.equal(integrationOfType('spotify', { 'my-music': mine }), mine)
  assert.equal(integrationOfType('qlc', { 'my-music': mine }), undefined)
})

test('of several integrations of a type, the active one is used', () => {
  const off = integration('spotify', 'spotify', false)
  const on = integration('spotify-1', 'spotify', true)
  assert.equal(integrationOfType('spotify', { spotify: off, 'spotify-1': on }), on)
})
