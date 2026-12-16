import { useEffect, useState } from 'react'
import {
  Box,
  Typography,
  useTheme,
  Stack,
  CircularProgress as CircularProgress5,
  Fab,
  Tooltip,
  useMediaQuery,
  Alert,
  AlertTitle,
  TextField,
  Chip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  SvgIcon
} from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { DeleteForever, GitHub, MenuBook, Lightbulb, MoreHoriz } from '@mui/icons-material'
import useStore from '../../store/useStore'
import { deleteFrontendConfig, sleep } from '../../utils/helpers'
import Gauge from './Gauge'
import BladeIcon from '../../components/Icons/BladeIcon/BladeIcon'
import Popover from '../../components/Popover/Popover'
import TourHome from '../../components/Tours/TourHome'
import SmartBar from '../../components/Dialogs/SmartBar'
import MGraph from '../../components/MGraph'
import openrgbLogo from '../../icons/png/openrgb.png'
import fx from '../../components/Icons/FX.svg'
import { Device, Virtual } from '../../api/ledfx.types'
import { SiTypescript } from 'react-icons/si'

const DiscordIcon = () => (
  <SvgIcon viewBox="-12 -12 48 48">
    <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />
  </SvgIcon>
)

/**
 * One source for the six external links, so the desktop Fab row and the phone's
 * overflow menu can never drift apart. On a phone six unlabelled icons - two of
 * which are the same GitHub mark - are a guessing game; the menu gives them names.
 */
const links = [
  { label: 'Core Github', icon: <GitHub />, url: 'https://github.com/LedFx/LedFx' },
  {
    label: 'Core Docs',
    icon: <MenuBook />,
    url: 'https://docs.ledfx.app/en/latest/developer/developer.html'
  },
  { label: 'Client Github', icon: <GitHub />, url: 'https://github.com/YeonV/LedFx-Frontend-v2' },
  { label: 'Client Docs', icon: <MenuBook />, url: 'https://docs.ledfx.stream' },
  { label: 'Type Docs', icon: <SiTypescript />, url: 'https://typedoc.ledfx.stream/' },
  { label: 'Discord', icon: <DiscordIcon />, url: 'https://discord.gg/nyMeUR8C' }
]

const openLink = (url: string) => window.open(url, '_blank', 'noopener,noreferrer')

const linkFabSx = (theme: any) => ({
  color: theme.palette.primary.contrastText,
  fill: theme.palette.primary.contrastText,
  bgcolor: theme.palette.primary.light,
  '&:hover': {
    bgcolor: theme.palette.primary.main
  },
  ...theme.applyStyles('dark', {
    bgcolor: theme.palette.primary.dark
  })
})

