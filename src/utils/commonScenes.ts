import type { StoredSceneConfig } from '../api/ledfx.types'

export interface CoreScenes {
  port: number
  scenes: Record<string, StoredSceneConfig>
}

export interface CommonScene {
  name: string
  scene_image?: string
  /** The scene's id on each core */
  ids: { port: number; id: string }[]
}

const isCalled = (name: string, scene: StoredSceneConfig) =>
  scene.name.toLowerCase() === name.toLowerCase()

/** The scenes that every core has, found by name: each LedFx gives its own ids. */
export const commonScenes = (cores: CoreScenes[]): CommonScene[] => {
  if (cores.length === 0) return []
  return Object.values(cores[0].scenes)
    .filter(({ name }) => name !== 'Blade Scene')
    .map(({ name }) => {
      const found = cores.flatMap(({ port, scenes }) =>
        Object.entries(scenes)
          .filter(([, scene]) => isCalled(name, scene))
          .slice(0, 1)
          .map(([id, scene]) => ({ port, id, scene }))
      )
      const images = found.map(({ scene }) => scene.scene_image)
      return {
        name,
        scene_image: images.findLast((image) => image && image !== 'Wallpaper'),
        ids: found.map(({ port, id }) => ({ port, id }))
      }
    })
    .filter(({ ids }) => ids.length === cores.length)
}
