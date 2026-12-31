import { describe, expect, it } from 'vitest'
import { physicalRecord, type PhysicalInput } from '../playtestPhysical'
import { playedMinutes, playtestJsonl, playtestMarkdown, tableRecordFromJsonl } from '../playtest'
import { compareEntries, compareTables } from '../playtestCompare'
import type { PlaytestData } from '../playtestData'

const data = (cost: string): PlaytestData => ({
  Cards: {
    headers: ['name', 'cost'],
    rows: [
      ['Fox', cost],
      ['Owl', '2']
    ],
    names: ['Fox', 'Owl']
  }
})
const input = (over: Partial<PhysicalInput> = {}): PhysicalInput => ({
  when: new Date(2026, 11, 30, 21, 15),
  minutes: 45,
  players: [
    { name: 'Anna', score: 12 },
    { name: 'Bruno', score: 17 },
    { name: '', score: null }
  ],
  first: 1,
  rounds: 6,
  goal: 'Does the market empty too fast with three players?',
  worked: 'The draft\n- turns are quick\n- nobody asked about icons',
  problems: 'Fox | too cheap',
  changes: '',
  ...over
})

describe('physical playtest', () => {
  it('builds a record the table tools read back', () => {
    const { name, record } = physicalRecord('Marvels', input(), data('1'), [], 'en')
    expect(name).toBe('2026-12-30 21.15 Marvels real table')
    const back = tableRecordFromJsonl(playtestJsonl(record, 'Stella'))
    expect(back?.physical?.minutes).toBe(45)
    expect(back?.goal).toMatch(/market/)
    expect(back?.scores?.totals).toEqual([12, 17, 0])
    expect(back?.scores?.players).toEqual(['Anna', 'Bruno', '3'])
    expect(playedMinutes(back!)).toBe(45)
    expect(back?.physical?.changes).toBeUndefined()
  })

  it('writes a summary with the notes and without moves', () => {
    const { name, record } = physicalRecord('Marvels', input(), data('1'), [], 'en')
    const md = playtestMarkdown(record, `${name}.jsonl`, 'en')
    expect(md).toContain('played at a real table')
    expect(md).toContain('(45 minutes)')
    expect(md).toContain('Bruno went first. 6 rounds played.')
    expect(md).toContain('## Goal of the session')
    expect(md).toContain(
      '## What worked\n\nThe draft\n\n- turns are quick\n- nobody asked about icons\n'
    )
    expect(md).toContain('Fox \\| too cheap')
    expect(md).not.toContain('## Changes to try')
    expect(md).not.toContain('## Moves')
    expect(md).toContain('| Points | 12 | 17 | – |')
  })

  it('says what changed in the data since the previous game of the same table', () => {
    const one = physicalRecord('Marvels', input(), data('1'), [], 'it')
    const logs = [{ name: one.name, text: playtestJsonl(one.record, 'Stella') }]
    const two = physicalRecord(
      'Marvels',
      input({ when: new Date(2026, 11, 31, 18, 0) }),
      data('3'),
      logs,
      'it'
    )
    expect(two.record.dataChanges?.since).toBe(one.name)
    expect(two.record.dataChanges?.changes[0].fields).toEqual([
      { column: 'cost', from: '1', to: '3' }
    ])
    expect(playtestMarkdown(two.record, 'x.jsonl', 'it')).toContain(
      'Cambi ai dati dalla partita precedente'
    )
    // stesso minuto: il secondo non copre il primo
    const again = physicalRecord('Marvels', input(), data('1'), logs, 'it')
    expect(again.name).toBe(`${one.name} (2)`)
  })

  it('joins the comparison of its table', () => {
    const one = physicalRecord('Marvels', input({ table: 'Marvels' }), data('1'), [], 'en')
    const logs = [{ name: one.name, text: playtestJsonl(one.record, 'Stella') }]
    expect(compareTables(logs)).toEqual({ Marvels: 1 })
    const [e] = compareEntries(logs, 'Marvels')
    expect(e.minutes).toBe(45)
    expect(e.winners).toEqual([1])
    expect(e.first).toBe(1)
  })
})
