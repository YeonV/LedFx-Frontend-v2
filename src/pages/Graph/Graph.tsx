import { useEffect, useState } from 'react'
import { Box } from '@mui/material'
import { useParams } from 'react-router-dom'
import useStore from '../../store/useStore'
import PixelGraph from '../../components/PixelGraph/PixelGraph'
import { Virtual } from '../../api/ledfx.types'
import NotFound from '../Device/NotFound'
import useIsMissing from '../../hooks/useIsMissing'

const Graph = () => {
  const fade = false
  const { virtId } = useParams()
  const getVirtuals = useStore((state) => state.getVirtuals)
  const getSchemas = useStore((state) => state.getSchemas)
  const virtuals = useStore((state) => state.virtuals)
  const setPixelGraphs = useStore((state) => state.setPixelGraphs)
  const [virtual, setVirtual] = useState<Virtual | undefined>(undefined)

  const graphs = useStore((state) => state.graphs)
  const isMissing = useIsMissing(virtId)
  const getV = () => {
    for (const prop in virtuals) {
      if (virtuals[prop].id === virtId) {
        return virtuals[prop]
      }
    }
  }

  useEffect(() => {
    const v = getV()
    if (v) setVirtual(v)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [virtId])

  const effectType = virtual && virtual.effect.type

  useEffect(() => {
    getVirtuals()
    getSchemas()
    if (graphs && virtId) {
      setPixelGraphs([virtId])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graphs, setPixelGraphs, getVirtuals, getSchemas, effectType])

  if (isMissing) return <NotFound />

  return (
    <Box
      sx={
        fade
          ? {
              opacity: 0.2,
              transition: 'opacity',
              transitionDuration: '1000'
            }
          : {
              opacity: 1,
              transitionDuration: '0'
            }
      }
      style={{
        transitionDuration: `${(virtual?.config?.transition_time || 0) * 1000}`
      }}
    >
      {virtId && <PixelGraph showMatrix fullScreen virtId={virtId} active={true} dummy={false} />}
    </Box>
  )
}

export default Graph
