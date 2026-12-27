import { closingBrace, looksLikeAttrs } from './markup'

// Le note del progetto si scrivono anche come testo formattato (NoteWriter): la nota, che resta
// Markdown nel file, si divide in righe con il loro tipo (titolo, voce di elenco, citazione…) e
// il testo con il markup. Ciò che l'editor semplice non sa scrivere (tabelle, commenti, righe che
// continuano con «\») resta com'è, in un blocco che non si tocca.

export type NoteLineKind = 'p' | 'h1' | 'h2' | 'note' | 'bullet' | 'number' | 'rule' | 'raw'

export interface NoteLine {
  kind: NoteLineKind
  /** Il testo con il markup, senza il segno del tipo (#, -, 1.) e senza gli attributi */
  body: string
  /** Attributi del paragrafo ({.stile center}) scritti a inizio riga, senza graffe */
  attrs?: string
  /** La riga (o le righe, per un blocco raw) com'erano nel file */
  src: string
}

const isTableLine = (l: string): boolean => /^\s*\|/.test(l)

/** Una «\» dispari a fine riga: il paragrafo continua sulla riga dopo */
const continues = (l: string): boolean => {
  const m = /\\+$/.exec(l)
  return !!m && m[0].length % 2 === 1
}

/** Una riga di testo con il suo tipo, come la legge il markup delle carte */
function textLine(line: string): NoteLine {
  let rest = line
  let attrs: string | undefined
  if (rest.startsWith('{')) {
    const close = closingBrace(rest, 0)
    if (close > 0 && looksLikeAttrs(rest.slice(1, close))) {
      attrs = rest.slice(1, close)
      rest = rest.slice(close + 1).replace(/^ +/, '')
    }
  }
  let m: RegExpMatchArray | null
  if (/^-{3,}\s*$/.test(rest)) return { kind: 'rule', body: '', attrs, src: line }
  if ((m = rest.match(/^(#{1,2}) +/)))
    return {
      kind: m[1].length === 1 ? 'h1' : 'h2',
      body: rest.slice(m[0].length),
      attrs,
      src: line
    }
  if ((m = rest.match(/^> ?/)))
    return { kind: 'note', body: rest.slice(m[0].length), attrs, src: line }
  if ((m = rest.match(/^[-*•] +/)))
    return { kind: 'bullet', body: rest.slice(m[0].length), attrs, src: line }
  if ((m = rest.match(/^\d+[.)] +/)))
    return { kind: 'number', body: rest.slice(m[0].length), attrs, src: line }
  return { kind: 'p', body: rest, attrs, src: line }
}

export function noteLines(source: string): NoteLine[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  // l'a capo finale non è una riga in più
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop()
  const out: NoteLine[] = []
  const raw = (src: string, table = false): void => {
    const prev = out[out.length - 1]
    // le righe di una tabella stanno insieme; commenti e righe che continuano restano a sé
    if (
      table &&
      prev?.kind === 'raw' &&
      isTableLine(prev.src.slice(prev.src.lastIndexOf('\n') + 1))
    )
      prev.src += '\n' + src
    else out.push({ kind: 'raw', body: '', src })
  }
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]
    if (l.trimStart().startsWith('<!--')) {
      // un commento resta intero, anche su più righe
      let j = i
      while (j < lines.length - 1 && !lines[j].includes('-->')) j++
      raw(lines.slice(i, j + 1).join('\n'))
      i = j
    } else if (isTableLine(l)) raw(l, true)
    else if (continues(l)) {
      let j = i
      while (j < lines.length - 1 && continues(lines[j])) j++
      raw(lines.slice(i, j + 1).join('\n'))
      i = j
    } else out.push(textLine(l))
  }
  return out
}

/** Il segno del tipo davanti al testo */
function prefix(line: NoteLine, n: number): string {
  switch (line.kind) {
    case 'h1':
      return '# '
    case 'h2':
      return '## '
    case 'note':
      return '> '
    case 'bullet':
      return '- '
    case 'number':
      return `${n}. `
    default:
      return ''
  }
}

/** Le righe di nuovo come testo della nota; i numeri degli elenchi si rifanno in ordine */
export function noteSource(lines: NoteLine[]): string {
  let n = 0
  return lines
    .map((l) => {
      n = l.kind === 'number' ? n + 1 : 0
      if (l.kind === 'raw') return l.src
      if (l.kind === 'rule') return l.src || '---'
      // il testo arriva da treeMarkup, che protegge già #, >, - e i numeri a inizio riga
      const body = l.kind === 'p' && /^• /.test(l.body) ? '\\' + l.body : l.body
      return (l.attrs ? `{${l.attrs}} ` : '') + prefix(l, n) + body
    })
    .join('\n')
}
