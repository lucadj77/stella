import { describe, expect, it } from 'vitest'
import { FaceBitmaps, type BakedFace } from '../faceBitmaps'

const face = (url: string): BakedFace => ({ url, w: 63, h: 88, m: 0.4, res: 6 })

describe('FaceBitmaps', () => {
  it('draws live the first faces asked and leaves a blank for the rest of a burst', () => {
    const s = new FaceBitmaps()
    for (let i = 1; i <= 6; i++) s.want(`card:A/${i}`)
    // poche in attesa: dal vivo (null); tante: riquadro vuoto (undefined)
    expect(s.get('card:A/1')).toBeNull()
    expect(s.get('card:A/4')).toBeNull()
    expect(s.get('card:A/5')).toBeUndefined()
    expect(s.next()).toBe('card:A/1\ncard:A/2\ncard:A/3')
    s.done('card:A/1', face('blob:1'))
    expect(s.get('card:A/1')?.url).toBe('blob:1')
    expect(s.next()).toBe('card:A/2\ncard:A/3\ncard:A/4')
  })

  it('asks for a face once and tells the listeners when it is ready', () => {
    const s = new FaceBitmaps()
    let told = 0
    s.subscribe(() => told++)
    s.want('card:A/1')
    s.want('card:A/1')
    expect(told).toBe(1)
    s.done('card:A/1', null)
    expect(told).toBe(2)
    // non riuscita: resta dal vivo e non si richiede
    expect(s.get('card:A/1')).toBeNull()
    s.want('card:A/1')
    expect(s.next()).toBe('')
  })

  it('prepares the faces for later one at a time, after the ones on the table', () => {
    const s = new FaceBitmaps()
    s.prepare(['card:A/1', 'card:A/2', 'card:A/1'])
    expect(s.next()).toBe('~card:A/1')
    s.want('card:A/2')
    expect(s.next()).toBe('card:A/2')
    s.done('card:A/2', face('blob:2'))
    expect(s.next()).toBe('~card:A/1')
    s.done('card:A/1', face('blob:1'))
    expect(s.next()).toBe('')
    s.prepare(['card:A/1'])
    expect(s.next()).toBe('')
  })

  it('gives equal backs of a set the same key', () => {
    const s = new FaceBitmaps()
    s.backs = new Map([['A', [1, 1, 3]]])
    expect(s.keyOf({ set: 'A', row: 2 }, false)).toBe(s.keyOf({ set: 'A', row: 1 }, false))
    expect(s.keyOf({ set: 'A', row: 3 }, false)).not.toBe(s.keyOf({ set: 'A', row: 1 }, false))
    expect(s.keyOf({ set: 'A', row: 2 }, true)).not.toBe(s.keyOf({ set: 'A', row: 1 }, true))
    // un set che non si conosce: ogni riga il suo retro
    expect(s.keyOf({ set: 'B', row: 2 }, false)).not.toBe(s.keyOf({ set: 'B', row: 1 }, false))
  })
})
