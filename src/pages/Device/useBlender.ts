import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import useStore from '../../store/useStore'
import type { Device, EffectConfig, Virtual } from '../../api/ledfx.types'
import {
  blenderLayer,
  blenderParts,
  helperOf,
  helpersOf,
  isHelperName,
  type BlenderPart
} from '../../utils/helperNames'
import { ownVirtualId } from '../../utils/ownVirtual'
import { defaultEffects } from '../Home/BladeScene'

export type BlenderLayers = Record<BlenderPart, string>

const helperSetup = {
  mask: {
    icon: 'mdi:guy-fawkes-mask',
    effect: defaultEffects.blenderMask,
    effect2d: defaultEffects.blenderMask2d
  },
  foreground: {
    icon: 'mdi:star',
    effect: defaultEffects.blenderForeground,
    effect2d: defaultEffects.blenderForeground2d
  },
  background: {
    icon: 'mdi:wallpaper',
    effect: defaultEffects.blenderBackground,
    effect2d: defaultEffects.blenderBackground2d
  }
}

const blenderLayers = (
  virtual: Virtual,
  virtuals: Record<string, Virtual>
): BlenderLayers | undefined => {
  if (virtual.effect.type !== 'blender') return undefined
  const mask = blenderLayer('mask', virtual, virtuals)
  const foreground = blenderLayer('foreground', virtual, virtuals)
  const background = blenderLayer('background', virtual, virtuals)
  return mask && foreground && background ? { mask, foreground, background } : undefined
}

/**
 * Gives a virtual that runs the blender a helper for each layer its settings don't name, and
 * stops the helpers while it runs another effect. Returns the layers once all are there.
 */
const useBlender = (virtual: Virtual | null): BlenderLayers | undefined => {
  const navigate = useNavigate()
  const addDevice = useStore((state) => state.addDevice)
  const getDevices = useStore((state) => state.getDevices)
  const getVirtuals = useStore((state) => state.getVirtuals)
  const setEffect = useStore((state) => state.setEffect)
  const updateEffect = useStore((state) => state.updateEffect)
  const clearEffect = useStore((state) => state.clearEffect)
  const updateVirtual = useStore((state) => state.updateVirtual)
  const setNewBlender = useStore((state) => state.setNewBlender)
  const blenderAutomagic = useStore((state) => state.uiPersist.blenderAutomagic)
  const virtuals = useStore((state) => state.virtuals)

  const layers = virtual ? blenderLayers(virtual, virtuals) : undefined
  const isBlender = virtual?.effect.type === 'blender'
  const needsLayers = isBlender && !layers && !isHelperName(virtual.config.name)

  const addHelper = async (part: BlenderPart, blender: Virtual) => {
    const answer: { device?: Device } | undefined = await addDevice({
      type: 'dummy',
      config: {
        center_offset: 0,
        icon_name: helperSetup[part].icon,
        name: `${blender.config.name}-${part}`,
        pixel_count: blender.pixel_count,
        refresh_rate: 64,
        rows: blender.config.rows
      }
    })
    if (!answer?.device) return undefined
    await getDevices()
    await getVirtuals()
    const state = useStore.getState()
    return ownVirtualId(answer.device.id, state.devices, state.virtuals)
  }

  const startHelper = async (part: BlenderPart, helperId: string, is2d: boolean) => {
    const { type, config } = helperSetup[part][is2d ? 'effect2d' : 'effect']
    await setEffect(helperId, type, config, true)
    await updateVirtual(helperId, true)
  }

  const addLayers = async (blenderId: string) => {
    // The page may still hold an effect without its settings, or not all virtuals.
    await getVirtuals()
    const { virtuals: current } = useStore.getState()
    const blender = current[blenderId]
    const missing = blenderParts.filter((part) => !blenderLayer(part, blender, current))
    const added: EffectConfig = {}
    for (const part of missing) {
      const helperId = helperOf(part, blender, current) ?? (await addHelper(part, blender))
      if (!helperId) return
      await startHelper(part, helperId, (blender.config.rows || 1) > 1)
      added[part] = helperId
    }
    if (missing.length === 0) return
    await updateEffect(blenderId, 'blender', added, true)
    await updateVirtual(blenderId, true)
    setNewBlender(blenderId)
    navigate('/Devices')
  }

  useEffect(() => {
    if (blenderAutomagic && virtual && needsLayers) {
      addLayers(virtual.id).catch((error) => {
        console.error('Error adding the blender layers:', error)
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [virtual?.id, needsLayers, blenderAutomagic])

  useEffect(() => {
    if (!blenderAutomagic || !virtual || isBlender) return
    helpersOf(virtual, virtuals)
      .filter((helperId) => virtuals[helperId].effect?.config)
      .forEach((helperId) => clearEffect(helperId))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [virtual?.id, isBlender, blenderAutomagic])

  return blenderAutomagic ? layers : undefined
}

export default useBlender
