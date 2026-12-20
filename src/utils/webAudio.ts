/**
 * The samples as LedFx reads them in an `audio_stream_data_v2` message: base64 of signed 16-bit
 * little-endian numbers.
 */
export const toPcm16Base64 = (samples: Float32Array): string => {
  const pcm = new DataView(new ArrayBuffer(samples.length * 2))
  samples.forEach((sample, i) => {
    // A loud microphone goes past 1.0, which would wrap around to a negative number.
    const clamped = Math.max(-1, Math.min(1, sample))
    pcm.setInt16(i * 2, Math.round(clamped * 32767), true)
  })
  return btoa(String.fromCharCode(...new Uint8Array(pcm.buffer)))
}

/**
 * What to ask the browser for: the chosen microphone while it is plugged in, else the default one,
 * without the processing that is made for speech. Chrome turns that on by default, and it takes
 * music for noise.
 */
export const microphoneConstraints = (
  deviceId: string | null,
  devices: Pick<MediaDeviceInfo, 'deviceId' | 'kind'>[]
): MediaTrackConstraints => {
  const constraints = {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false
  }
  const found = devices.some((d) => d.kind === 'audioinput' && d.deviceId === deviceId)
  return deviceId && found ? { ...constraints, deviceId: { exact: deviceId } } : constraints
}
