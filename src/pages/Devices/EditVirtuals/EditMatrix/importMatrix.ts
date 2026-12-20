import type { Device } from '../../../../api/ledfx.types'
import type { IDevice, IMCell } from './M.utils'

export interface UnknownDevice {
  /** The device's id in the layout. */
  deviceId: string
  name: string
  /** Pixels needed to cover every index the layout references. */
  pixelCount: number
}

export interface LayoutDevices {
  /** For each device id in the layout, the id of the LedFx device it stands for. */
  known: Record<string, string>
  unknown: UnknownDevice[]
}

/**
 * Finds the devices of an imported layout in LedFx: by id, or else by name, since a layout may
 * come from another LedFx or be older than the ids of this one. A device that was made up in
 * Matrix Studio has no name but its id.
 *
 * Saving a layout with an unknown device fails wholesale: the backend validates every segment
 * and rolls the entire set back on the first unknown device id, so the import has to be
 * resolved before it reaches the editor rather than after.
 */
export const findLayoutDevices = (
  m: IMCell[][],
  layoutDevices: Pick<IDevice, 'deviceId' | 'name'>[],
  devices: Record<string, Device>
): LayoutDevices => {
  const known: Record<string, string> = {}
  const maxPixel = new Map<string, number>()
  const nameOf = (deviceId: string) =>
    layoutDevices.find((device) => device.deviceId === deviceId)?.name || deviceId

  for (const { deviceId, pixel } of m.flat()) {
    // Gaps are handled separately, at save time, by ensureGapDevice.
    if (!deviceId || deviceId.startsWith('gap-') || known[deviceId]) continue
    const device =
      devices[deviceId] ??
      Object.values(devices).find(({ config }) => config.name === nameOf(deviceId))
    if (device) known[deviceId] = device.id
    else maxPixel.set(deviceId, Math.max(maxPixel.get(deviceId) ?? 0, pixel ?? 0))
  }

  const unknown = Array.from(maxPixel, ([deviceId, highest]) => ({
    deviceId,
    name: nameOf(deviceId),
    pixelCount: highest + 1
  }))
  return { known, unknown: unknown.sort((a, b) => a.name.localeCompare(b.name)) }
}

/** The layout with the ids that LedFx gave its devices. */
export const withDeviceIds = (m: IMCell[][], ids: Record<string, string>): IMCell[][] =>
  m.map((row) =>
    row.map((cell) => (ids[cell.deviceId] ? { ...cell, deviceId: ids[cell.deviceId] } : cell))
  )
