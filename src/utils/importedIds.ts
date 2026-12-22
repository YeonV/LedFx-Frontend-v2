import useStore from '../store/useStore'
import type { IMapping } from '../store/ui/storeMidi'
import {
  flowWithNewIds,
  importedScenePlaylist,
  importedVirtualOrder,
  mappingWithNewIds,
  scenesWithNewIds,
  virtualOrderWithNewIds
} from './newIds'
import type { Flow } from './newIds'
import type { IVirtualOrder } from '../store/api/storeVirtuals'

// Files that this page exported hold ids, and may be older than LedFx's change of them.

const newIds = async () => (await useStore.getState().getMigrationReport())?.ids

/** Undefined when the file knows none of the virtuals. */
export const readVirtualOrder = async (order: IVirtualOrder[]) => {
  const ids = await newIds()
  const { virtualOrder, virtuals } = useStore.getState()
  return importedVirtualOrder(
    ids ? virtualOrderWithNewIds(order, ids) : order,
    virtualOrder,
    Object.keys(virtuals)
  )
}

interface ScenePlaylist {
  scenePL?: string[]
  scenePLintervals?: number[]
}

export const readScenePlaylist = async (file: ScenePlaylist): Promise<ScenePlaylist> => {
  if (!file.scenePL) return file
  const ids = await newIds()
  return importedScenePlaylist(
    ids ? scenesWithNewIds(file.scenePL, ids) : file.scenePL,
    file.scenePLintervals,
    Object.keys(useStore.getState().scenes)
  )
}

export const readMidiMapping = async (mapping: IMapping): Promise<IMapping> => {
  const ids = await newIds()
  return ids ? mappingWithNewIds(mapping, ids) : mapping
}

export const readFlow = async (flow: Flow): Promise<Flow> => {
  const ids = await newIds()
  return ids ? flowWithNewIds(flow, ids) : flow
}
