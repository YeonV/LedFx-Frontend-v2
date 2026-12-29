import { useEffect, useState } from 'react'
import useStore from '../store/useStore'

/** Whether LedFx has no virtual with this id, as in an old bookmark: only known once it answered. */
const useIsMissing = (virtId: string | undefined) => {
  const getVirtuals = useStore((state) => state.getVirtuals)
  const exists = useStore((state) => !!virtId && !!state.virtuals[virtId])
  const disconnected = useStore((state) => state.disconnected)
  const [checkedId, setCheckedId] = useState<string>()

  useEffect(() => {
    getVirtuals().then(() => setCheckedId(virtId))
  }, [getVirtuals, virtId])

  return !exists && !disconnected && checkedId === virtId
}

export default useIsMissing
