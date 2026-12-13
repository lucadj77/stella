import { looksLikeAttrs, parseInlineAt, type Inline } from './markup'
import type { DocEdit } from './docEdit'
import type { DocItem } from './docBlocks'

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
const LEAD_ATTRS = /^\{([^{}\n]*)\}[ \t]*/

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
    else if (c === '%' && next === '%') out += '%​'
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
