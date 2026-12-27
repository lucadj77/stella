import { describe, expect, it } from 'vitest'
import { pdfHasFades } from '../pdfFades'

const bytes = (s: string): Uint8Array => new TextEncoder().encode(s)

describe('pdfHasFades', () => {
  it('finds a soft mask in a graphics state', () => {
    expect(pdfHasFades(bytes('<< /SMask << /Type /Mask /S /Alpha /G 5 0 R >> >>'))).toBe(true)
  })
  it('an image alpha channel or no mask is not a fade', () => {
    expect(pdfHasFades(bytes('<< /Subtype /Image /SMask 7 0 R >> /SMask /None'))).toBe(false)
    expect(pdfHasFades(bytes('/Type /Ma'))).toBe(false)
  })
})
