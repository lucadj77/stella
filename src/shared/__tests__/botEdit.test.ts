import { describe, expect, it } from 'vitest'
import { parseBot } from '../tableBot'
import {
  botOutline,
  headerForm,
  headerLine,
  insertBotLines,
  moveForm,
  moveLine,
  newBotText,
  recipeLine,
  BOT_RECIPES,
  removeBotLines,
  ruleForm,
  ruleLine,
  setBotLine
} from '../botEdit'

const TEXT = [
  '# un bot',
  'bot "Prudente" table="Rising Stars" pick=order wait=1',
  '',
  'rule "Prende una fila" step "Prendi dal mercato"',
  '  either',
  '    take line from=@mercato best=SUM(line.punti)   # la più alta',
  '    take line from=@mercato least=SUM(line.punti)',
  '',
  'rule "Gioca" step "Gioca una produzione" again',
  '  if hand > 0',
  '  play 1 from=hand least=mancanti best=punti to=@griglia cell=best=score',
  '',
  'calc mancanti = MAX(0; {card.nD})'
].join('\n')

describe('bot outline and line edits', () => {
  it('finds header, rules, items and calcs with their lines', () => {
    const o = botOutline(TEXT)
    expect(o.header?.line).toBe(1)
    expect(o.rules.map((r) => [r.line, r.end])).toEqual([
      [3, 6],
      [8, 10]
    ])
    expect(o.rules[0].items[0].kind).toBe('group')
    expect(o.rules[0].items[0].children?.map((c) => c.line)).toEqual([5, 6])
    expect(o.rules[1].items.map((x) => x.kind)).toEqual(['if', 'move'])
    expect(o.calcs[0].line).toBe(12)
  })

  it('changes a line keeping indent and comment', () => {
    const t = setBotLine(TEXT, 5, 'take line from=@mercato median=SUM(line.punti)')
    expect(t.split('\n')[5]).toBe(
      '    take line from=@mercato median=SUM(line.punti)   # la più alta'
    )
    expect(removeBotLines(insertBotLines(TEXT, 10, ['  pass']), 11).split('\n')).toEqual(
      TEXT.split('\n')
    )
  })

  it('reads and writes header and rule lines', () => {
    const h = headerForm(
      'bot "Prudente" table="Rising Stars", "Altro" pick=choose confirm wait=2',
      'x'
    )
    expect(h).toEqual({
      name: 'Prudente',
      tables: ['Rising Stars', 'Altro'],
      pick: 'choose',
      confirm: true,
      wait: 2
    })
    expect(headerLine(h)).toBe(
      'bot "Prudente" table="Rising Stars", "Altro" pick=choose confirm wait=2'
    )
    const r = ruleForm('rule "Gioca" step "Gioca una produzione" weight=2 again')
    expect(r).toEqual({ label: 'Gioca', step: 'Gioca una produzione', weight: 2, again: true })
    expect(ruleLine(r)).toBe('rule "Gioca" step "Gioca una produzione" weight=2 again')
  })

  it('splits a move into parts and writes it back', () => {
    const lines = [
      'play 1 from=hand least=mancanti best=punti to=@griglia cell=best=score',
      'take line from=@mercato best=SUM(line.punti)',
      'flip 1 @griglia set=produzioni face=down where=mancanti=0 best=punti',
      'move each from=@this to=@griglia set=produzioni face=up where=serve_star>0 least=mancanti else to=@griglia cell=empty',
      'discard from=hand keep=5 least=punti to=@scarti',
      'discard =MAX(0; {card.nD} - COUNT(on, tipo=drammatico)) from=hand attore=drammatico to=@scarti',
      'press "Fine"',
      'pass'
    ]
    for (const l of lines) {
      const f = moveForm(l)
      expect(f, l).not.toBeNull()
      expect(moveLine(f!)).toBe(l)
    }
    const f = moveForm(lines[3])!
    expect(f.dst.filters).toBe('set=produzioni face=up')
    expect(f.dst.crits).toEqual([
      { kind: 'where', expr: 'serve_star>0' },
      { kind: 'least', expr: 'mancanti' }
    ])
    expect(f.alt?.cell).toBe('empty')
  })

  it('skeleton and ready moves are valid profile lines', () => {
    const text = newBotText(
      'B',
      'T',
      ['a comment'],
      [
        { name: 'Take', comment: 'what to take' },
        { name: 'Play', comment: 'what to play' }
      ]
    )
    const o = botOutline(text)
    expect(o.rules.map((r) => ruleForm(r.text).step)).toEqual(['Take', 'Play'])
    expect(parseBot(text).bad).toEqual([])
    const lines = BOT_RECIPES.map((kind) =>
      recipeLine({ kind, from: '@market', field: 'cost', to: '', keep: '5', button: 'End' })
    )
    expect(lines).toContain('take 1 from=@market best=cost')
    expect(lines).toContain('discard from=hand keep=5 to=@table')
    const withMoves = text + '\nrule "All"\n' + lines.map((l) => '  ' + l).join('\n') + '\n'
    const p = parseBot(withMoves)
    expect(p.bad).toEqual([])
    expect(p.rules.at(-1)?.moves.length).toBe(lines.length)
    for (const l of lines) expect(moveForm(l), l).not.toBeNull()
  })
})
