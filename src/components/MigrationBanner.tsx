import { Alert, AlertTitle, Box, Typography } from '@mui/material'
import type { MigrationReport } from '../api/ledfx.types'
import useStore from '../store/useStore'
import { hasNewIds } from '../utils/newIds'

const kindNames: Record<MigrationReport['renamed'][number]['kind'], string> = {
  device: 'Device',
  virtual: 'Virtual',
  scene: 'Scene',
  user_preset: 'Preset',
  playlist: 'Playlist',
  integration: 'Integration',
  venue: 'Venue'
}

/** After an update that gave everything a new id: what changed, until someone closes it. */
const MigrationBanner = () => {
  const migrationInfo = useStore((state) => state.migrationInfo)
  const report = useStore((state) => state.migrationReport)
  const acknowledge = useStore((state) => state.acknowledgeMigrationReport)

  if (!migrationInfo || migrationInfo.acknowledged || !report) return null
  return (
    <Alert severity="info" sx={{ borderRadius: 0 }} onClose={acknowledge}>
      <AlertTitle>LedFx has updated your configuration</AlertTitle>
      {hasNewIds(report.ids) && (
        <>
          Devices, virtuals, scenes and the rest have new internal ids. Your settings, the layout of
          this page and the buttons of your MIDI devices and gamepads were taken over. Links and
          scripts that hold an old id need the new one.{' '}
        </>
      )}
      {report.backup && (
        <>
          The file {report.backup} in LedFx&apos;s configuration folder is your configuration as it
          was before.
        </>
      )}
      {report.renamed.length > 0 && (
        <>
          <Typography variant="body2" sx={{ mt: 1 }}>
            Two things of a kind can no longer have the same name:
          </Typography>
          <Box component="ul" sx={{ m: 0 }}>
            {report.renamed.map(({ kind, id, from, to }) => (
              <li key={`${kind}-${id}`}>
                {kindNames[kind]} &quot;{from}&quot; is now &quot;{to}&quot;
              </li>
            ))}
          </Box>
        </>
      )}
      {report.removed.length > 0 && (
        <>
          <Typography variant="body2" sx={{ mt: 1 }}>
            Removed:
          </Typography>
          <Box component="ul" sx={{ m: 0 }}>
            {report.removed.map(({ path, reason }) => (
              <li key={path}>
                {path}: {reason}
              </li>
            ))}
          </Box>
        </>
      )}
    </Alert>
  )
}

export default MigrationBanner
