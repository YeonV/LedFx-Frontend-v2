import type { Intergration } from '../store/api/storeConfig'

/** The integration of a type; where there are several, the active one. */
export const integrationOfType = (
  type: string,
  integrations: Record<string, Intergration>
): Intergration | undefined => {
  const ofType = Object.values(integrations).filter((integration) => integration.type === type)
  return ofType.find((integration) => integration.active) ?? ofType[0]
}
