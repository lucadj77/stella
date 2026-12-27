import { looksLikeAttrs, parseInlineAt, type Inline } from './markup'
import type { DocEdit } from './docEdit'
import { documentItems, insertAt, removeItem, type DocItem } from './docBlocks'

// Scrivere il testo di un titolo, di un paragrafo, di una nota o di una voce di elenco direttamente
// sulla pagina del documento. Il testo con il markup diventa un albero semplice da mostrare in un
// campo modificabile (grassetto, corsivo, sottolineato, barrato, porzioni con uno stile, e
// "gettoni" che non si rompono per icone, variabili, immagini in linea e il markup più raro), e
// l'albero torna testo con il markup quando si finisce di scrivere. Solo il blocco toccato cambia.

export const MARKS = ['**', '*', '++', '~~'] as const
export type Mark = (typeof MARKS)[number]

export type EdNode =
  | { t: 'text'; text: string }
  | { t: 'br' }
  | { t: 'mark'; mark: Mark; children: EdNode[] }
  /** [testo]{attributi}: attributi come sono scritti tra le graffe */
  | { t: 'span'; attrs: string; children: EdNode[] }
  /** Un pezzo che si sposta e si cancella intero: {spada}, ![](card:…), ==evidenziato==… */
  | { t: 'atom'; raw: string }

/** Una parte del blocco che si scrive sulla pagina: per un elenco, una voce */
export interface EditPart {
  /** Righe della parte nel testo */
  from: number
  to: number
  /** Ciò che resta com'è davanti al testo: "## ", "- ", "> ", attributi {center} */
  prefix: string
  /** Il testo con il markup, su una riga; gli a capo sono \n */
  body: string
}

const IMAGE = /!\[[^\]]*\]\([^)]*\)/g
const LIST_ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/
const LEAD_ATTRS = /^\{((?:[^{}\n]|\{[^{}\n]*\})*)\}[ \t]*/

/** Le righe di un paragrafo come una riga sola: due spazi o \ in fondo vanno a capo */
function joinBody(lines: string[]): string {
  let out = ''
  lines.forEach((l, k) => {
    if (k === lines.length - 1) out += l.trim()
    else if (/ {2,}$/.test(l) || /(^|[^\\])\\$/.test(l.trimEnd()))
      out += l.trimEnd().replace(/\\$/, '').trimStart() + '\n'
    else out += l.trim() + ' '
  })
  return out
}

/** Gli attributi del paragrafo a inizio testo ({center}, {.flavor balance}) restano nel prefisso */
function splitLead(body: string): [string, string] {
  const m = LEAD_ATTRS.exec(body)
  return m && looksLikeAttrs(m[1]) ? [m[0], body.slice(m[0].length)] : ['', body]
}

