import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  flowWithNewIds,
  hasNewIds,
  importedScenePlaylist,
  importedVirtualOrder,
  mappingWithNewIds,
  stateWithNewIds,
  virtualOrderWithNewIds
} from '../../src/utils/newIds.ts'
import type { NewIds, StateWithIds } from '../../src/utils/newIds.ts'

const ids: NewIds = {
  devices: { strip: 'dev_1', desk: 'dev_2' },
  virtuals: { strip: 'vrt_1', desk: 'vrt_2', party: 'vrt_3' },
  scenes: { party: 'scn_1', chill: 'scn_2' },
  playlists: { evening: 'pls_1' },
  integrations: {},
  venues: {},
  user_presets: {}
}

const state: StateWithIds = {
  virtualOrder: [],
  hiddenVirtuals: [],
  matrixGroups: {},
  textVirtuals: [],
  gradientVirtuals: [],
  imageVirtuals: [],
  midiMapping: {},
  mapping: {},
  sceneOrder: [],
  scenePL: [],
  recentScenes: [],
  count: {},
  mostUsedScenes: {},
  triggers: [],
  playlistOrder: [],
  currentPlaylist: null
}

test("the map of each kind is used for that kind's ids", () => {
  const rewritten = stateWithNewIds(
    {
      ...state,
      hiddenVirtuals: ['party', 'gone'],
      matrixGroups: { strip: [['A']] },
      textVirtuals: ['strip'],
      gradientVirtuals: ['desk'],
      imageVirtuals: ['strip', 'desk'],
      scenePL: ['party', 'chill', 'party'],
      currentPlaylist: 'evening'
    },
    ids
  )
  assert.deepEqual(rewritten.hiddenVirtuals, ['vrt_3', 'gone'])
  assert.deepEqual(rewritten.matrixGroups, { vrt_1: [['A']] })
  assert.deepEqual(rewritten.textVirtuals, ['vrt_1'])
  assert.deepEqual(rewritten.gradientVirtuals, ['vrt_2'])
  assert.deepEqual(rewritten.imageVirtuals, ['vrt_1', 'vrt_2'])
  assert.deepEqual(rewritten.scenePL, ['scn_1', 'scn_2', 'scn_1'])
  assert.equal(rewritten.currentPlaylist, 'pls_1')
})

test('an order survives new ids that the page has added to it already', () => {
  const rewritten = stateWithNewIds(
    {
      ...state,
      // the scenes page counts from 0 for what it adds
      sceneOrder: [
        { sceneId: 'chill', order: 0 },
        { sceneId: 'party', order: 1 },
        { sceneId: 'scn_1', order: 0 },
        { sceneId: 'scn_2', order: 1 },
        { sceneId: 'scn_3', order: 2 }
      ]
    },
    ids
  )
  assert.deepEqual(rewritten.sceneOrder, [
    { sceneId: 'scn_2', order: 0 },
    { sceneId: 'scn_1', order: 1 },
    { sceneId: 'scn_3', order: 2 }
  ])
})

test('recent and counted scenes are merged with what was started since', () => {
  const { recentScenes, count } = stateWithNewIds(
    { ...state, recentScenes: ['scn_1', 'party', 'chill'], count: { party: 3, scn_1: 1 } },
    ids
  )
  assert.deepEqual(recentScenes, ['scn_1', 'scn_2'])
  assert.deepEqual(count, { scn_1: 4 })
})

test('a button keeps what it does, with the new ids', () => {
  const mapping = {
    0: {
      11: { command: 'scene', payload: { scene: 'party' } },
      12: { command: 'effect', payload: { virtId: 'party', type: 'bar' } },
      13: { command: 'play/pause' },
      14: { command: 'scene', payload: 'choose scene' }
    }
  }
  assert.deepEqual(mappingWithNewIds(mapping, ids), {
    0: {
      11: { command: 'scene', payload: { scene: 'scn_1' } },
      12: { command: 'effect', payload: { virtId: 'vrt_3', type: 'bar' } },
      13: { command: 'play/pause' },
      14: { command: 'scene', payload: 'choose scene' }
    }
  })
})

test('a name that every object has as a property is no id', () => {
  const order = [{ virtId: 'constructor', order: 0 }]
  assert.deepEqual(virtualOrderWithNewIds(order, ids), order)
})

test('a report can be about something else than ids', () => {
  const none: NewIds = {
    devices: {},
    virtuals: {},
    scenes: {},
    playlists: {},
    integrations: {},
    venues: {},
    user_presets: {}
  }
  assert.equal(hasNewIds(none), false)
  assert.equal(hasNewIds({ ...none, venues: { stage: 'ven_1' } }), true)
  assert.equal(hasNewIds({ ...none, user_presets: { rainbow: { slow: 'pst_1' } } }), true)
})

test('the nodes and lines of a flow layout', () => {
  const position = { x: 1, y: 2 }
  const flow = flowWithNewIds(
    {
      nodes: [
        { id: 'sender-global', type: 'sender', position, data: {} },
        { id: 'strip', type: 'virtual', position, data: { label: 'Strip' } },
        { id: 'party', type: 'scene', position, data: {} },
        { id: 'pl-evening', type: 'playlist', position, data: { playlistId: 'evening' } }
      ],
      edges: [{ id: 'e', source: 'sender-global', target: 'strip' }]
    },
    ids
  )
  assert.deepEqual(
    flow.nodes.map(({ id }) => id),
    ['sender-global', 'vrt_1', 'scn_1', 'pl-pls_1']
  )
  assert.equal(flow.nodes[3].data.playlistId, 'pls_1')
  assert.deepEqual(flow.edges, [{ id: 'e', source: 'sender-global', target: 'vrt_1' }])
})

test('an imported order leaves out what is gone and puts what it lacks last', () => {
  const entry = (virtId: string, order: number) => ({ virtId, order })
  const current = [entry('a', 0), entry('b', 1), entry('new', 2)]
  const virtualIds = ['a', 'b', 'new']
  assert.deepEqual(
    importedVirtualOrder([entry('b', 0), entry('gone', 1), entry('a', 2)], current, virtualIds),
    [entry('b', 0), entry('a', 1), entry('new', 2)]
  )
  assert.equal(importedVirtualOrder([entry('gone', 0)], current, virtualIds), undefined)
})

test('a scene that is gone leaves an imported playlist with its interval', () => {
  assert.deepEqual(importedScenePlaylist(['a', 'gone', 'b'], [1, 2, 3], ['a', 'b']), {
    scenePL: ['a', 'b'],
    scenePLintervals: [1, 3]
  })
})
