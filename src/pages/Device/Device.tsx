/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from 'react'
import { Grid, Stack, Typography } from '@mui/material'
import { Link, useParams } from 'react-router-dom'
import useStore from '../../store/useStore'
import EffectsCard from './Effects'
import PresetsCard from './Presets'
import TransitionCard from './Transition'
import MelbankCard from './Frequencies'
import StreamToCard from './StreamTo'
import EffectsComplex from './EffectsComplex'
import PresetsComplex from './PresetsComplex'
import { blenderParts } from '../../utils/helperNames'
import useBlender from './useBlender'
import NotFound from './NotFound'
import useIsMissing from '../../hooks/useIsMissing'
import VirtualDiag from '../../components/Debug/VirtualDiag'

const Device = () => {
  const { virtId } = useParams()
  const getPresets = useStore((state) => state.getPresets)
  const getSchemas = useStore((state) => state.getSchemas)
  const setPixelGraphs = useStore((state) => state.setPixelGraphs)
  const graphs = useStore((state) => state.graphs)
  const features = useStore((state) => state.features)
  const schemas = useStore((state) => state.schemas)
  const fPixels = useStore((state) => state.config.visualisation_maxlen)
  const setSystemConfig = useStore((state) => state.setSystemConfig)
  const getSystemConfig = useStore((state) => state.getSystemConfig)
  const virtuals = useStore((state) => state.virtuals)
  const presets = useStore((state) => state.presets)
  const setSystemSetting = (setting: string, value: any) => {
    setSystemConfig({ [setting]: value }).then(() => getSystemConfig())
  }
  const getV = () => {
    for (const prop in virtuals) {
      if (virtuals[prop].id === virtId) {
        return virtuals[prop]
      }
    }
    return null
  }

  const virtual = getV()

  const effectType = virtual && virtual.effect.type

  const effectUsesMelbankRange =
    schemas?.effects?.[effectType as string]?.uses_melbank_range !== false

  const layers = useBlender(virtual)
  const isMissing = useIsMissing(virtId)

  // Initial data load on mount
  useEffect(() => {
    if (fPixels < 256) setSystemSetting('visualisation_maxlen', 256)
    getSchemas()
  }, [virtId])

  // Load presets when effect type changes
  useEffect(() => {
    if (virtId && virtuals[virtId]?.effect.type) {
      getPresets(virtId)
    }
  }, [effectType, virtId])

  useEffect(() => {
    if (graphs && virtId) {
      setPixelGraphs(layers ? [virtId, ...Object.values(layers)] : [virtId])
    }
  }, [graphs, virtId, effectType, layers?.mask, layers?.foreground, layers?.background])

  const matrixOpen = !!(
    virtId &&
    virtuals[virtId]?.pixel_count > 100 &&
    (virtuals[virtId]?.config.rows || 1) > 7
  )
  if (isMissing) return <NotFound />

  return (
    <Grid
      container
      direction="row"
      spacing={2}
      sx={{ justifyContent: 'center', paddingTop: '1rem' }}
    >
      {virtual && (
        <>
          <Grid
            sx={{
              flexShrink: 0,
              flexGrow: 1,
              maxWidth: '540px',
              width: '100%'
            }}
          >
            <EffectsCard virtId={virtId || ''} />
          </Grid>
          {layers && (
            <Grid
              sx={{
                flexShrink: 0,
                flexGrow: 1,
                maxWidth: '540px',
                width: '100%'
              }}
            >
              <Stack spacing={2}>
                {blenderParts.map((part) => (
                  <EffectsComplex
                    key={`${part}-${layers[part]}`}
                    virtId={layers[part]}
                    part={part}
                    initMatix={matrixOpen}
                  />
                ))}
                <PresetsComplex blender={virtual} layers={layers} />
              </Stack>
            </Grid>
          )}

          <Grid
            sx={{
              flexShrink: 0,
              flexGrow: 1,
              maxWidth: '540px',
              width: '100%'
            }}
          >
            {effectType && presets && !layers && (
              <PresetsCard
                virtual={virtual}
                presets={presets}
                effectType={effectType}
                style={{ marginBottom: '1rem' }}
              />
            )}
            {!(features.streamto || features.transitions || features.frequencies) && (
              <Typography variant="body2" color="textSecondary" align="right">
                {' '}
                activate more advanced features with{' '}
                <Link style={{ color: 'inherit' }} to="/Settings?ui">
                  {' '}
                  Expert-Mode
                </Link>
              </Typography>
            )}
            {features.streamto && <StreamToCard virtuals={virtuals} virtual={virtual} />}
            {features.transitions && (
              <TransitionCard virtual={virtual} style={{ marginTop: '1rem' }} />
            )}
            {features.frequencies && effectUsesMelbankRange && (
              <MelbankCard virtual={virtual} style={{ marginTop: '1rem' }} />
            )}
            <VirtualDiag />
          </Grid>
        </>
      )}
    </Grid>
  )
}

export default Device
