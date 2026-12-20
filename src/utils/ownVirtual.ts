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

/** Which frames a virtual's preview shows: those sent to its device, or the virtual's own. */
export const previewFilter = (virtId: string, virtuals: Record<string, Virtual>) => {
  const deviceId = virtuals[virtId]?.is_device
  return typeof deviceId === 'string' && deviceId
    ? { vis_id: deviceId, is_device: true }
    : { vis_id: virtId, is_device: false }
}

/** The virtual whose preview a frame belongs to: the reverse of previewFilter. */
export const previewedVirtualId = (
  frame: { vis_id: string; is_device: boolean },
  devices: Record<string, Device>,
  virtuals: Record<string, Virtual>
): string | undefined =>
  frame.is_device ? ownVirtualId(frame.vis_id, devices, virtuals) : frame.vis_id

/** Whether this shows a Launchpad, or a part of one: its first row of pixels is at the bottom. */
export const isOnLaunchpad = (virtual: Virtual, devices: Record<string, Device>): boolean => {
  const partOf = virtual.part_of?.device_id
  const device = deviceOf(virtual, devices) ?? (partOf ? devices[partOf] : undefined)
  return device?.type === 'launchpad'
}
