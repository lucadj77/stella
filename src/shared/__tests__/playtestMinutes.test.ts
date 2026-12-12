import { describe, expect, it } from 'vitest'
import { playedMinutes, type PlaytestRecord } from '../playtest'

const at = (min: number): string =>
  new Date(Date.UTC(2026, 11, 12, 9, 0) + min * 60000).toISOString()
const rec = (times: number[], end: number, breaks?: [number, number][]): PlaytestRecord => ({
  game: 'g',
  started: at(0),
  ended: at(end),
  actions: times.map(
    (t, i) => ({ n: i + 1, time: at(t), action: 'move' }) as PlaytestRecord['actions'][number]
  ),
  names: {},
  hands: {},
  ...(breaks ? { breaks: breaks.map(([a, b]) => ({ from: at(a), to: at(b) })) } : {})
})

describe('playedMinutes', () => {
  it('counts the whole game when there are no pauses', () => {
    expect(playedMinutes(rec([5, 10, 20], 25))).toBe(25)
  })
  it('leaves out a pause between saving and resuming', () => {
    // salvata al minuto 20, ripresa al 140: quattro minuti di gioco dopo
    expect(playedMinutes(rec([5, 20, 141, 144], 144, [[20, 140]]))).toBe(24)
  })
  it('leaves out a long silence in older records without pauses', () => {
    expect(playedMinutes(rec([5, 20, 200, 210], 210))).toBe(30)
  })
})
