import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  List,
  ListItem,
  ListItemText
} from '@mui/material'
import { UnknownDevice } from './importMatrix'

const ImportDevicesDialog = ({
  unknown,
  busy,
  onCreate,
  onCancel
}: {
  unknown: UnknownDevice[] | null
  busy: boolean
  onCreate: () => void
  onCancel: () => void
}) => {
  if (!unknown || unknown.length === 0) return null

  return (
    <Dialog open onClose={busy ? undefined : onCancel} maxWidth="sm" fullWidth>
      <DialogTitle>Unknown devices in this layout</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>
          This layout uses {unknown.length === 1 ? 'a device' : 'devices'} that {'don’t'} exist in
          LedFx. Saving it as-is would be rejected outright and the matrix would revert, so it{' '}
          {unknown.length === 1 ? 'has' : 'have'} to be resolved first.
        </DialogContentText>

        <List dense disablePadding>
          {unknown.map((device) => (
            <ListItem key={device.deviceId} disableGutters>
              <ListItemText
                primary={device.name}
                secondary={`Would be created as a dummy device with ${device.pixelCount} pixel${device.pixelCount === 1 ? '' : 's'}`}
                slotProps={{ primary: { fontFamily: 'monospace' } }}
              />
            </ListItem>
          ))}
        </List>

        <Alert severity="info" sx={{ mt: 2 }}>
          Dummy devices output nothing. They hold the layout together until you point those pixels
          at real hardware. LedFx also creates a virtual for each one.
        </Alert>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={busy}>
          Discard import
        </Button>
        <Button onClick={onCreate} variant="contained" disabled={busy}>
          {busy ? 'Creating…' : 'Create devices & import'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ImportDevicesDialog
