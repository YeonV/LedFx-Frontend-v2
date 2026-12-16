import {
  useTheme,
  Stack,
  Box,
  Button,
  TextField,
  CircularProgress,
  InputAdornment
} from '@mui/material'
import { useState, useEffect } from 'react'
import { Lightbulb } from '@mui/icons-material'
import BladeFrame from '../../components/SchemaForm/components/BladeFrame'
import DbButton from './DbButton'
import GlobalActionBar from '../../components/GlobalActionBar'
import useStore from '../../store/useStore'
import { deleteFrontendConfig, sleep } from '../../utils/helpers'
import Popover from '../../components/Popover/Popover'
import BladeIcon from '../../components/Icons/BladeIcon/BladeIcon'
import openrgbLogo from '../../icons/png/openrgb.png'
import fx from '../../components/Icons/FX.svg'

const DbGlobalActions = () => {
  const theme = useTheme()
  const [scanning, setScanning] = useState(-1)
  const [scanningLifx, setScanningLifx] = useState(false)
  const config = useStore((state) => state.config)
  const [lifxBroadcastAddress, setLifxBroadcastAddress] = useState(
    config.lifx_broadcast_address || '255.255.255.255'
  )
  const [lifxDiscoveryTimeout, setLifxDiscoveryTimeout] = useState(
    config.lifx_discovery_timeout || 30
  )
  const paused = useStore((state) => state.paused)
  const togglePause = useStore((state) => state.togglePause)
  const scanForDevices = useStore((state) => state.scanForDevices)
  const scanForLifxDevices = useStore((state) => state.scanForLifxDevices)
  const getDevices = useStore((state) => state.getDevices)
  const getVirtuals = useStore((state) => state.getVirtuals)
  const getSystemConfig = useStore((state) => state.getSystemConfig)
  const setSystemConfig = useStore((state) => state.setSystemConfig)
  const scanForOpenRgbDevices = useStore((state) => state.scanForOpenRgbDevices)
  const setIntro = useStore((state) => state.setIntro)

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
          await sleep(1000).then(() => {
            getDevices()
            getVirtuals()
            setScanning(sec)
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
    if (config.lifx_broadcast_address) {
      setLifxBroadcastAddress(config.lifx_broadcast_address)
    }
    if (config.lifx_discovery_timeout) {
      setLifxDiscoveryTimeout(config.lifx_discovery_timeout)
    }
  }, [config.lifx_broadcast_address, config.lifx_discovery_timeout])

  return (
    <BladeFrame
      labelStyle={{
        background: theme.palette.background.default,
        color: theme.palette.primary.main
      }}
      style={{ borderColor: theme.palette.primary.main, paddingLeft: 10 }}
      title="Global Actions"
    >
      <Stack width="100%">
        <GlobalActionBar type="indicator" />
        <div style={{ height: 10 }} />
        <DbButton
          onClick={() => togglePause()}
          icon={paused ? 'PlayArrow' : 'PauseOutlined'}
          text={paused ? 'Paused' : 'Playing'}
        />
        <Button
          color="inherit"
          variant="text"
          aria-label="scan"
          onClick={() => {
            setIntro(true)
          }}
          style={{ padding: '11px', marginLeft: '0rem', flex: 1 }}
        >
          <Box
            sx={{
              fontSize: '0.8125rem',
              lineHeight: '1.75',
              width: '100%',
              display: 'flex',
              textTransform: 'none',
              alignItems: 'center',
              '& .MuiButton-startIcon': {
                mr: 3
              }
            }}
          >
            <img
              width={50}
              height="30px"
              src={fx}
              alt="wled"
              style={{
                filter: theme.palette.mode === 'dark' ? 'invert(1) brightness(2)' : '',
                objectFit: 'cover',
                marginRight: 8,
                marginLeft: -8
              }}
            />
            Startup Assistant
          </Box>
        </Button>
        <Popover
          noIcon
          variant="text"
          color="inherit"
          style={{ padding: '11px', marginLeft: '0rem', flex: 1 }}
          wrapperStyle={{ display: 'flex' }}
          onConfirm={() => handleScanOpenRgb(true)}
          onCancel={() => handleScanOpenRgb(false)}
          text="Import Zones as Segments?"
        >
          <Box
            sx={{
              fontSize: '0.8125rem',
              lineHeight: '1.75',
              width: '100%',
              display: 'flex',
              textTransform: 'none',
              alignItems: 'center',
              '& .MuiButton-startIcon': {
                mr: 3
              }
            }}
          >
            <img
              width={24}
              height="auto"
              src={openrgbLogo}
              alt="wled"
              style={{
                filter:
                  theme.palette.mode === 'dark'
                    ? 'grayscale(100%) brightness(0) invert(1) brightness(2)'
                    : 'grayscale(100%) brightness(0) invert(0) brightness(2)',
                marginRight: 22,
                marginLeft: 4
              }}
            />
            Scan for OpenRGB devices
          </Box>
        </Popover>
        <Popover
          noIcon
          variant="text"
          color="inherit"
          disabled={scanningLifx}
          style={{ padding: '11px', marginLeft: '0rem', flex: 1 }}
          wrapperStyle={{ display: 'flex' }}
          content={
            <Stack direction={'row'} spacing={2} pl={1} pr={2} py={1}>
              <TextField
                size="small"
                label="Broadcast Address"
                value={lifxBroadcastAddress}
                onChange={(e) => setLifxBroadcastAddress(e.target.value)}
                placeholder="255.255.255.255"
                sx={{ width: 170 }}
              />
              <TextField
                size="small"
                type="number"
                label="Discovery Time"
                value={lifxDiscoveryTimeout}
                onChange={(e) => setLifxDiscoveryTimeout(Number(e.target.value))}
                placeholder="30"
                slotProps={{
                  input: {
                    endAdornment: <InputAdornment position="end">s</InputAdornment>
                  },
                  htmlInput: {
                    min: 1,
                    max: 120
                  }
                }}
                sx={{ width: 120 }}
              />
            </Stack>
          }
          onConfirm={handleScanLifx}
        >
          <Box
            sx={{
              fontSize: '0.8125rem',
              lineHeight: '1.75',
              width: '100%',
              display: 'flex',
              textTransform: 'none',
              alignItems: 'center'
            }}
          >
            {scanningLifx ? (
              <CircularProgress size={24} sx={{ mr: 2.5, ml: 0.5 }} />
            ) : (
              <Lightbulb sx={{ mr: 2.5, ml: 0.5 }} />
            )}
            {scanningLifx ? 'Scanning...' : 'Scan for LIFX devices'}
          </Box>
        </Popover>
        <Popover
          noIcon
          variant="text"
          color="inherit"
          style={{ padding: '11px', marginLeft: '0rem', flex: 1 }}
          wrapperStyle={{ display: 'flex' }}
          onConfirm={() => {
            onSystemSettingsChange('create_segments', true)
            handleScan()
          }}
          onCancel={() => {
            onSystemSettingsChange('create_segments', false)
            handleScan()
          }}
          text="Import Segments?"
        >
          <Box
            sx={{
              fontSize: 16,
              width: '100%',
              display: 'flex',
              textTransform: 'none',
              alignItems: 'center',
              '& .MuiButton-startIcon': {
                mr: 3
              }
            }}
          >
            <BladeIcon
              name="wled"
              style={{
                marginTop: -4,
                marginRight: 23,
                marginLeft: 4
              }}
            />
            <span style={{ fontSize: '0.8125rem', lineHeight: '1.75' }}>
              {scanning > -1
                ? `Scanning ${Math.round((scanning / 30) * 100)}%`
                : 'Scan for WLED devices'}
            </span>
          </Box>
        </Popover>
        <DbButton onClick={() => deleteFrontendConfig()} icon="Delete" text="Delete Client Data" />
      </Stack>
    </BladeFrame>
  )
}

export default DbGlobalActions
