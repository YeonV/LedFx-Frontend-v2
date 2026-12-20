import type { Device, Virtual } from '../api/ledfx.types'

/**
 * A device and its own virtual are two entities, each with an id of its own: never look
 * one up by the id of the other.
 */

/** The device whose own virtual this is, or undefined for any other virtual. */
export const deviceOf = (
  virtual: Pick<Virtual, 'is_device'> | null | undefined,
  devices: Record<string, Device>
): Device | undefined =>
  typeof virtual?.is_device === 'string' ? devices[virtual.is_device] : undefined

/** The id of the device's own virtual. A LedFx without own_virtual_id still has is_device. */
export const ownVirtualId = (
  deviceId: string,
  devices: Record<string, Device>,
  virtuals: Record<string, Virtual>
): string | undefined =>
  devices[deviceId]?.own_virtual_id ??
  Object.values(virtuals).find((virtual) => virtual.is_device === deviceId)?.id

/**
 * The name a device is shown under: its own virtual's, since that is the one a user can
 * change, or else the one the device was added with.
 */
export const deviceLabel = (
  deviceId: string,
  devices: Record<string, Device>,
  virtuals: Record<string, Virtual>
): string | undefined => {
  const virtualId = ownVirtualId(deviceId, devices, virtuals)
  return (virtualId && virtuals[virtualId]?.config.name) || devices[deviceId]?.config.name
}
