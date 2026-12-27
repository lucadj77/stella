import { isValidVariableName } from './variables'
import { looksLikeAttrs } from './markup'
import { markupTree, treeMarkup, type EdNode } from './docInlineEdit'

// Il testo di una carta (o di un livello di testo del template) nel pannello di scrittura: è
// fatto di righe, e ogni riga può cominciare con gli attributi del paragrafo ({.flavor center}) e
// con il segno di un titolo, di una nota o di un elenco ("# ", "> ", "- ", "1. "). Quella parte
// iniziale resta com'è scritta, e così il "\" in fondo che continua il paragrafo: nel pannello si
// scrive solo il testo della riga, con il grassetto, gli stili e i gettoni (docInlineEdit.ts).

export interface CardLine {
  /** Ciò che resta com'è all'inizio della riga: attributi del paragrafo e segno del blocco */
  prefix: string
  nodes: EdNode[]
  /** "\" in fondo alla riga: il paragrafo continua sotto */
  suffix: string
}

const LEAD_ATTRS = /^\{((?:[^{}\n]|\{[^{}\n]*\})*)\}[ \t]*/
const BLOCK_MARK = /^(#{1,2} +|> ?|[-*•] +|\d+[.)] +)/
const RULE = /^-{3,}\s*$/

/** La parte iniziale di una riga che non si scrive nel pannello */
export function linePrefix(line: string): string {
  let prefix = ''
  const attrs = LEAD_ATTRS.exec(line)
  if (attrs && looksLikeAttrs(attrs[1])) prefix = attrs[0]
  const rest = line.slice(prefix.length)
  if (RULE.test(rest)) return line
  const mark = BLOCK_MARK.exec(rest)
  return mark ? prefix + mark[0] : prefix
}

/** "\" in fondo alla riga che la unisce alla successiva (non "\\", che è una barra) */
function lineSuffix(line: string): string {
  let n = 0
  for (let i = line.length - 1; i >= 0 && line[i] === '\\'; i--) n++
  return n % 2 === 1 ? '\\' : ''
}

/** Il testo diviso in righe da mostrare nel pannello */
export function cardLines(text: string): CardLine[] {
  return text.split('\n').map((line) => {
    const prefix = linePrefix(line)
    const rest = line.slice(prefix.length)
    const suffix = rest ? lineSuffix(rest) : ''
    const body = rest.slice(0, rest.length - suffix.length)
    return { prefix, nodes: body ? markupTree(body) : [], suffix }
  })
}

/** Le righe di nuovo come testo con il markup */
export function linesText(lines: CardLine[]): string {
  return lines
    .map((l) => {
      // il testo dopo un segno di blocco non è più a inizio riga: niente "\" davanti a "#" o "-"
      // (un carattere nullo davanti lo toglie dall'inizio, poi si leva)
      const inside = BLOCK_MARK.test(l.prefix.replace(LEAD_ATTRS, ''))
      const body = inside
        ? treeMarkup([{ t: 'text', text: '\u0000' }, ...l.nodes]).slice(1)
        : treeMarkup(l.nodes)
      return l.prefix + body + l.suffix
    })
    .join('\n')
}

/** Che cosa dice la parte iniziale di una riga, per mostrarla nel pannello */
export interface PrefixInfo {
  /** Attributi del paragrafo, come sono scritti: ".flavor center" */
  attrs: string
  block: 'h1' | 'h2' | 'note' | 'bullet' | 'number' | 'rule' | null
  /** Il numero di una voce numerata */
  number?: string
}

export function prefixInfo(prefix: string): PrefixInfo {
  const m = LEAD_ATTRS.exec(prefix)
  const attrs = m && looksLikeAttrs(m[1]) ? m[1].trim() : ''
  const rest = prefix.slice(m && attrs ? m[0].length : 0).trim()
  if (!rest) return { attrs, block: null }
  if (RULE.test(rest)) return { attrs, block: 'rule' }
  if (rest === '#') return { attrs, block: 'h1' }
  if (rest === '##') return { attrs, block: 'h2' }
  if (rest.startsWith('>')) return { attrs, block: 'note' }
  const num = /^(\d+)[.)]$/.exec(rest)
  if (num) return { attrs, block: 'number', number: num[1] }
  return { attrs, block: 'bullet' }
}

