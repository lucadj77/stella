import { describe, expect, it } from 'vitest'
import { widthClass } from '../shell/useWidthClass'

describe('widthClass', () => {
  it('ampia da 1080 punti', () => {
    expect(widthClass(1440)).toBe('wide')
    expect(widthClass(1180)).toBe('wide')
    expect(widthClass(1080)).toBe('wide')
  })
  it('media fra 700 e 1079', () => {
    expect(widthClass(1079)).toBe('medium')
    expect(widthClass(820)).toBe('medium')
    expect(widthClass(700)).toBe('medium')
  })
  it('stretta sotto 700', () => {
    expect(widthClass(699)).toBe('narrow')
    expect(widthClass(393)).toBe('narrow')
  })
})
