import { describe, expect, it } from 'vitest'
import { blankForm, formLine, LINE_KINDS, lineForm } from '../tableAutoForm'

describe('automation line forms', () => {
  it('round-trips the lines of an automation', () => {
    for (const line of [
      'on step.end "Prendi dal mercato"',
      'on round.start',
      'ask',
      'if round > 1',
      'if empty @mercato',
      'if empty @aia = 0',
      'if count @scarti >= 3',
      'if counter @punti = 10',
      'if placed @griglia < 1',
      'if placed @griglia since=turn != 1',
      'if count @griglia < 6 + {round}',
      'if count @area set=meeple > 5',
      'if empty @griglia set="Carte sponsor"',
      'if placed @griglia since=turn set=meeple != 1',
      'counter @monete -{card.costo}',
      'lock @sponsor',
      'unlock @sponsor',
      'rotate @sponsor',
      'rotate @sponsor -90',
      'raise @mercato',
      'lower @mercato',
      'lock @sponsor each',
      'rotate @sponsor -90 each',
      'lock @table each set="Carte sponsor" face=up',
      'if variant "Esperta"',
      'if variant "Mercato ridotto" = 0',
      'refill @mercato from=@produzioni face=up reshuffle=@scarti',
      'deal 2 from=@mazzo "Mano" each',
      'move @scarti to=@mazzo count=3 face=down',
      'flip @mercato face=up',
      'shuffle @mazzo',
      'shuffle @mazzo reshuffle=@scarti',
      'counter @punti -2',
      'roll @dado',
      'message "{player} ha \\"troppe\\" carte"',
      'block "Scarta"',
      'log "fatto"',
      'next step',
      'end turn',
      'end game'
    ]) {
      const f = lineForm(line)
      expect(f, line).not.toBeNull()
      expect(formLine(f!)).toBe(line)
    }
  })
  it('gives a valid line for every blank form with places filled', () => {
    for (const k of LINE_KINDS) {
      const f = { ...blankForm(k), ref: '@a', from: '@b', to: '@c', name: 'x' }
      if (k === 'if') f.subject = 'count'
      expect(lineForm(formLine(f)), `${k}: ${formLine(f)}`).not.toBeNull()
    }
  })
})
