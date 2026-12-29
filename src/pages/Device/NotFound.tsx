import { Button, Stack, Typography } from '@mui/material'
import { Link } from 'react-router-dom'

/** For a link to a virtual that doesn't exist, such as a bookmark from before LedFx's new ids. */
const NotFound = () => (
  <Stack alignItems="center" spacing={2} sx={{ paddingTop: '4rem' }}>
    <Typography variant="h5">Not found</Typography>
    <Typography color="textSecondary" align="center">
      The device or virtual of this link doesn&apos;t exist. It may have been deleted, or the link
      is from before an update of LedFx.
    </Typography>
    <Button component={Link} to="/devices" variant="contained">
      All devices
    </Button>
  </Stack>
)

export default NotFound
