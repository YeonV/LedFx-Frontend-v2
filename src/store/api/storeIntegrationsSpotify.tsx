import { produce } from 'immer'
import { Ledfx } from '../../api/ledfx'
import { integrationOfType } from '../../utils/integrations'
import type { IStore } from '../useStore'
import useStore from '../useStore'

const callSpotify = async (method: 'POST' | 'PUT' | 'DELETE', body: any) => {
  const spotify = integrationOfType('spotify', useStore.getState().integrations)
  return spotify && (await Ledfx(`/api/integrations/spotify/${spotify.id}`, method, body))
}

const storeIntegrationsSpotify = (set: any) => ({
  getSpTriggers: async () => {
    const resp = await Ledfx('/api/integrations', set, 'GET')
    // const res = await resp.json()
    if (resp) {
      set(
        produce((state: IStore) => {
          state.spotify.spotify = resp.spotify
        }),
        false,
        'spotify/getTriggers'
      )
    }
  },
  addSpSongTrigger: async ({ scene_id, song_id, song_name, song_position }: any) => {
    await callSpotify('POST', {
      scene_id,
      song_id,
      song_name,
      song_position
    })
  },
  editSpSongTrigger: async ({ scene_id, song_id, song_name, song_position }: any) => {
    await callSpotify('PUT', {
      scene_id,
      song_id,
      song_name,
      song_position
    })
  },
  deleteSpTrigger: async (config: any) => {
    await callSpotify('DELETE', config)
    // set(state=>state.getIntegrations())
  }
})

export default storeIntegrationsSpotify
