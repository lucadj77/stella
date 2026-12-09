import { describe, expect, it } from 'vitest'
import { tableBadLines } from '../start'

describe('tableBadLines', () => {
  const text = [
    'players 2-4',
    'area player "Aia"',
    'when players = 3',
    '  grid aia 184.5,127.2 3x4 cell=animali gap=3 snap',
    'when players = 4',
    '  grid aia 245.5,128.8 3x3 cell=animali gap=3 snap',
    'when players = 2',
    '  grid aia 184.7,127.9 4x4 cell=animali gap=3 snap',
    ''
  ].join('\n')
  it('the same grid in different when blocks is understood', () => {
    expect(tableBadLines(text)).toEqual([])
  })
  it('a real mistake inside a when block is still reported', () => {
    expect(tableBadLines(text.replace('3x3 cell=', '3x3 cellx='))).toEqual([6])
  })
})
