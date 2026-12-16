import { describe, expect, it } from 'vitest'
import { createHash } from 'crypto'
import { md5Hex } from '../md5'

describe('md5Hex', () => {
  it('matches Node for several lengths', () => {
    for (const n of [0, 1, 55, 56, 63, 64, 65, 1000, 100_003]) {
      const data = new Uint8Array(n)
      for (let i = 0; i < n; i++) data[i] = (i * 31 + 7) & 255
      expect(md5Hex(data)).toBe(createHash('md5').update(data).digest('hex'))
    }
  })
})