/** Le parti del blocco da scrivere sulla pagina; nessuna per i blocchi che non sono testo */
export function editParts(src: string, item: Pick<DocItem, 'from' | 'to' | 'kind'>): EditPart[] {
  const raw = src.slice(item.from, item.to)
  const lines = raw.split('\n')
  if (item.kind === 'heading') {
    const m = /^(\s{0,3}#{1,6}\s+)(.*?)(\s+#+)?\s*$/.exec(lines[0])
    if (!m) return []
    const [lead, body] = splitLead(m[2])
    return [{ from: item.from, to: item.from + lines[0].length, prefix: m[1] + lead, body }]
  }
  if (item.kind === 'paragraph') {
    const [lead, body] = splitLead(joinBody(lines))
    return [{ from: item.from, to: item.to, prefix: lead, body }]
  }
  if (item.kind === 'quote') {
    const [lead, body] = splitLead(joinBody(lines.map((l) => l.replace(/^\s{0,3}> ?/, ''))))
    return [{ from: item.from, to: item.to, prefix: '> ' + lead, body }]
  }
  if (item.kind === 'list') {
    const parts: EditPart[] = []
    let pos = item.from
    let open: { from: number; prefix: string; lines: string[]; end: number } | null = null
    const close = (): void => {
      if (!open) return
      const [lead, body] = splitLead(joinBody(open.lines))
      parts.push({ from: open.from, to: open.end, prefix: open.prefix + lead, body })
      open = null
    }
    for (const l of lines) {
      const m = LIST_ITEM.exec(l)
      if (m) {
        close()
        open = { from: pos, prefix: `${m[1]}${m[2]} `, lines: [m[3]], end: pos + l.length }
      } else if (open && l.trim()) {
        open.lines.push(l)
        open.end = pos + l.length
      }
      pos += l.length + 1
    }
    close()
    return parts
  }
  return []
}

/** Il testo con il markup come albero da mostrare nel campo */
export function markupTree(body: string): EdNode[] {
  const out: EdNode[] = []
  let last = 0
  for (const m of body.matchAll(IMAGE)) {
    out.push(...fromInline(body.slice(last, m.index), parseInlineAt(body.slice(last, m.index))))
    out.push({ t: 'atom', raw: m[0] })
    last = m.index + m[0].length
  }
  out.push(...fromInline(body.slice(last), parseInlineAt(body.slice(last))))
  return out
}

function fromInline(src: string, nodes: Inline[]): EdNode[] {
  const out: EdNode[] = []
  for (const n of nodes) {
    if (n.t === 'text') out.push({ t: 'text', text: n.text })
    else if (n.t === 'br') out.push({ t: 'br' })
    else if (n.t === 'ref') out.push({ t: 'atom', raw: n.raw })
    else if (n.at?.delim && (MARKS as readonly string[]).includes(n.at.delim))
      out.push({ t: 'mark', mark: n.at.delim as Mark, children: fromInline(src, n.children) })
    else if (n.at?.attrs)
      out.push({
        t: 'span',
        attrs: src.slice(n.at.attrs[0], n.at.attrs[1]),
        children: fromInline(src, n.children)
      })
    else if (n.at) out.push({ t: 'atom', raw: src.slice(n.at.from, n.at.to) })
    else out.push(...fromInline(src, n.children))
  }
  return out
}

/** Riunisce i testi vicini e i segni uguali vicini, toglie quelli vuoti */
function normalize(nodes: EdNode[], inside: Mark[] = []): EdNode[] {
  const out: EdNode[] = []
  for (const n of nodes) {
    let node = n
    if (node.t === 'mark') {
      // un grassetto dentro un grassetto non serve
      const children = normalize(node.children, [...inside, node.mark])
      if (inside.includes(node.mark)) {
        out.push(...children)
        continue
      }
      node = { ...node, children }
    } else if (node.t === 'span') node = { ...node, children: normalize(node.children, inside) }
    if ((node.t === 'mark' || node.t === 'span') && !node.children.length) continue
    if (node.t === 'text' && !node.text) continue
    const prev = out[out.length - 1]
    if (prev?.t === 'text' && node.t === 'text') prev.text += node.text
    else if (prev?.t === 'mark' && node.t === 'mark' && prev.mark === node.mark)
      prev.children = normalize([...prev.children, ...node.children], inside)
    else out.push(node.t === 'text' ? { ...node } : node)
  }
  return out
}

const WORD = /[\p{L}\p{N}]/u

/** Scrive il testo in modo che il markup lo legga com'è */
export function escapeText(text: string, atStart: boolean): string {
  let out = ''
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    const next = text[i + 1] ?? ''
    const prev = text[i - 1] ?? ''
    if ('\\{}[]*~^'.includes(c)) out += '\\' + c
    else if (c === '_' && !(WORD.test(prev) && WORD.test(next))) out += '\\_'
    else if (c === '<' && /^(br\b|!--)/i.test(text.slice(i + 1))) out += '\\<'
    else if ((c === '=' || c === '+') && next === c) out += '\\' + c
    else if (c === '%' && next === '%') out += '%\u200b'
    else out += c
  }
  if (atStart) {
    // a inizio riga non deve sembrare un titolo, un elenco, una nota o una linea
    if (/^(#|>|[-+](\s|$))/.test(out)) out = '\\' + out
    else if (/^\d+[.)](\s|$)/.test(out)) out = out.replace(/^(\d+)([.)])/, '$1\\$2')
  }
  return out
}

