import { Button, Fab, TextField, Popover, Select, MenuItem, Stack } from '@mui/material'
import { Check, Close } from '@mui/icons-material'
import { useState, useEffect, CSSProperties } from 'react'
import BladeIcon from '../../components/Icons/BladeIcon/BladeIcon'
import useStore from '../../store/useStore'
import { useWebSocket } from '../../utils/Websocket/WebSocketProvider'
import { microphoneConstraints, toPcm16Base64 } from '../../utils/webAudio'

const getMedia = async (deviceId: string | null) => {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices()
    const audio = microphoneConstraints(deviceId, devices)
    return await navigator.mediaDevices.getUserMedia({ audio, video: false })
  } catch (err) {
    console.error('Error getting media stream:', err)
    return null
  }
}

const Webaudio = ({ style }: { style: CSSProperties }) => {
  const {
    webAud,
    setWebAud,
    webAudName,
    setWebAudName,
    getSchemas,
    clientDevice,
    setClientDevices
  } = useStore()
  const { send, isConnected } = useWebSocket()

  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null)
  const webAudTypes = [
    {
      label: 'WebSocket v2',
      value: 'audio_stream_data_v2',
      description: '16-bit, base64 - Best balance of quality & efficiency'
    },
    {
      label: 'WebSocket v1',
      value: 'audio_stream_data',
      description: '32-bit, JSON - Highest quality, more bandwidth'
    }
  ]
  const [webAudType, setWebAudType] = useState(webAudTypes[0].value)

  useEffect(() => {
    if (!webAud || !isConnected) {
      return
    }

    let audioContext: AudioContext | null = null
    let stream: MediaStream | null = null
    let scriptNode: ScriptProcessorNode | null = null

    let stopped = false

    const startStreaming = async () => {
      const microphone = await getMedia(clientDevice)
      if (stopped) {
        // Stopped or changed while the browser asked for permission.
        microphone?.getTracks().forEach((track) => track.stop())
        return
      }
      if (!microphone) {
        setWebAud(false)
        return
      }
      stream = microphone
      // The browser tells the names of the microphones only after the permission.
      setClientDevices(await navigator.mediaDevices.enumerateDevices())
      if (stopped) return

      audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const source = audioContext.createMediaStreamSource(stream)
      scriptNode = audioContext.createScriptProcessor(1024, 1, 1)

      send({
        data: {},
        client: webAudName,
        id: 8499,
        type: 'audio_stream_start'
      })
      send({
        data: { sampleRate: audioContext.sampleRate },
        client: webAudName,
        id: 8000,
        type: 'audio_stream_config'
      })

      scriptNode.onaudioprocess = (e) => {
        if (stopped) return
        const samples = e.inputBuffer.getChannelData(0)
        send({
          data:
            webAudType === 'audio_stream_data_v2' ? toPcm16Base64(samples) : Array.from(samples),
          client: webAudName,
          id: 8000,
          type: webAudType
        })
      }
      source.connect(scriptNode)
      scriptNode.connect(audioContext.destination)
    }

    startStreaming()

    return () => {
      stopped = true
      send({
        client: webAudName,
        id: 8200,
        type: 'audio_stream_stop'
      })
      stream?.getTracks().forEach((track) => track.stop())
      if (audioContext?.state !== 'closed') {
        audioContext?.close()
      }
      getSchemas()
    }
  }, [
    webAud,
    isConnected,
    clientDevice,
    webAudName,
    webAudType,
    send,
    setWebAud,
    setClientDevices,
    getSchemas
  ])

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }
  const open = Boolean(anchorEl)
  const id = open ? 'simple-popover' : undefined

  const handleStartClick = () => {
    setAnchorEl(null)
    setWebAud(true)
  }

  const handleStopClick = () => {
    setWebAud(false)
  }

  return (
    <>
      <Fab
        aria-describedby={id}
        size="large"
        color={webAud ? 'inherit' : 'secondary'}
        onClick={webAud ? handleStopClick : handleClick}
        data-webaud={webAud}
        style={style}
      >
        {!webAud ? (
          <>
            <BladeIcon
              name="mdi:wifi"
              colorIndicator={webAud}
              style={{
                position: 'relative',
                transform: 'scale(0.8) translate(20%,-30%)'
              }}
            />
            <BladeIcon
              name="mdi:microphone"
              colorIndicator={webAud}
              style={{
                position: 'absolute',
                transform: 'scale(0.7) translate(-20%,50%)'
              }}
            />
          </>
        ) : (
          <BladeIcon name="mdi:stop" colorIndicator={webAud} style={{ position: 'relative' }} />
        )}
      </Fab>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'center',
          horizontal: 'left'
        }}
        transformOrigin={{
          vertical: 'center',
          horizontal: 'right'
        }}
      >
        <Stack spacing={2} sx={{ p: 2 }}>
          <TextField
            id="client-name"
            label="Client Name"
            value={webAudName}
            onChange={(e) => setWebAudName(e.target.value)}
            variant="outlined"
          />
          <Select
            value={webAudType}
            variant="outlined"
            onChange={(e) => setWebAudType(e.target.value)}
          >
            {webAudTypes.map((type) => (
              <MenuItem key={type.value} value={type.value}>
                <div>
                  <div style={{ fontWeight: 'bold' }}>{type.label}</div>
                  <div style={{ fontSize: '0.8em', color: 'text.secondary', opacity: 0.7 }}>
                    {type.description}
                  </div>
                </div>
              </MenuItem>
            ))}
          </Select>
          <Stack direction="row" spacing={2} justifyContent="space-between">
            <Button aria-describedby={id} variant="contained" color="primary" onClick={handleClose}>
              <Close />
            </Button>
            <Button
              aria-describedby={id}
              variant="contained"
              color="primary"
              onClick={handleStartClick}
            >
              <Check />
            </Button>
          </Stack>
        </Stack>
      </Popover>
    </>
  )
}

export default Webaudio
