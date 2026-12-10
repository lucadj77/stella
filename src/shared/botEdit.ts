// Modifiche a un profilo di bot (tables/bot/<nome>.bot) fatte dall'editor: si cambiano le righe del
// testo una per una, così i commenti e l'ordine scritti a mano (o da un agente) restano dove sono.

import { botWords, stripComment } from './tableBot'

/** Una riga del profilo con il suo indice nel testo (da 0) */
export interface BotLine {
  line: number
  text: string
}

export interface BotOutlineItem extends BotLine {
  kind: 'if' | 'move' | 'group'
  /** either / cycle: le righe dentro */
  children?: BotLine[]
}

export interface BotOutlineRule extends BotLine {
  /** L'ultima riga che appartiene alla regola (da 0) */
  end: number
  items: BotOutlineItem[]
}

export interface BotOutline {
  header?: BotLine
  rules: BotOutlineRule[]
  calcs: BotLine[]
}

const indentOf = (s: string): number => s.length - s.trimStart().length

/** Le parti del profilo con le loro righe, senza commenti; righe vuote e commenti restano fuori */
export function botOutline(text: string): BotOutline {
  const lines = text.split(/\r?\n/)
  const out: BotOutline = { rules: [], calcs: [] }
  let rule: BotOutlineRule | null = null
  let ruleIndent = 0
  let group: { item: BotOutlineItem; indent: number } | null = null
  lines.forEach((raw, i) => {
    const plain = stripComment(raw)
    if (!plain.trim()) return
    const indent = indentOf(plain)
    const line = plain.trim()
    const head = line.split(/\s+/)[0].toLowerCase()
    if (indent === 0 || !rule || indent <= ruleIndent) {
      rule = null
      group = null
      if (head === 'bot') out.header = { line: i, text: line }
      else if (head === 'calc') out.calcs.push({ line: i, text: line })
      else if (head === 'rule') {
        rule = { line: i, text: line, end: i, items: [] }
        ruleIndent = indent
        out.rules.push(rule)
      }
      return
    }
    const r = rule as BotOutlineRule
    r.end = i
    if (group && indent > group.indent) {
      group.item.children!.push({ line: i, text: line })
      return
    }
    group = null
    if (head === 'if') r.items.push({ kind: 'if', line: i, text: line })
    else if (head === 'either' || head === 'cycle') {
      const item: BotOutlineItem = { kind: 'group', line: i, text: line, children: [] }
      r.items.push(item)
      group = { item, indent }
    } else r.items.push({ kind: 'move', line: i, text: line })
  })
  return out
}

/** Il commento in fondo a una riga (con lo spazio davanti), o '' */
function tailComment(raw: string): string {
  const plain = stripComment(raw)
  if (!plain.trim()) return ''
  return raw.slice(plain.length)
}

/** Cambia il contenuto della riga i, tenendo il rientro e il commento in fondo */
export function setBotLine(text: string, i: number, content: string): string {
  const lines = text.split(/\r?\n/)
  if (i < 0 || i >= lines.length) return text
  const raw = lines[i]
  lines[i] = ' '.repeat(indentOf(raw)) + content.trim() + tailComment(raw)
  return lines.join('\n')
}

/** Aggiunge righe dopo la riga i (i = -1: in cima) */
export function insertBotLines(text: string, i: number, add: string[]): string {
  const lines = text.split(/\r?\n/)
  lines.splice(i + 1, 0, ...add)
  return lines.join('\n')
}

/** Toglie le righe da `from` a `to` comprese */
export function removeBotLines(text: string, from: number, to = from): string {
  const lines = text.split(/\r?\n/)
  lines.splice(from, to - from + 1)
  return lines.join('\n')
}

/** Il rientro di una riga */
export const botIndent = (text: string, i: number): number => indentOf(text.split(/\r?\n/)[i] ?? '')

