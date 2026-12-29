import { produce } from 'immer'
import { Ledfx } from '../../api/ledfx'
import type { MigrationInfo, MigrationReport } from '../../api/ledfx.types'
import { flowWithNewIds, stateWithNewIds } from '../../utils/newIds'
import type { Flow, NewIds } from '../../utils/newIds'
import { saveTriggers } from '../ui/storeSongDectector'
import type { IStore } from '../useStore'
import useStore from '../useStore'

const readJson = <T>(key: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch (error) {
    console.error(`Failed to read ${key}`, error)
    return null
  }
}

/** The flow page keeps its layouts beside the store. */
const rewriteStoredFlows = (ids: NewIds) => {
  const nodes = readJson<Flow['nodes']>('ledfx-flow-nodes')
  const edges = readJson<Flow['edges']>('ledfx-flow-edges')
  if (nodes && edges) {
    const flow = flowWithNewIds({ nodes, edges }, ids)
    localStorage.setItem('ledfx-flow-nodes', JSON.stringify(flow.nodes))
    localStorage.setItem('ledfx-flow-edges', JSON.stringify(flow.edges))
  }
  const layouts = readJson<Record<string, Flow>>('ledfx-saved-flows')
  if (layouts) {
    const rewritten = Object.entries(layouts).map(([name, flow]) => [
      name,
      flowWithNewIds(flow, ids)
    ])
    localStorage.setItem('ledfx-saved-flows', JSON.stringify(Object.fromEntries(rewritten)))
  }
}

const storeMigrationReport = (set: any) => ({
  /** /api/info migration_report: null when LedFx never changed its ids, or doesn't yet */
  migrationInfo: null as MigrationInfo | null,
  migrationReport: null as MigrationReport | null,
  /** `created` of the reports whose new ids this browser has taken over */
  migrationsDone: [] as string[],
  getMigrationReport: async (): Promise<MigrationReport | undefined> => {
    const { migrationInfo, migrationReport } = useStore.getState()
    if (!migrationInfo) return undefined
    if (migrationReport?.created === migrationInfo.created) return migrationReport
    const resp: { migration_report?: MigrationReport } | undefined = await Ledfx(
      '/api/migration_report',
      'GET',
      undefined,
      false
    )
    if (!resp?.migration_report) return undefined
    set({ migrationReport: resp.migration_report }, false, 'api/gotMigrationReport')
    return resp.migration_report
  },
  /** Rewrites the ids this browser holds, once for each report. */
  takeOverNewIds: ({ created, ids }: MigrationReport) => {
    if (useStore.getState().migrationsDone.includes(created)) return
    rewriteStoredFlows(ids)
    set(
      produce((state: IStore) => {
        Object.assign(state, stateWithNewIds(state, ids))
        state.migrationsDone.push(created)
      }),
      false,
      'takeOverNewIds'
    )
    saveTriggers(useStore.getState().triggers)
  },
  acknowledgeMigrationReport: async () => {
    const resp = await Ledfx('/api/migration_report/ack', 'POST')
    if (resp?.status === 'success') {
      set(
        produce((state: IStore) => {
          if (state.migrationInfo) state.migrationInfo.acknowledged = true
        }),
        false,
        'api/acknowledgedMigrationReport'
      )
    }
  }
})

export default storeMigrationReport
