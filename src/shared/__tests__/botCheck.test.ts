import { describe, expect, it } from 'vitest'
import { botProblems } from '../botCheck'

const table = {
  name: 'T',
  text: [
    'players 2',
    'turns first=1',
    'step "Take"',
    'step "Play"',
    'area common "Market"',
    'deck Items 0,30 name=items',
    'grid market 40,0 2x3 cell=Items gap=2 snap',
    'button "End" 0,0 run=finish'
  ].join('\n')
}

describe('botProblems', () => {
  it('finds missing tables, steps, places and buttons', () => {
    const text = [
      'bot "B" table="T","Nope"',
      'rule "a" step "Take"',
      '  take 1 from=@market best=cost',
      'rule "b" step "Draw"',
      '  take 1 from=@shop',
      '  press "Stop"',
      '  frobnicate'
    ].join('\n')
    const p = botProblems(text, 'B', [table])
    const msgs = p.map((x) => `${x.line}: ${x.problem}`)
    expect(msgs).toContain('1: table "Nope" not found in the project')
    expect(msgs.some((m) => m.startsWith('4: step "Draw"'))).toBe(true)
    expect(msgs.some((m) => m.startsWith('5: place "@shop"'))).toBe(true)
    expect(msgs.some((m) => m.startsWith('6: button "Stop"'))).toBe(true)
    expect(msgs.some((m) => m.startsWith('7: line not understood'))).toBe(true)
    expect(msgs.some((m) => m.startsWith('3:'))).toBe(false)
  })
})
