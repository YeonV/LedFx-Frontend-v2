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