const Dashboard = () => {
  const theme = useTheme()
  const isAndroid = process.env.REACT_APP_LEDFX_ANDROID === 'true'
  const navigate = useNavigate()
  const scanForDevices = useStore((state) => state.scanForDevices)
  const scanForOpenRgbDevices = useStore((state) => state.scanForOpenRgbDevices)
  const scanForLifxDevices = useStore((state) => state.scanForLifxDevices)
  const setIntro = useStore((state) => state.setIntro)

  const devices = useStore((state) => state.devices)
  const virtuals = useStore((state) => state.virtuals)
  const scenes = useStore((state) => state.scenes)
  const features = useStore((state) => state.features)
  const smallHeight = useMediaQuery('(max-height: 680px) and (min-width: 480px)')
  const xSmallHeight = useMediaQuery('(max-height: 580px)')
  // Mirrors the `hideTablet` class the gauges use - below this they are gone and
  // the phone would otherwise get no status at all.
  const isTablet = useMediaQuery('(max-width: 960px)')
  const xsmall = useMediaQuery('(max-width: 600px)')
  const [linksAnchor, setLinksAnchor] = useState<null | HTMLElement>(null)

  const config = useStore((state) => state.config)
  const getDevices = useStore((state) => state.getDevices)
  const getVirtuals = useStore((state) => state.getVirtuals)

  const getScenes = useStore((state) => state.getScenes)
  const [scanning, setScanning] = useState(-1)
  const [scanningLifx, setScanningLifx] = useState(false)
  const [lifxBroadcastAddress, setLifxBroadcastAddress] = useState(
    config.lifx_broadcast_address || '255.255.255.255'
  )
  const [lifxDiscoveryTimeout, setLifxDiscoveryTimeout] = useState(
    config.lifx_discovery_timeout || 30
  )
  const filterDevDevices = (obj: Record<string, Device | Virtual>) =>
    Object.keys(obj).filter(
      (key) =>
        !key.startsWith('gap-') &&
        !key.endsWith('-mask') &&
        !key.endsWith('-foreground') &&
        !key.endsWith('-background')
    )

  const pixelTotal = filterDevDevices(devices)
    .map((key) => devices[key].config.pixel_count)
    .reduce((a, b) => (a || 0) + (b || 0), 0)

  const devicesOnline = filterDevDevices(devices).filter((key) => devices[key].online)

  const virtualsReal = filterDevDevices(virtuals).filter((key) => !virtuals[key]?.is_device)

  const pixelTotalOnline = filterDevDevices(devices)
    .filter((key) => devices[key].online)
    .map((key) => devices[key].config.pixel_count)
    .reduce((a, b) => (a || 0) + (b || 0), 0)

  const getSystemConfig = useStore((state) => state.getSystemConfig)
  const setSystemConfig = useStore((state) => state.setSystemConfig)

  const onSystemSettingsChange = (setting: string, value: any) => {
    setSystemConfig({ [setting]: value }).then(() => getSystemConfig())
  }
  const handleScanOpenRgb = (createSegments: boolean) => {
    setSystemConfig({ openrgb_create_segments: createSegments }).then(() => {
      getSystemConfig()
      scanForOpenRgbDevices()
    })
  }
  const handleScan = () => {
    setScanning(0)
    scanForDevices()
      .then(async () => {
        for (let sec = 1; sec <= 30; sec++) {
          if (scanning === -1) break
          await sleep(1000).then(() => {
            getDevices()
            getVirtuals()
            if (scanning !== -1) setScanning(sec)
          })
        }
      })
      .then(() => {
        setScanning(-1)
      })
  }

  const handleScanLifx = async () => {
    setScanningLifx(true)
    // Save LIFX settings before scanning
    await setSystemConfig({
      lifx_broadcast_address: lifxBroadcastAddress,
      lifx_discovery_timeout: lifxDiscoveryTimeout
    })
    getSystemConfig()
    scanForLifxDevices(lifxBroadcastAddress, lifxDiscoveryTimeout)
      .then(async () => {
        for (let sec = 1; sec <= lifxDiscoveryTimeout; sec++) {
          await sleep(1000).then(() => {
            getDevices()
            getVirtuals()
          })
        }
      })
      .then(() => {
        setScanningLifx(false)
      })
  }

  useEffect(() => {
    getScenes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Initialize LIFX settings from config
  useEffect(() => {
    if (config.lifx_broadcast_address) {
      setLifxBroadcastAddress(config.lifx_broadcast_address)
    }
    if (config.lifx_discovery_timeout) {
      setLifxDiscoveryTimeout(config.lifx_discovery_timeout)
    }
  }, [config.lifx_broadcast_address, config.lifx_discovery_timeout])

  return (
    <div className="Content">
      <Stack spacing={[0, 0, 2, 2, 2]} alignItems="center">
        {!xSmallHeight && (
          <>
            <Stack spacing={2} direction="row" className="hideTablet">
              <Gauge
                value={(pixelTotal || 0) > 0 ? 100 : 0}
                unit="Pixels"
                total={pixelTotal}
                current={pixelTotal}
              />
              <Gauge
                value={Object.keys(devices).length > 0 ? 100 : 0}
                unit="Devices"
                total={Object.keys(devices).length}
                current={Object.keys(devices).length}
                onClick={() => navigate('/Devices')}
              />
              <Gauge
                value={virtualsReal.length > 0 ? 100 : 1}
                unit="Virtuals"
                total={Object.keys(virtuals).length}
                current={virtualsReal.length}
                onClick={() => navigate('/Devices')}
              />
              <Gauge
                unit="User Presets"
                total={
                  config.user_presets && Object.values(config.user_presets)?.length
                    ? Object.values(config.user_presets)
                        .map((e: any) => Object.keys(e).length)
                        .reduce((a: number, b: number) => a + b, 0)
                    : 0
                }
                current={
                  config.user_presets && Object.values(config.user_presets).length
                    ? Object.values(config.user_presets)
                        .map((e: any) => Object.keys(e).length)
                        .reduce((a: number, b: number) => a + b, 0)
                    : 0
                }
              />
            </Stack>
            <Stack spacing={2} direction="row" className="hideTablet">
              <Gauge unit="Pixels online" total={pixelTotal} current={pixelTotalOnline} />
              <Gauge
                unit="Devices online"
                total={Object.keys(devices).length}
                current={Object.keys(devicesOnline).length}
                onClick={() => navigate('/Devices')}
              />
              <Gauge
                unit="Scenes"
                total={Object.keys(scenes).length}
                current={Object.keys(scenes).length}
                onClick={() => navigate('/Scenes')}
              />
              <Gauge
                unit="User Colors"
                total={
                  ((config.user_colors && Object.keys(config.user_colors)?.length) || 0) +
                  ((config.user_gradients && Object.keys(config.user_gradients)?.length) || 0)
                }
                current={
                  ((config.user_colors && Object.keys(config.user_colors)?.length) || 0) +
                  ((config.user_gradients && Object.keys(config.user_gradients)?.length) || 0)
                }
              />
            </Stack>
          </>
        )}

        {/* The gauges are `hideTablet`, so under 960px the page showed no numbers
            at all. Same six figures, one line, no 900px of circles. */}
        {isTablet && (
          <Stack
            useFlexGap
            direction="row"
            spacing={1}
            justifyContent="center"
            sx={{ flexWrap: 'wrap', px: 2, pt: 1 }}
          >
            <Chip
              size="small"
              variant="outlined"
              label={`${pixelTotalOnline} / ${pixelTotal} Pixels`}
            />
            <Chip
              size="small"
              variant="outlined"
              label={`${devicesOnline.length} / ${filterDevDevices(devices).length} Devices`}
              onClick={() => navigate('/Devices')}
            />
            <Chip
              size="small"
              variant="outlined"
              label={`${virtualsReal.length} Virtuals`}
              onClick={() => navigate('/Devices')}
            />
            <Chip
              size="small"
              variant="outlined"
              label={`${Object.keys(scenes).length} Scenes`}
              onClick={() => navigate('/Scenes')}
            />
          </Stack>
        )}

        {/* `.Content` drops its margin below 580px, so an unpadded SmartBar sat
            flush against both edges with its legend clipped. */}
        <Box sx={{ width: '100%', maxWidth: { xs: '100%', sm: 500 }, px: { xs: 2, sm: 0 } }}>
          <SmartBar direct />
        </Box>
        <Stack spacing={2} direction={smallHeight ? 'row' : 'column'} alignItems="center">
          {/* Wraps for the same reason the links row does - at 412px the six
              action fabs overflowed the viewport on both sides, leaving the
              first and last one half off-screen and their centers untappable. */}
          <Stack spacing={2} direction="row" justifyContent="center" sx={{ flexWrap: 'wrap' }}>
            <Tooltip title="Startup Assistant">
              <Fab
                aria-label="intro"
                onClick={() => {
                  setIntro(true)
                }}
                style={{
                  margin: '8px 0',
                  zIndex: 0
                }}
                sx={{
                  bgcolor: theme.palette.primary.main,
                  '&:hover': {
                    bgcolor: theme.palette.primary.light
                  }
                }}
              >
                <img
                  width={60}
                  height="auto"
                  src={fx}
                  alt="wled"
                  style={{
                    filter: `grayscale(100%) brightness(0)${theme.palette.primary.contrastText === '#fff' ? ' invert(1)' : ''}`
                  }}
                />
              </Fab>
            </Tooltip>
            <Tooltip title="Scan for WLED Devices" sx={{ '&': { marginLeft: '0 !important' } }}>
              <Box
                sx={{
                  m: 0,
                  position: 'relative',
                  zIndex: 0,
                  marginLeft: '8px !important'
                }}
              >
                <Popover
                  type="fab"
                  text="Create Segments?"
                  noIcon
                  onConfirm={() => {
                    onSystemSettingsChange('create_segments', true)
                    handleScan()
                  }}
                  onCancel={() => {
                    onSystemSettingsChange('create_segments', false)
                    handleScan()
                  }}
                >
                  {scanning > -1 ? (
                    <Typography variant="caption" style={{ fontSize: 10 }} component="div">
                      {`${Math.round((scanning / 30) * 100)}%`}
                    </Typography>
                  ) : (
                    <BladeIcon name="wled" sx={{ color: theme.palette.primary.contrastText }} />
                  )}
                  {scanning > -1 && (
                    <CircularProgress5
                      size={68}
                      sx={{
                        color: theme.palette.primary.main,
                        position: 'absolute',
                        top: -6,
                        left: -6,
                        zIndex: 1
                      }}
                    />
                  )}
                </Popover>
              </Box>
            </Tooltip>
            {!isAndroid && (
              <Tooltip
                title="Scan for OpenRGB Devices"
                sx={{ '&': { marginLeft: '0 !important' } }}
              >
                <Box
                  sx={{
                    m: 0,
                    position: 'relative',
                    zIndex: 0,
                    marginLeft: '8px !important'
                  }}
                >
                  <Popover
                    type="fab"
                    text="Create Segments?"
                    noIcon
                    onConfirm={() => {
                      handleScanOpenRgb(true)
                    }}
                    onCancel={() => {
                      handleScanOpenRgb(false)
                    }}
                  >
                    <img
                      width={23}
                      height="auto"
                      src={openrgbLogo}
                      alt="wled"
                      style={{
                        filter: `grayscale(100%) brightness(0)${theme.palette.primary.contrastText === '#fff' ? ' invert(1)' : ''}`
                      }}
                    />
                  </Popover>
                </Box>
              </Tooltip>
            )}
            {!isAndroid && (
              <Tooltip title="Scan for LIFX Devices" sx={{ '&': { marginLeft: '0 !important' } }}>
                <Box
                  sx={{
                    m: 0,
                    position: 'relative',
                    zIndex: 0,
                    marginLeft: '0 !important'
                  }}
                >
                  <Popover
                    type="fab"
                    noIcon
                    disabled={scanningLifx}
                    content={
                      <Box sx={{ p: 2 }}>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          Broadcast Address
                        </Typography>
                        <TextField
                          size="small"
                          value={lifxBroadcastAddress}
                          onChange={(e) => setLifxBroadcastAddress(e.target.value)}
                          placeholder="255.255.255.255"
                          sx={{ width: 150, mb: 2 }}
                        />
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          Discovery Timeout (seconds)
                        </Typography>
                        <TextField
                          size="small"
                          type="number"
                          value={lifxDiscoveryTimeout}
                          onChange={(e) => setLifxDiscoveryTimeout(Number(e.target.value))}
                          placeholder="30"
                          sx={{ width: 150 }}
                          inputProps={{ min: 1, max: 120 }}
                        />
                      </Box>
                    }
                    onConfirm={handleScanLifx}
                  >
                    {scanningLifx ? (
                      <CircularProgress5
                        size={24}
                        sx={{ color: theme.palette.primary.contrastText }}
                      />
                    ) : (
                      <Lightbulb sx={{ color: theme.palette.primary.contrastText }} />
                    )}
                  </Popover>
                </Box>
              </Tooltip>
            )}
            {/* <Tooltip title="Play / Pause LedFx Effect-streaming">
            <Fab
              aria-label="play-pause"
              onClick={() => {
                togglePause();
              }}
              style={{
                margin: '8px',
              }}
              sx={{
                bgcolor: theme.palette.primary.main,
                '&:hover': {
                  bgcolor: theme.palette.primary.light,
                },
              }}
            >
              {paused ? <PlayArrow /> : <PauseOutlined />}
            </Fab>
          </Tooltip> */}
            <Tooltip title="Clear Frontend Data">
              <span style={{ margin: 0, zIndex: 0 }}>
                <Popover
                  type="fab"
                  color="primary"
                  style={{ margin: '8px' }}
                  sx={{ color: theme.palette.primary.contrastText }}
                  icon={<DeleteForever />}
                  text="Delete frontend data?"
                  onConfirm={() => {
                    deleteFrontendConfig()
                  }}
                />
              </span>
            </Tooltip>
            {/* <Tooltip title="SmartBar (CTRL+ALT+Y/Z)">
            <Fab
              aria-label="smartbar"
              onClick={() => setSmartBarOpen(true)}
              style={{
                margin: '8px',
              }}
              sx={{
                bgcolor: theme.palette.primary.main,
                '&:hover': {
                  bgcolor: theme.palette.primary.light,
                },
              }}
            >
              <Dvr />
            </Fab>
          </Tooltip> */}
            <Tooltip title="Guided Tour">
              <span style={{ margin: 0, zIndex: 0 }}>
                <TourHome
                  className="step-one"
                  variant="fab"
                  sx={{ color: theme.palette.primary.contrastText }}
                />
              </span>
            </Tooltip>
          </Stack>
          {/* On a phone six unlabelled icons - two of them the same GitHub mark -
              are a guessing game and eat a whole row. One overflow fab opens the
              same six as a named menu. */}
          {xsmall ? (
            <>
              <Tooltip title="Links & Docs">
                <Fab
                  aria-label="links"
                  onClick={(e) => setLinksAnchor(e.currentTarget)}
                  style={{ margin: '8px', zIndex: 0 }}
                  sx={linkFabSx}
                >
                  <MoreHoriz />
                </Fab>
              </Tooltip>
              <Menu
                anchorEl={linksAnchor}
                open={Boolean(linksAnchor)}
                onClose={() => setLinksAnchor(null)}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
              >
                {links.map((l) => (
                  <MenuItem
                    key={l.label}
                    onClick={() => {
                      openLink(l.url)
                      setLinksAnchor(null)
                    }}
                  >
                    <ListItemIcon>{l.icon}</ListItemIcon>
                    <ListItemText>{l.label}</ListItemText>
                  </MenuItem>
                ))}
              </Menu>
            </>
          ) : (
            <Stack spacing={2} direction="row" justifyContent="center" sx={{ flexWrap: 'wrap' }}>
              {links.map((l) => (
                <Tooltip key={l.label} title={l.label}>
                  <Fab
                    aria-label={l.label}
                    onClick={() => openLink(l.url)}
                    style={{ margin: '8px', zIndex: 0 }}
                    sx={linkFabSx}
                  >
                    {l.icon}
                  </Fab>
                </Tooltip>
              ))}
            </Stack>
          )}
        </Stack>
      </Stack>
      {features.melbankGraph && <MGraph />}
      {isAndroid && (
        <Box sx={{ m: 4, pt: features.melbankGraph ? 0 : 6 }}>
          <Alert variant="outlined" severity="info">
            <AlertTitle>
              LedFx for Android - <strong>Alpha Build</strong>
            </AlertTitle>
            <Typography variant="body2" sx={{ mt: 2 }}>
              This is an unoffical build of LedFx for Android. It is not supported by the LedFx team
              and any issue needs to be reproduced using the official LedFx build.
            </Typography>
            {/* <Typography variant="body2" sx={{ mt: 2 }}>
            [MAYBE LATER WE ADD]:
            <br />
            There is a small chance to get help on discord in this [channel]
          </Typography> */}
          </Alert>
        </Box>
      )}
    </div>
  )
}

export default Dashboard