const quote = (s: string): string => `"${s.replace(/(["\\])/g, '\\$1')}"`
const unquote = (s: string): string =>
  /^".*"$/.test(s) ? s.slice(1, -1).replace(/\\(["\\])/g, '$1') : s

// ——— l'intestazione ———

export interface BotHeaderForm {
  name: string
  tables: string[]
  pick: 'order' | 'random' | 'choose' | 'score'
  confirm: boolean
  wait: number
}

export function headerForm(line: string | undefined, fallbackName: string): BotHeaderForm {
  const out: BotHeaderForm = {
    name: fallbackName,
    tables: [],
    pick: 'order',
    confirm: false,
    wait: 1
  }
  if (!line) return out
  let rest = line.replace(/^bot\s+/i, '')
  const name = /^"((?:[^"\\]|\\.)*)"/.exec(rest)
  if (name) {
    out.name = unquote(name[0])
    rest = rest.slice(name[0].length)
  }
  const tab = /\btable=((?:"[^"]*"\s*,\s*)*"[^"]*"|[^\s"]+)/i.exec(rest)
  if (tab) {
    out.tables = [...tab[1].matchAll(/"([^"]*)"|([^\s",]+)/g)]
      .map((m) => (m[1] ?? m[2]).trim())
      .filter(Boolean)
    rest = rest.slice(0, tab.index) + rest.slice(tab.index + tab[0].length)
  }
  for (const w of rest.split(/\s+/).filter(Boolean)) {
    const low = w.toLowerCase()
    if (low === 'confirm') out.confirm = true
    else if (/^pick=(order|random|choose|score)$/.test(low))
      out.pick = low.slice(5) as BotHeaderForm['pick']
    else if (/^wait=\d+(\.\d+)?$/.test(low)) out.wait = Number(low.slice(5))
  }
  return out
}

export function headerLine(f: BotHeaderForm): string {
  const parts = ['bot', quote(f.name)]
  if (f.tables.length) parts.push(`table=${f.tables.map(quote).join(', ')}`)
  if (f.pick !== 'order') parts.push(`pick=${f.pick}`)
  if (f.confirm) parts.push('confirm')
  if (f.wait !== 1) parts.push(`wait=${f.wait}`)
  return parts.join(' ')
}

// ——— la riga rule ———

export interface BotRuleForm {
  label: string
  step: string
  weight: number
  again: boolean
}

export function ruleForm(line: string): BotRuleForm {
  const w = botWords(line.replace(/^rule\b/i, '').trim())
  const out: BotRuleForm = { label: '', step: '', weight: 1, again: false }
  for (let k = 0; k < w.length; k++) {
    const x = w[k]
    const low = x.toLowerCase()
    if (x.startsWith('"') && k === 0) out.label = unquote(x)
    else if (low === 'step' && w[k + 1]?.startsWith('"')) out.step = unquote(w[++k])
    else if (low === 'again') out.again = true
    else if (/^weight=\d+(\.\d+)?$/.test(low)) out.weight = Number(low.slice(7))
  }
  return out
}

export function ruleLine(f: BotRuleForm): string {
  const parts = ['rule']
  if (f.label.trim()) parts.push(quote(f.label.trim()))
  if (f.step) parts.push('step', quote(f.step))
  if (f.weight !== 1) parts.push(`weight=${f.weight}`)
  if (f.again) parts.push('again')
  return parts.join(' ')
}

// ——— una mossa ———

export type BotCritKind = 'best' | 'least' | 'median' | 'first' | 'random' | 'where'

/** Una parte della mossa: il posto e le parole che lo accompagnano */
export interface BotSideForm {
  place: string
  /** Filtri e altre parole (set=, face=, colonna=valore…), scritti come nel file */
  filters: string
  crits: { kind: BotCritKind; expr: string }[]
  /** Solo destinazione: la casella */
  cell: string
}

export interface BotMoveForm {
  verb: string
  /** 1, 3, all, each, line, =formula; vuoto per press/pass/done */
  count: string
  src: BotSideForm
  dst: BotSideForm
  /** else to=… */
  alt: BotSideForm | null
  keep: string
  /** press "…" */
  text: string
  weight: string
}

export const MOVE_VERBS = [
  'take',
  'play',
  'move',
  'flip',
  'discard',
  'press',
  'pass',
  'done'
] as const