/** L'albero di nuovo come testo con il markup, su una riga (gli a capo sono <br>) */
export function treeMarkup(nodes: EdNode[]): string {
  return write(normalize(nodes), true)
}

function write(nodes: EdNode[], atStart: boolean): string {
  let out = ''
  for (const n of nodes) {
    const start = atStart && !out
    if (n.t === 'text') out += escapeText(n.text, start)
    else if (n.t === 'br') out += '<br>'
    else if (n.t === 'atom') out += n.raw
    else if (n.t === 'span') out += `[${write(n.children, false)}]{${n.attrs}}`
    else {
      const inner = write(n.children, false)
      const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(inner)!
      out += m[2] ? `${m[1]}${n.mark}${m[2]}${n.mark}${m[3]}` : inner
    }
  }
  return out
}

/** Il testo con la parte riscritta; `body` è markup su una riga, con <br> per andare a capo */
export function replacePart(src: string, part: EditPart, body: string): DocEdit {
  const line = part.prefix + body.trim()
  return {
    text: src.slice(0, part.from) + line + src.slice(part.to),
    from: part.from + line.length,
    to: part.from + line.length
  }
}

/** Il testo visibile di un albero, per sapere se una parte è vuota */
export function treeText(nodes: EdNode[]): string {
  return nodes
    .map((n) =>
      n.t === 'text' ? n.text : n.t === 'br' ? '\n' : n.t === 'atom' ? n.raw : treeText(n.children)
    )
    .join('')
}

// ——— cosa succede al testo quando si finisce di scrivere sulla pagina ———

/** Si scrive sulla pagina: il blocco (per posizione), la parte e se è appena stato aggiunto */
export interface PageEditing {
  from: number
  part: number
  /** Blocco appena aggiunto con il testo di prova: se non si scrive nulla, va via */
  fresh?: boolean
}

/** Dove mettere il cursore aprendo il campo */
export type PageCaret = 'start' | 'end' | 'all'

/** Il testo nuovo e il campo da aprire dopo, se c'è */
export interface PageEditResult {
  text: string
  next: (PageEditing & { caret: PageCaret }) | null
}

const TEXT_KINDS = new Set(['heading', 'paragraph', 'quote', 'list'])
export const isTextItem = (it: Pick<DocItem, 'kind'>): boolean => TEXT_KINDS.has(it.kind)

/** Il markup ha qualcosa da mostrare (non solo spazi e a capo) */
export const filled = (body: string): boolean => !!body.replace(/<br\s*\/?>/gi, '').trim()

function itemOf(src: string, from: number): DocItem | undefined {
  return documentItems(src).find((it) => it.from === from && it.kind !== 'box')
}

/** Toglie una parte: una voce dell'elenco (con le sue righe) o tutto il blocco */
export function removePart(src: string, item: DocItem, part: number): string {
  const parts = editParts(src, item)
  if (parts.length <= 1) return removeItem(src, item).text
  const p = parts[part]
  if (!p) return src
  const a = src.lastIndexOf('\n', p.from - 1) + 1
  const nl = src.indexOf('\n', p.to)
  if (nl < 0) return src.slice(0, a).replace(/\n$/, '')
  return src.slice(0, a) + src.slice(nl + 1)
}

/** Scrive il testo della parte; vuoto la toglie, così come un blocco nuovo lasciato com'era */
export function finishPart(src: string, ed: PageEditing, body: string | null): string {
  const it = itemOf(src, ed.from)
  if (!it) return src
  const part = editParts(src, it)[ed.part]
  if (!part) return src
  if (body === null) return ed.fresh ? removePart(src, it, ed.part) : src
  if (!filled(body)) return removePart(src, it, ed.part)
  return replacePart(src, part, body).text
}

