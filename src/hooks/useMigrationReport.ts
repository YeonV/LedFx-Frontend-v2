import { useEffect } from 'react'
import useStore from '../store/useStore'

/** Takes over LedFx's new ids when /api/info says that it changed them, on load and after a restart. */
const useMigrationReport = () => {
  const migrationInfo = useStore((state) => state.migrationInfo)
  const getMigrationReport = useStore((state) => state.getMigrationReport)
  const takeOverNewIds = useStore((state) => state.takeOverNewIds)
  const isDone = useStore(
    ({ migrationInfo: info, migrationsDone }) =>
      !!info?.acknowledged && migrationsDone.includes(info.created)
  )

  useEffect(() => {
    if (!migrationInfo || isDone) return
    getMigrationReport().then((report) => report && takeOverNewIds(report))
  }, [migrationInfo, isDone, getMigrationReport, takeOverNewIds])
}

export default useMigrationReport