const blankSide = (): BotSideForm => ({ place: '', filters: '', crits: [], cell: '' })

/** La mossa divisa in parti; null se non è una mossa di quelle con le parti (un'azione) */
export function moveForm(line: string): BotMoveForm | null {
  const w = botWords(line.trim())
  const verb = (w[0] ?? '').toLowerCase()
  if (!(MOVE_VERBS as readonly string[]).includes(verb)) return null
  const out: BotMoveForm = {
    verb,
    count: '',
    src: blankSide(),
    dst: blankSide(),
    alt: null,
    keep: '',
    text: '',
    weight: ''
  }
  let rest = w.slice(1).filter((x) => {
    const m = /^(weight|keep)=(.+)$/i.exec(x)
    if (!m) return true
    if (m[1].toLowerCase() === 'weight') out.weight = m[2]
    else out.keep = m[2]
    return false
  })
  if (verb === 'press') {
    out.text = unquote(rest[0] ?? '')
    return out
  }
  if (verb === 'pass' || verb === 'done') return out
  const first = rest[0]?.toLowerCase()
  if (
    first &&
    (/^\d+$/.test(first) || ['all', 'each', 'line'].includes(first) || first.startsWith('='))
  ) {
    out.count = rest[0]
    rest = rest.slice(1)
  }
  if (verb === 'flip' && /^@/.test(rest[0] ?? '')) {
    out.src.place = rest[0]
    rest = rest.slice(1)
  }
  const elseAt = rest.findIndex((x) => x.toLowerCase() === 'else')
  const main = elseAt >= 0 ? rest.slice(0, elseAt) : rest
  const after = elseAt >= 0 ? rest.slice(elseAt + 1) : []
  const toAt = main.findIndex((x) => /^to=/i.test(x))
  readSide(out.src, toAt >= 0 ? main.slice(0, toAt) : main, 'from')
  if (toAt >= 0) readSide(out.dst, main.slice(toAt), 'to')
  if (after.length) {
    out.alt = blankSide()
    readSide(out.alt, after, 'to')
  }
  return out
}

function readSide(side: BotSideForm, words: string[], key: 'from' | 'to'): void {
  const rest: string[] = []
  for (const x of words) {
    const low = x.toLowerCase()
    const kv = /^([\p{L}\p{N}_-]+)=(.*)$/su.exec(x)
    const k = kv?.[1].toLowerCase()
    if (k === key) side.place = unquote(kv![2])
    else if (k === 'best' || k === 'least' || k === 'median' || k === 'where')
      side.crits.push({ kind: k, expr: kv![2] })
    else if (low === 'first' || low === 'random') side.crits.push({ kind: low, expr: '' })
    else if (k === 'cell') side.cell = kv![2]
    else rest.push(x)
  }
  side.filters = rest.join(' ')
}

const placeWord = (key: string, place: string): string =>
  !place
    ? ''
    : /\s/.test(place) && !place.startsWith('"')
      ? `${key}=${quote(place)}`
      : `${key}=${place}`

function sideWords(side: BotSideForm, key: 'from' | 'to' | null, extra = ''): string[] {
  const out: string[] = []
  if (key && side.place) out.push(placeWord(key, side.place))
  if (extra) out.push(extra)
  if (side.filters.trim()) out.push(side.filters.trim())
  for (const c of side.crits)
    if (c.kind === 'first' || c.kind === 'random') out.push(c.kind)
    else if (c.expr.trim()) out.push(`${c.kind}=${c.expr.trim()}`)
  if (side.cell.trim()) out.push(`cell=${side.cell.trim()}`)
  return out
}

export function moveLine(f: BotMoveForm): string {
  const parts = [f.verb]
  if (f.verb === 'press') parts.push(quote(f.text))
  else if (f.verb !== 'pass' && f.verb !== 'done') {
    if (f.count.trim()) parts.push(f.count.trim())
    if (f.verb === 'flip') {
      if (f.src.place) parts.push(f.src.place)
      parts.push(...sideWords(f.src, null))
    } else parts.push(...sideWords(f.src, 'from', f.keep.trim() ? `keep=${f.keep.trim()}` : ''))
    if (f.dst.place || f.verb !== 'take') parts.push(...sideWords(f.dst, 'to'))
    if (f.alt?.place) parts.push('else', ...sideWords(f.alt, 'to'))
  }
  if (f.weight.trim()) parts.push(`weight=${f.weight.trim()}`)
  return parts.filter(Boolean).join(' ')
}

