import type { Edge, Node } from '@xyflow/react'
import type { MigrationReport } from '../api/ledfx.types'
import type { IStore } from '../store/useStore'

/**
 * When LedFx changes its ids, it can't rewrite the ones that a browser or an exported file
 * holds. These functions do, with the old and new ids of LedFx's migration report. An id that
 * isn't in the report stays as it is.
 */
export type NewIds = MigrationReport['ids']
type Ids = Record<string, string>

const newId = (ids: Ids, id: string) =>
  Object.prototype.hasOwnProperty.call(ids, id) ? ids[id] : id

/** Whether LedFx changed any id: a report can also be about names or removed entries only. */
export const hasNewIds = (ids: NewIds) =>
  Object.values(ids).some((newIdsOfKind) => Object.keys(newIdsOfKind).length > 0)

const unique = (ids: string[]) => [...new Set(ids)]

const uniqueNewIds = (ids: Ids, old: string[]) => unique(old.map((id) => newId(ids, id)))

/**
 * The entries by their `order`, one for each id. The first in the list counts: when the page saw
 * new ids before their report, it added them at the end.
 */
const inOrder = <T extends { order: number }>(entries: T[], idOf: (entry: T) => string): T[] => {
  const byId = new Map<string, T>()
  for (const entry of entries) {
    if (!byId.has(idOf(entry))) byId.set(idOf(entry), entry)
  }
  return [...byId.values()]
    .sort((a, b) => a.order - b.order)
    .map((entry, order) => ({ ...entry, order }))
}

type VirtualOrder = IStore['virtualOrder']

export const virtualOrderWithNewIds = (order: VirtualOrder, ids: NewIds): VirtualOrder =>
  inOrder(
    order.map((entry) => ({ ...entry, virtId: newId(ids.virtuals, entry.virtId) })),
    (entry) => entry.virtId
  )

const payloadWithNewIds = (payload: unknown, { scenes, virtuals }: NewIds) => {
  if (typeof payload !== 'object' || payload === null) return payload
  return {
    ...payload,
    ...('scene' in payload &&
      typeof payload.scene === 'string' && { scene: newId(scenes, payload.scene) }),
    ...('virtId' in payload &&
      typeof payload.virtId === 'string' && { virtId: newId(virtuals, payload.virtId) })
  }
}

type Mapping<Button> = Record<number, Record<number, Button>>

/** What the buttons of a MIDI device or a gamepad do. */
export const mappingWithNewIds = <Button extends { payload?: unknown }>(
  mapping: Mapping<Button>,
  ids: NewIds
): Mapping<Button> =>
  Object.fromEntries(
    Object.entries(mapping).map(([pad, buttons]) => [
      pad,
      Object.fromEntries(
        Object.entries(buttons).map(([index, button]) => [
          index,
          'payload' in button
            ? { ...button, payload: payloadWithNewIds(button.payload, ids) }
            : button
        ])
      )
    ])
  )

export const scenesWithNewIds = (sceneIds: string[], ids: NewIds): string[] =>
  sceneIds.map((id) => newId(ids.scenes, id))

const countsWithNewIds = (counts: Record<string, number>, ids: Ids) => {
  const sums: Record<string, number> = {}
  for (const [old, count] of Object.entries(counts)) {
    const id = newId(ids, old)
    sums[id] = (sums[id] ?? 0) + count
  }
  return sums
}

export type StateWithIds = Pick<
  IStore,
  | 'virtualOrder'
  | 'hiddenVirtuals'
  | 'matrixGroups'
  | 'textVirtuals'
  | 'gradientVirtuals'
  | 'imageVirtuals'
  | 'midiMapping'
  | 'mapping'
  | 'sceneOrder'
  | 'scenePL'
  | 'recentScenes'
  | 'count'
  | 'mostUsedScenes'
  | 'triggers'
  | 'playlistOrder'
  | 'currentPlaylist'
>

