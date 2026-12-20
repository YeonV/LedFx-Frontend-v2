import { Handle, Position } from '@xyflow/react'
import useStore from '../../store/useStore'
import DeviceCard from '../Devices/DeviceCard/DeviceCard.wrapper'
import { listedIds } from '../../utils/helperNames'

const VirtualNode = ({ data }: { data: { label: string } }) => {
  const virtuals = useStore((state) => state.virtuals)
  const showComplex = useStore((state) => state.showComplex)
  const showGaps = useStore((state) => state.showGaps)

  const filteredVirtuals = virtuals
    ? listedIds(virtuals, { showComplex, showGaps }).map((v) => virtuals[v])
    : []

  const virtual = filteredVirtuals.find((v) => v.config.name === data.label)?.id || ''

  // console.log('VirtualNode data:', data, virtual)
  return (
    <div style={{ width: '400px' }}>
      <DeviceCard virtual={virtual} index={0} />
      <Handle type="target" position={Position.Left} />
      {/* <Handle type="target" position={Position.Right} style={{ right: -15, top: 55 }} />
      <Handle type="source" position={Position.Right} style={{ right: -15, top: 65 }} /> */}
    </div>
  )
}

export default VirtualNode
