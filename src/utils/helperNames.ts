import type { StoredSceneConfig, Virtual } from '../api/ledfx.types'

/**
 * The UI adds devices of its own: the blender's three helpers, and the dummies that stand
 * for a matrix's gaps. They are told from the user's devices by name, which outlives an id.
 */
export const blenderParts = ['mask', 'foreground', 'background'] as const
export type BlenderPart = (typeof blenderParts)[number]

type Named = { config: { name?: string } }

export const isHelperName = (name = '') => blenderParts.some((part) => name.endsWith(`-${part}`))

export const isGapName = (name = '') => name.startsWith('gap-')

type Shown = { showComplex?: boolean; showGaps?: boolean }

/** Whether a list shows this device or virtual: helpers and gaps only when asked for. */
export const isListed = (
  { config: { name } }: Named,
  { showComplex = false, showGaps = false }: Shown = {}
) => (showComplex || !isHelperName(name)) && (showGaps || !isGapName(name))

export const listedIds = (entities: Record<string, Named>, shown?: Shown): string[] =>
  Object.keys(entities).filter((id) => isListed(entities[id], shown))

/** The virtual a blender takes a layer from: the one in its settings, if it still exists. */
export const blenderLayer = (
  part: BlenderPart,
  blender: Virtual,
  virtuals: Record<string, Virtual>
): string | undefined => {
  const layer = blender.effect.config?.[part]
  return layer && virtuals[layer] ? layer : undefined
}

/** The id that LedFx up to 2.2.1 made of a name. */
const oldIdOf = (name = '') =>
  name
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .toLowerCase()
    .replaceAll(' ', '-')

/**
 * The id a virtual had before LedFx's ids became random, if its name still tells it. It
 * doesn't when two names give the same id, or when the update numbered it: "Party (2)".
 */
const formerIdOf = (
  { config: { name = '' } }: Virtual,
  virtuals: Record<string, Virtual>
): string | undefined => {
  const formerId = oldIdOf(name)
  const sharing = Object.values(virtuals).filter(({ config }) => oldIdOf(config.name) === formerId)
  return formerId && sharing.length === 1 && !/ \(\d+\)$/.test(name) ? formerId : undefined
}

/**
 * The helper that was added for a virtual's layer. Found in the blender's settings, or by
 * name while another effect runs. Helpers used to be named after the virtual's id.
 */
export const helperOf = (
  part: BlenderPart,
  blender: Virtual,
  virtuals: Record<string, Virtual>
): string | undefined => {
  const layer = blenderLayer(part, blender, virtuals)
  if (layer && isHelperName(virtuals[layer].config.name)) return layer
  const named = (start?: string) =>
    Object.values(virtuals).find(({ config }) => start && config.name === `${start}-${part}`)
  return (named(blender.config.name) ?? named(blender.id) ?? named(formerIdOf(blender, virtuals)))
    ?.id
}

export const helpersOf = (blender: Virtual, virtuals: Record<string, Virtual>): string[] =>
  blenderParts.flatMap((part) => helperOf(part, blender, virtuals) ?? [])

/** The virtual a helper was added for. */
export const blenderOf = (
  helperId: string,
  virtuals: Record<string, Virtual>
): Virtual | undefined =>
  Object.values(virtuals).find((virtual) => helpersOf(virtual, virtuals).includes(helperId))

/** A blender preset is a scene with this tag that holds the blender and its layers. */
export const presetTag = 'blender'

export const isPresetOf = (blender: Virtual, scene: StoredSceneConfig): boolean =>
  !!scene.scene_tags?.split(',').includes(presetTag) &&
  scene.virtuals?.[blender.id]?.type === 'blender'

export const presetSceneName = (blender: Virtual, presetName: string) =>
  `${blender.config.name}-${presetName}`

/** What the user called the preset. Its scene used to be named after the virtual's id. */
export const presetLabel = (blender: Virtual, { name }: StoredSceneConfig): string => {
  const prefix = [blender.config.name, blender.id]
    .map((start) => `${start}-`)
    .find((start) => name.toLowerCase().startsWith(start.toLowerCase()))
  return prefix ? name.slice(prefix.length) : name
}