/**
 * Un profilo nuovo, con i commenti nella lingua dell'interfaccia. Con i passi del turno è già
 * diviso in una regola per passo, senza mosse (una regola senza mosse non gioca: il bot passa al
 * passo dopo), ognuna con un commento su cosa decidere lì.
 */
export function newBotText(
  name: string,
  table: string,
  comments: string[],
  steps: { name: string; comment: string }[] = []
): string {
  const out = [
    ...comments.map((c) => `# ${c}`),
    headerLine({ name, tables: table ? [table] : [], pick: 'order', confirm: false, wait: 1 }),
    ''
  ]
  for (const st of steps) {
    out.push(`# ${st.comment}`)
    out.push(ruleLine({ label: st.name, step: st.name, weight: 1, again: false }))
    out.push('')
  }
  return out.join('\n')
}

/** Le mosse già pronte: le più comuni, da scegliere senza comporle pezzo per pezzo */
export const BOT_RECIPES = [
  'takeBest',
  'takeLeast',
  'takeRandom',
  'playBest',
  'playLeast',
  'discardTo',
  'flip',
  'press',
  'pass',
  'done'
] as const
export type BotRecipeKind = (typeof BOT_RECIPES)[number]

export interface BotRecipe {
  kind: BotRecipeKind
  /** Il posto da cui si prende o che si gira (`@nome`) */
  from: string
  /** Il campo che decide quale carta (il più alto o il più basso) */
  field: string
  /** Dove va: vuoto per la mano */
  to: string
  /** Scarta fino a: quante carte restano in mano */
  keep: string
  button: string
}

/** Quello che una ricetta chiede: il posto di partenza, il campo, la destinazione… */
export const recipeNeeds = (
  k: BotRecipeKind
): { from?: boolean; field?: boolean; to?: boolean; keep?: boolean; button?: boolean } =>
  k === 'takeBest' || k === 'takeLeast'
    ? { from: true, field: true, to: true }
    : k === 'takeRandom'
      ? { from: true, to: true }
      : k === 'playBest' || k === 'playLeast'
        ? { field: true, to: true }
        : k === 'discardTo'
          ? { keep: true, to: true }
          : k === 'flip'
            ? { from: true }
            : k === 'press'
              ? { button: true }
              : {}

const fieldWord = (f: string): string => {
  const x = f.trim()
  if (!x) return 'value'
  return /^[\p{L}\p{N}_.]+$/u.test(x) ? x : `"${x.replace(/"/g, '')}"`
}

/** La riga di una ricetta, scritta come le altre mosse */
export function recipeLine(r: BotRecipe): string {
  const to = r.to && r.to !== 'hand' ? ` to=${r.to}` : ''
  switch (r.kind) {
    case 'takeBest':
      return `take 1 from=${r.from} best=${fieldWord(r.field)}${to}`
    case 'takeLeast':
      return `take 1 from=${r.from} least=${fieldWord(r.field)}${to}`
    case 'takeRandom':
      return `take 1 from=${r.from} random${to}`
    case 'playBest':
      return `play 1 from=hand best=${fieldWord(r.field)} to=${r.to || '@table'}`
    case 'playLeast':
      return `play 1 from=hand least=${fieldWord(r.field)} to=${r.to || '@table'}`
    case 'discardTo':
      return `discard from=hand keep=${Math.max(0, Math.floor(Number(r.keep) || 0))} to=${r.to || '@table'}`
    case 'flip':
      return `flip 1 ${r.from} face=up`
    case 'press':
      return `press "${r.button.replace(/"/g, '')}"`
    case 'pass':
      return 'pass'
    case 'done':
      return 'done'
  }
}