/** Everything the store keeps in the browser that holds an id, without copies of LedFx's own data. */
export const stateWithNewIds = (state: StateWithIds, ids: NewIds): StateWithIds => ({
  virtualOrder: virtualOrderWithNewIds(state.virtualOrder, ids),
  hiddenVirtuals: uniqueNewIds(ids.virtuals, state.hiddenVirtuals),
  matrixGroups: Object.fromEntries(
    Object.entries(state.matrixGroups).map(([id, groups]) => [newId(ids.virtuals, id), groups])
  ),
  textVirtuals: uniqueNewIds(ids.virtuals, state.textVirtuals),
  gradientVirtuals: uniqueNewIds(ids.virtuals, state.gradientVirtuals),
  imageVirtuals: uniqueNewIds(ids.virtuals, state.imageVirtuals),
  midiMapping: mappingWithNewIds(state.midiMapping, ids),
  mapping: mappingWithNewIds(state.mapping, ids),
  sceneOrder: inOrder(
    state.sceneOrder.map((entry) => ({ ...entry, sceneId: newId(ids.scenes, entry.sceneId) })),
    (entry) => entry.sceneId
  ),
  scenePL: scenesWithNewIds(state.scenePL, ids),
  recentScenes: uniqueNewIds(ids.scenes, state.recentScenes),
  count: countsWithNewIds(state.count, ids.scenes),
  mostUsedScenes: {}, // the page makes it from `count`
  triggers: state.triggers.map((trigger) => ({
    ...trigger,
    sceneId: newId(ids.scenes, trigger.sceneId)
  })),
  playlistOrder: inOrder(
    state.playlistOrder.map((entry) => ({
      ...entry,
      playlistId: newId(ids.playlists, entry.playlistId)
    })),
    (entry) => entry.playlistId
  ),
  currentPlaylist: state.currentPlaylist && newId(ids.playlists, state.currentPlaylist)
})

export interface Flow {
  nodes: Node[]
  edges: Edge[]
}

const nodeWithNewId = (node: Node, ids: NewIds): Node => {
  switch (node.type) {
    case 'virtual':
      return { ...node, id: newId(ids.virtuals, node.id) }
    case 'scene':
      return { ...node, id: newId(ids.scenes, node.id) }
    case 'playlist': {
      const playlistId = newId(ids.playlists, String(node.data.playlistId))
      return { ...node, id: `pl-${playlistId}`, data: { ...node.data, playlistId } }
    }
    default:
      return node
  }
}

/** A layout of the flow page, whose nodes have the ids of what they show. */
export const flowWithNewIds = ({ nodes, edges }: Flow, ids: NewIds): Flow => {
  const newNodes = nodes.map((node) => nodeWithNewId(node, ids))
  const newNodeIds = Object.fromEntries(nodes.map((node, i) => [node.id, newNodes[i].id]))
  return {
    nodes: newNodes,
    edges: edges.map((edge) => ({
      ...edge,
      source: newId(newNodeIds, edge.source),
      target: newId(newNodeIds, edge.target)
    }))
  }
}

/**
 * The order of an exported file for the virtuals there are now: those that are gone are left
 * out, and those that the file doesn't know come last. Undefined when it knows none of them.
 */
export const importedVirtualOrder = (
  imported: VirtualOrder,
  current: VirtualOrder,
  virtualIds: string[]
): VirtualOrder | undefined => {
  const known = imported.filter(({ virtId }) => virtualIds.includes(virtId))
  if (known.length === 0) return undefined
  const rest = current.map((entry) => ({ ...entry, order: entry.order + imported.length }))
  return inOrder([...known, ...rest], (entry) => entry.virtId)
}

/** An exported scene playlist without the scenes that don't exist here, nor their intervals. */
export const importedScenePlaylist = (
  scenePL: string[],
  intervals: number[] | undefined,
  sceneIds: string[]
) => ({
  scenePL: scenePL.filter((id) => sceneIds.includes(id)),
  scenePLintervals: intervals?.filter(
    (_, i) => i >= scenePL.length || sceneIds.includes(scenePL[i])
  )
})
