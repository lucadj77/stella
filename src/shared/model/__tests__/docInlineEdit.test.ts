import { describe, expect, it } from 'vitest'
import { documentItems } from '../docBlocks'
import { editParts, escapeText, markupTree, replacePart, treeMarkup } from '../docInlineEdit'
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
    expect(plainText(md)).toBe(text.replace('%%', '%​%'))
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
    const next = replacePart(src, p, treeMarkup(markupTree(p.body).concat({ t: 'text', text: '!' })))
    expect(next.text).toBe(src.replace('Primo\nsecondo  \nterzo', 'Primo secondo<br>terzo!'))
    expect(parseDocument(next.text).map((b) => b.kind)).toEqual(
      parseDocument(src).map((b) => b.kind)
    )
  })
})
