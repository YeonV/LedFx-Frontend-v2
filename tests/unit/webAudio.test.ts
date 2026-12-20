import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toPcm16Base64 } from '../../src/utils/webAudio.ts'

const decode = (text: string): number[] => {
  const bytes = Buffer.from(text, 'base64')
  return Array.from({ length: bytes.length / 2 }, (_, i) => bytes.readInt16LE(i * 2))
}

test('sends 16-bit little-endian samples', () => {
  const samples = Float32Array.of(0, 0.5, -0.5, 1, -1)
  assert.deepEqual(decode(toPcm16Base64(samples)), [0, 16384, -16383, 32767, -32767])
})

test('clips a sample that is too loud instead of wrapping it', () => {
  assert.deepEqual(decode(toPcm16Base64(Float32Array.of(1.2, -3))), [32767, -32767])
})

test('sends a whole buffer of 1024 samples', () => {
  assert.equal(decode(toPcm16Base64(new Float32Array(1024))).length, 1024)
})
