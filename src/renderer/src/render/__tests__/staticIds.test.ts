import { it, expect } from 'vitest'
import { uniqueSvgIds } from '../staticIds'
it('rinomina gli id e i riferimenti', () => {
  const h = '<svg><mask id="m:R0:"></mask><rect mask="url(#m:R0:)"/><use href="#m:R0:"/></svg>'
  const a = uniqueSvgIds(h),
    b = uniqueSvgIds(h)
  expect(a).not.toBe(b)
  expect(a).toMatch(/id="m:R0:-s\d+"/)
  expect(a).toMatch(/url\(#m:R0:-s\d+\)/)
  expect(a).toMatch(/href="#m:R0:-s\d+"/)
})
