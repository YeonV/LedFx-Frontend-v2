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
