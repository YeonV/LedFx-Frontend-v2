import { test } from 'node:test'
import assert from 'node:assert/strict'
import { commonScenes } from '../../src/utils/commonScenes.ts'

test('a scene of two cores is found by its name and keeps the id of each', () => {
  const first = { scn_1: { name: 'Party' }, scn_2: { name: 'Only here' } }
  const second = { scn_9: { name: 'party', scene_image: 'yz:logo2' } }
  assert.deepEqual(
    commonScenes([
      { port: 8888, scenes: first },
      { port: 8889, scenes: second }
    ]),
    [
      {
        name: 'Party',
        scene_image: 'yz:logo2',
        ids: [
          { port: 8888, id: 'scn_1' },
          { port: 8889, id: 'scn_9' }
        ]
      }
    ]
  )
})

test('no running core has no scenes', () => {
  assert.deepEqual(commonScenes([]), [])
})
