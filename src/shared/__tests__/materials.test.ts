import { describe, expect, it } from 'vitest'
import { freeName, keepNamed } from '../materials'

describe('saved boxes and promotional images', () => {
  it('finds the first free name', () => {
    expect(freeName([], 'Box')).toBe('Box')
    expect(freeName(['box', 'Box 2'], 'Box')).toBe('Box 3')
  })
  it('adds a new one at the end, with a number when the name is taken', () => {
    const list = [{ name: 'Box', v: 1 }]
    expect(keepNamed(list, null, { name: 'Box', v: 2 })).toEqual([
      { name: 'Box', v: 1 },
      { name: 'Box 2', v: 2 }
    ])
    expect(keepNamed(undefined, null, { name: 'Band', v: 1 })).toEqual([{ name: 'Band', v: 1 }])
  })
  it('replaces the one that was there, in its place, also when renamed', () => {
    const list = [
      { name: 'A', v: 1 },
      { name: 'B', v: 2 }
    ]
    expect(keepNamed(list, 'A', { name: 'A', v: 9 })).toEqual([
      { name: 'A', v: 9 },
      { name: 'B', v: 2 }
    ])
    expect(keepNamed(list, 'A', { name: 'B', v: 9 })[0].name).toBe('B 2')
    expect(keepNamed(list, 'A', { name: ' ', v: 9 })[0].name).toBe('A')
  })
})