/** La parte iniziale con gli attributi del paragrafo cambiati (vuoti = tolti), elenco o titolo compresi */
export function withParaAttrs(prefix: string, change: (attrs: string) => string): string {
  const info = prefixInfo(prefix)
  const m = LEAD_ATTRS.exec(prefix)
  const rest = info.attrs && m ? prefix.slice(m[0].length) : prefix
  const next = change(info.attrs).trim()
  return next ? `{${next}} ${rest}` : rest
}

/** Gli attributi del paragrafo con l'allineamento scelto (left = nessuno) */
export function withAlign(attrs: string, align: 'left' | 'center' | 'right' | 'justify'): string {
  const words = attrWords(attrs).filter((w) => !['left', 'center', 'right', 'justify'].includes(w))
  if (align !== 'left') words.push(align)
  return words.join(' ')
}

/** La parte iniziale della riga che segue, quando si va a capo: un elenco continua */
export function nextPrefix(prefix: string): string {
  const info = prefixInfo(prefix)
  if (info.block === 'bullet') return prefix.replace(LEAD_ATTRS, '')
  if (info.block === 'number')
    return prefix.replace(LEAD_ATTRS, '').replace(/\d+/, String(Number(info.number) + 1))
  return ''
}

// ——— attributi di una porzione: il colore e lo stile scelti dalla barra ———

/** Le parole degli attributi, tenendo intere quelle tra virgolette */
function attrWords(attrs: string): string[] {
  return attrs.match(/(?:[^\s"]+|"[^"]*")+/g) ?? []
}

/** Gli attributi con `key=value` cambiato, aggiunto o tolto (value null); null se non resta nulla */
export function withAttr(attrs: string | null, key: string, value: string | null): string | null {
  const words = attrWords(attrs ?? '').filter((w) => !w.startsWith(key + '='))
  if (value !== null) words.push(`${key}=${value}`)
  return words.length ? words.join(' ') : null
}

/** Gli attributi con una parola senza valore (come `nowrap`) aggiunta o tolta */
export function withFlag(attrs: string | null, key: string, on: boolean): string | null {
  const words = attrWords(attrs ?? '').filter((w) => w !== key)
  if (on) words.push(key)
  return words.length ? words.join(' ') : null
}

/** C'è la parola senza valore negli attributi */
export const hasFlag = (attrs: string | null, key: string): boolean =>
  attrWords(attrs ?? '').includes(key)

/** Gli attributi con lo stile (.nome) messo al posto di quelli che c'erano, o tolto (null) */
export function withStyle(attrs: string | null, style: string | null): string | null {
  const words = attrWords(attrs ?? '').filter((w) => !w.startsWith('.'))
  if (style) words.unshift('.' + style)
  return words.length ? words.join(' ') : null
}

/** Il valore di `key=` negli attributi */
export function attrValue(attrs: string | null, key: string): string | null {
  const w = attrWords(attrs ?? '').find((x) => x.startsWith(key + '='))
  return w ? w.slice(key.length + 1) : null
}

/** Gli stili (.nome) negli attributi */
export function attrStyles(attrs: string | null): string[] {
  return attrWords(attrs ?? '')
    .filter((w) => w.startsWith('.'))
    .map((w) => w.slice(1))
}

// ——— i gettoni: che cosa richiama {nome…} ———

export interface RefInfo {
  name: string
  /** Quello che segue il nome: ":2:3", "*2", " tint=red" */
  rest: string
}

/** Il nome richiamato da un gettone {nome…}; null per gli altri gettoni (immagini, ==…==) */
export function refOf(raw: string): RefInfo | null {
  const m = /^\{([^{}:*\s=]+)([\s\S]*)\}$/.exec(raw)
  if (!m || m[1].startsWith('.')) return null
  return { name: m[1], rest: m[2] }
}

/** La tinta scritta in un richiamo d'icona ({spada tint=red}), o null */
export function refTint(raw: string): string | null {
  const ref = refOf(raw)
  const m = ref && /(?:^|\s)(?:tint|color)=(\S+)/.exec(ref.rest)
  return m ? m[1] : null
}

/** Il richiamo d'icona con un'altra tinta (null = quella della variabile); gli altri attributi restano */
export function withRefTint(raw: string, tint: string | null): string {
  const ref = refOf(raw)
  if (!ref || ref.rest.trim().startsWith(':') || ref.rest.trim().startsWith('*')) return raw
  const others = ref.rest
    .trim()
    .split(/\s+/)
    .filter((w) => w && !/^(?:tint|color)=/.test(w))
  const attrs = [...others, ...(tint ? [`tint=${tint}`] : [])]
  return `{${ref.name}${attrs.length ? ' ' + attrs.join(' ') : ''}}`
}

/** Un nome di variabile ricavato dal nome di un'immagine: «Spada lunga.png» → «Spada_lunga» */
export function nameFromImage(src: string, taken: (n: string) => boolean): string {
  const base = src
    .slice(src.lastIndexOf('/') + 1)
    .replace(/\.[^.]*$/, '')
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^\p{L}\p{N}_-]/gu, '')
  if (!base || !isValidVariableName(base)) return ''
  if (!taken(base)) return base
  for (let i = 2; i < 100; i++) if (!taken(`${base}${i}`)) return `${base}${i}`
  return ''
}