/**
 * Invio sulla pagina: il testo prima del cursore resta nella parte, quello dopo va in un blocco
 * nuovo sotto (una voce nuova in un elenco). `sample` è il testo di prova di un blocco vuoto.
 */
export function splitPart(
  src: string,
  ed: PageEditing,
  before: string,
  after: string,
  sample: string
): PageEditResult {
  const it = itemOf(src, ed.from)
  if (!it) return { text: src, next: null }
  const parts = editParts(src, it)
  const part = parts[ed.part]
  if (!part) return { text: src, next: null }
  if (it.kind === 'list') {
    // Invio su una voce vuota chiude l'elenco: la voce va via e sotto comincia un paragrafo
    if (!filled(before) && !filled(after)) {
      const cut = removePart(src, it, ed.part)
      const rest = parts.length > 1 ? itemOf(cut, it.from) : undefined
      const at = rest ? rest.to : Math.min(it.from, cut.length)
      const e = insertAt(cut, at, sample)
      return { text: e.text, next: { from: e.from, part: 0, caret: 'all', fresh: true } }
    }
    const marker = /^\s*(?:[-*+]|\d+[.)]) /.exec(part.prefix)?.[0] ?? '- '
    const line1 = part.prefix + before.trim()
    const line2 = marker + (filled(after) ? after.trim() : sample)
    const text = src.slice(0, part.from) + line1 + '\n' + line2 + src.slice(part.to)
    return {
      text,
      next: {
        from: it.from,
        part: ed.part + 1,
        caret: filled(after) ? 'start' : 'all',
        fresh: !filled(after)
      }
    }
  }
  const lead = it.kind === 'quote' ? '> ' : ''
  if (!filled(before)) {
    // Invio all'inizio: un paragrafo nuovo sopra, il testo resta dov'era
    const e = insertAt(src, it.from, lead + sample)
    const moved = itemOf(e.text, e.to + 2)
    return {
      text: e.text,
      next: moved
        ? { from: moved.from, part: 0, caret: 'start', fresh: false }
        : { from: e.from, part: 0, caret: 'all', fresh: true }
    }
  }
  const first = replacePart(src, part, before).text
  const kept = itemOf(first, it.from)
  const e = insertAt(
    first,
    kept ? kept.to : first.length,
    lead + (filled(after) ? after.trim() : sample)
  )
  return {
    text: e.text,
    next: { from: e.from, part: 0, caret: filled(after) ? 'start' : 'all', fresh: !filled(after) }
  }
}

/** Il campo da aprire passando al testo sopra (-1) o sotto (+1) */
export function neighborPart(
  src: string,
  ed: PageEditing,
  dir: -1 | 1
): (PageEditing & { caret: PageCaret }) | null {
  const items = documentItems(src).filter((it) => it.kind !== 'box')
  const k = items.findIndex((it) => it.from === ed.from)
  if (k < 0) return null
  const it = items[k]
  const caret: PageCaret = dir < 0 ? 'end' : 'start'
  if (it.kind === 'list') {
    const n = editParts(src, it).length
    const part = ed.part + dir
    if (part >= 0 && part < n) return { from: it.from, part, caret }
  }
  for (let j = k + dir; j >= 0 && j < items.length; j += dir) {
    const other = items[j]
    if (!isTextItem(other)) return null
    const n = editParts(src, other).length
    if (n) return { from: other.from, part: dir < 0 ? n - 1 : 0, caret }
  }
  return null
}

/** Cancella su una parte vuota: la parte va via e si passa alla fine del testo sopra */
export function removeAndBack(src: string, ed: PageEditing): PageEditResult {
  const it = itemOf(src, ed.from)
  if (!it) return { text: src, next: null }
  const back = neighborPart(src, ed, -1)
  const text = removePart(src, it, ed.part)
  // il testo sopra non si sposta: le posizioni restano buone
  return { text, next: back && back.from <= it.from ? back : null }
}
