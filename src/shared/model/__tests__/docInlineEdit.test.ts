import { describe, expect, it } from 'vitest'
import { documentItems } from '../docBlocks'
import {
  editParts,
  escapeText,
  finishPart,
  markupTree,
  neighborPart,
  removeAndBack,
  replacePart,
  splitPart,
  treeMarkup
} from '../docInlineEdit'
import { parseDocument } from '../document'
import { plainText } from '../markup'

const round = (s: string): string => treeMarkup(markupTree(s))

describe('testo scritto sulla pagina', () => {
  it('il markup torna uguale', () => {
    for (const s of [
      'Testo **grassetto** e *corsivo*, ++sotto++ e ~~barrato~~.',
      'Paga {oro} e {spada*2 tint=red} per [attaccare]{.keyword}.',
      'Con ![Il mago](card:Eroi/nome=Mago?height=8) in linea',
      '==evidenziato== e x^2^ e _non va a capo_',
      'Un **grassetto con *corsivo* dentro**',
      'A capo<br>qui',
      'nome_file e 3 \\* 4'
    ])
      expect(round(s)).toBe(s)
  })

  it('icone, variabili e immagini sono gettoni interi', () => {
    const tree = markupTree('Paga {oro} ![](a.png) ==x==')
    expect(tree.filter((n) => n.t === 'atom').map((n) => n.t === 'atom' && n.raw)).toEqual([
      '{oro}',
      '![](a.png)',
      '==x=='
    ])
  })

  it('il testo scritto a mano non diventa markup', () => {
    const text = '# no, [x]{y} *a* 50% e %% due << <br> _a_'
    const md = escapeText(text, true)
    expect(plainText(md)).toBe(text.replace('%%', '%\u200b%'))
    expect(escapeText('- voce', true)).toBe('\\- voce')
    expect(escapeText('1. primo', true)).toBe('1\\. primo')
    expect(escapeText('- voce', false)).toBe('- voce')
  })

  it('gli spazi restano fuori dai segni, i segni vicini si uniscono', () => {
    expect(
      treeMarkup([
        { t: 'text', text: 'a' },
        { t: 'mark', mark: '**', children: [{ t: 'text', text: ' b ' }] },
        { t: 'mark', mark: '**', children: [{ t: 'text', text: 'c' }] },
        { t: 'mark', mark: '*', children: [] }
      ])
    ).toBe('a **b c**')
  })
})

describe('parti da scrivere di un blocco', () => {
  const src = [
    '## {center} Titolo',
    '',
    '{.flavor} Primo',
    'secondo  ',
    'terzo',
    '',
    '> Nota',
    '> lunga',
    '',
    '- uno',
    '  continua',
    '  - due',
    '3. tre'
  ].join('\n')
  const items = documentItems(src)

  it('titolo, paragrafo e nota tengono prefisso e attributi', () => {
    const [h] = editParts(src, items[0])
    expect(h.prefix).toBe('## {center} ')
    expect(h.body).toBe('Titolo')
    const [p] = editParts(src, items[1])
    expect(p.prefix).toBe('{.flavor} ')
    expect(p.body).toBe('Primo secondo\nterzo')
    const [q] = editParts(src, items[2])
    expect(q.prefix).toBe('> ')
    expect(q.body).toBe('Nota lunga')
  })

  it('le voci di un elenco', () => {
    const parts = editParts(src, items[3])
    expect(parts.map((p) => [p.prefix, p.body])).toEqual([
      ['- ', 'uno continua'],
      ['  - ', 'due'],
      ['3. ', 'tre']
    ])
    const next = replacePart(src, parts[1], 'DUE **bis**').text
    expect(next).toContain('- uno\n  continua\n  - DUE **bis**\n3. tre')
  })

  it('riscrivere un paragrafo cambia solo le sue righe', () => {
    const [p] = editParts(src, items[1])
    const next = replacePart(
      src,
      p,
      treeMarkup(markupTree(p.body).concat({ t: 'text', text: '!' }))
    )
    expect(next.text).toBe(src.replace('Primo\nsecondo  \nterzo', 'Primo secondo<br>terzo!'))
    expect(parseDocument(next.text).map((b) => b.kind)).toEqual(
      parseDocument(src).map((b) => b.kind)
    )
  })
})

describe('fine della scrittura sulla pagina', () => {
  const src = '# Titolo\n\nUno due\n\n- a\n- b\n\nFine'
  const items = documentItems(src)

  it('Invio divide il paragrafo', () => {
    const r = splitPart(src, { from: items[1].from, part: 0 }, 'Uno', 'due', 'Nuovo')
    expect(r.text).toBe('# Titolo\n\nUno\n\ndue\n\n- a\n- b\n\nFine')
    expect(r.next).toMatchObject({ from: r.text.indexOf('due'), caret: 'start', fresh: false })
  })

  it('Invio in fondo aggiunge un paragrafo di prova, che va via se non si scrive', () => {
    const r = splitPart(src, { from: items[0].from, part: 0 }, 'Titolo', '', 'Nuovo')
    expect(r.text).toBe('# Titolo\n\nNuovo\n\nUno due\n\n- a\n- b\n\nFine')
    expect(r.next).toMatchObject({ caret: 'all', fresh: true })
    expect(finishPart(r.text, r.next!, null)).toBe(src)
  })

  it("Invio in un elenco aggiunge una voce; su una voce vuota chiude l'elenco", () => {
    const list = items[2]
    const r = splitPart(src, { from: list.from, part: 1 }, 'b', '', 'voce')
    expect(r.text).toContain('- a\n- b\n- voce\n\nFine')
    expect(r.next).toMatchObject({ from: list.from, part: 2, fresh: true })
    const end = splitPart(r.text, r.next!, '', '', 'Testo')
    expect(end.text).toContain('- a\n- b\n\nTesto\n\nFine')
  })

  it('cancellare una parte vuota torna al testo sopra', () => {
    const r = removeAndBack(src, { from: items[2].from, part: 1 })
    expect(r.text).toContain('- a\n\nFine')
    expect(r.next).toMatchObject({ from: items[2].from, part: 0, caret: 'end' })
    const p = removeAndBack(src, { from: items[1].from, part: 0 })
    expect(p.text).toBe('# Titolo\n\n- a\n- b\n\nFine')
    expect(p.next).toMatchObject({ from: 0, part: 0 })
  })

  it('su e giù tra i testi', () => {
    expect(neighborPart(src, { from: items[2].from, part: 0 }, -1)).toMatchObject({
      from: items[1].from,
      caret: 'end'
    })
    expect(neighborPart(src, { from: items[2].from, part: 0 }, 1)).toMatchObject({
      from: items[2].from,
      part: 1
    })
  })

  it('un testo svuotato toglie il blocco', () => {
    expect(finishPart(src, { from: items[1].from, part: 0 }, '  ')).toBe(
      '# Titolo\n\n- a\n- b\n\nFine'
    )
  })
})