/**
 * Il testo della variabile e il richiamo: i campi diventano parametri con lo stesso nome, che
 * prendono il valore del campo; `values` dà i parametri con un valore fisso (un numero del testo)
 */
export function textVariableCall(
  name: string,
  text: string,
  fields: string[],
  values: Record<string, string> = {}
): { params: string[]; call: string } {
  const used = (f: string): boolean =>
    new RegExp(`(?<!\\\\)\\{${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\|[^}]*)?\\}`).test(text)
  const fromFields = fields.filter((f) => !(f in values) && used(f))
  const params = [...fromFields, ...Object.keys(values)]
  const args = [
    ...fromFields.map((p) => `${p}={${p}}`),
    ...Object.entries(values).map(([p, v]) => `${p}=${v}`)
  ]
  return { params, call: args.length ? `{${name}:${args.join(':')}}` : `{${name}}` }
}

/** Un numero scritto nel testo, fuori dalle graffe: può diventare un parametro della variabile */
export interface TextNumber {
  /** Posizione nel testo */
  at: number
  value: string
}

/** I numeri scritti nel testo, saltando richiami, campi e attributi tra graffe */
export function numbersIn(text: string): TextNumber[] {
  const out: TextNumber[] = []
  const braces = /(?<!\\)\{[^{}]*\}/g
  let from = 0
  const scan = (end: number): void => {
    const part = text.slice(from, end)
    for (const m of part.matchAll(/(?<![\p{L}\p{N}_.,])\d+(?:[.,]\d+)?(?![\p{L}\p{N}_])/gu))
      out.push({ at: from + m.index, value: m[0] })
  }
  for (const m of text.matchAll(braces)) {
    scan(m.index)
    from = m.index + m[0].length
  }
  scan(text.length)
  return out
}

/** Il testo con i numeri scelti al posto di {nome}, dal fondo per non spostare le posizioni */
export function numbersToParams(
  text: string,
  picks: { at: number; value: string; name: string }[]
): string {
  let out = text
  for (const p of [...picks].sort((a, b) => b.at - a.at))
    if (out.slice(p.at, p.at + p.value.length) === p.value)
      out = out.slice(0, p.at) + `{${p.name}}` + out.slice(p.at + p.value.length)
  return out
}
