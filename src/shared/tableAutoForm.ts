// Le righe di un'automazione come campi, per l'editor guidato: una riga si legge in un modulo
// (che tipo di riga, quale momento, quale posto, quale testo…) e il modulo si riscrive in una riga.
// Il testo resta il formato salvato: l'editor non fa altro che scriverlo.

import {
  COUNTER_DELTA,
  PIECE_TRIGGERS,
  PLACE_TRIGGERS,
  newAutomation,
  parseAutoLine,
  type AutoCond,
  type AutoStep,
  type Automation,
  type TriggerKind
} from './tableAuto'

export type LineKind = 'on' | 'ask' | 'pick' | 'if' | 'else' | AutoStep['verb']

/** I tipi di riga, nell'ordine dei menu */
export const LINE_KINDS: LineKind[] = [
  'on',
  'ask',
  'pick',
  'if',
  'else',
  'refill',
  'deal',
  'move',
  'flip',
  'rotate',
  'lock',
  'unlock',
  'raise',
  'lower',
  'shuffle',
  'counter',
  'roll',
  'message',
  'block',
  'log',
  'next step',
  'end turn',
  'end game'
]

/** I soggetti delle condizioni che vogliono un posto */
export const COND_REF: AutoCond['subject'][] = ['empty', 'count', 'placed', 'counter']

export interface LineForm {
  kind: LineKind
  /** on */
  trigger?: TriggerKind
  /**
   * on: la fase o il passo (per enter, leave, flip: il passo in cui vale); deal: la mano;
   * message/log/block: il testo; if score: la riga
   */
  name?: string
  /** on enter/leave/flip: `name` è una fase, non un passo */
  within?: 'phase'
  /** if: `else if`, un ramo nuovo con questa condizione */
  orElse?: boolean
  /** if */
  subject?: AutoCond['subject']
  cmp?: AutoCond['cmp']
  value?: number
  /** if: un calcolo al posto del numero (`6 + {round}`) */
  expr?: string
  /** Il posto su cui si agisce o che si misura (`@nome`) */
  ref?: string
  /** deal: quante carte; move: quante (vuoto = tutte) */
  n?: number
  from?: string
  to?: string
  face?: 'up' | 'down'
  reshuffle?: string
  each?: boolean
  /** counter: +n, -n o =n */
  delta?: string
  /** if placed: da quando (manca = dall'inizio del passo) */
  since?: AutoCond['since']
  /** lock, rotate, move, on enter/leave/flip…: i filtri dei pezzi, come scritti (`set="Sponsor" face=up`) */
  filters?: string
}

/** Un modulo vuoto per un tipo di riga */
export function blankForm(kind: LineKind): LineForm {
  switch (kind) {
    case 'on':
      return { kind, trigger: 'turn.start' }
    case 'if':
      return { kind, subject: 'round', cmp: '>', value: 1 }
    case 'deal':
      return { kind, n: 1 }
    case 'counter':
      return { kind, delta: '+1' }
    case 'message':
    case 'block':
    case 'log':
      return { kind, name: '…' }
    default:
      return { kind }
  }
}

/** Una riga letta in un modulo; null se la riga non si capisce */
export function lineForm(line: string): LineForm | null {
  const a = newAutomation('')
  if (!parseAutoLine(a, line)) return null
  if (a.on.length)
    return {
      kind: 'on',
      trigger: a.on[0].kind,
      name: a.on[0].name ?? a.on[0].step ?? a.on[0].phase,
      ...(a.on[0].phase ? { within: 'phase' as const } : {}),
      ...(a.on[0].ref ? { ref: a.on[0].ref } : {}),
      ...(a.on[0].filters ? { filters: filterText(a.on[0].filters) } : {})
    }
  if (a.ask) return { kind: 'ask' }
  if (a.pick)
    return {
      kind: 'pick',
      ref: a.pick.ref,
      ...(a.pick.filters ? { filters: filterText(a.pick.filters) } : {}),
      ...(a.pick.prompt ? { name: a.pick.prompt } : {})
    }
  const alt = a.alts?.[0]
  if (alt && !alt.conds.length) return { kind: 'else' }
  const conds = alt ? alt.conds : a.conds
  if (conds.length) {
    const c = conds[0]
    return {
      kind: 'if',
      ...(alt ? { orElse: true } : {}),
      subject: c.subject,
      ref: c.ref,
      cmp: c.cmp,
      value: c.value,
      ...(c.expr !== undefined ? { expr: c.expr } : {}),
      ...(c.since ? { since: c.since } : {}),
      ...(c.filters ? { filters: filterText(c.filters) } : {}),
      ...(c.label !== undefined ? { name: c.label } : {})
    }
  }
  const st = a.steps[0]
  if (!st) return null
  const face = st.opts.face === 'up' || st.opts.face === 'down' ? st.opts.face : undefined
  const f: LineForm = { kind: st.verb }
  if (st.ref) f.ref = st.ref
  if (face) f.face = face
  if (st.opts.from) f.from = st.opts.from
  if (st.opts.to) f.to = st.opts.to
  if (st.opts.reshuffle) f.reshuffle = st.opts.reshuffle
  if (st.opts.each === 'yes') f.each = true
  if (['lock', 'unlock', 'rotate', 'raise', 'lower'].includes(st.verb)) {
    const rest = Object.fromEntries(Object.entries(st.opts).filter(([k]) => k !== 'each'))
    if (Object.keys(rest).length) f.filters = filterText(rest)
  }
  if (st.verb === 'move') {
    const rest = Object.fromEntries(
      Object.entries(st.opts).filter(([k]) => !['to', 'count', 'face'].includes(k))
    )
    if (Object.keys(rest).length) f.filters = filterText(rest)
  }
  if (st.n) f.n = st.n
  if (st.verb === 'counter') f.delta = st.text
  else if (st.text !== undefined) f.name = st.text
  return f
}

/** I filtri come si scrivono: set="Nome con spazi" tag=x */
const filterText = (o: Record<string, string>): string =>
  Object.entries(o)
    .map(([k, v]) => `${k}=${/[\s"]/.test(v) ? q(v) : v}`)
    .join(' ')

const q = (s: string): string => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
const at = (s: string | undefined): string => {
  const v = (s ?? '').trim().replace(/^@/, '')
  return v ? `@${v}` : ''
}

/** Il modulo riscritto come riga (senza rientro) */
export function formLine(f: LineForm): string {
  const parts: string[] = []
  const opt = (k: string, v: string | undefined): void => {
    if (v) parts.push(`${k}=${v}`)
  }
  switch (f.kind) {
    case 'on':
      parts.push('on', f.trigger ?? 'turn.start')
      if (f.trigger && PLACE_TRIGGERS.includes(f.trigger)) {
        parts.push(at(f.ref) || '@')
        // enter, leave, flip: i filtri dei pezzi e il passo in cui vale
        if (PIECE_TRIGGERS.includes(f.trigger)) {
          if (f.filters) parts.push(f.filters)
          if (f.name) parts.push(f.within === 'phase' ? 'phase' : 'step', q(f.name))
        }
      } else if (f.name) parts.push(q(f.name))
      break
    case 'ask':
      parts.push('ask')
      break
    case 'pick':
      parts.push('pick', at(f.ref) || '@table')
      if (f.filters) parts.push(f.filters)
      if (f.name) parts.push(q(f.name))
      break
    case 'else':
      parts.push('else')
      break
    case 'if':
      if (f.orElse) parts.push('else')
      parts.push('if', f.subject ?? 'round')
      if (f.subject && COND_REF.includes(f.subject)) parts.push(at(f.ref) || '@')
      if (f.subject === 'placed' && f.since) parts.push(`since=${f.since}`)
      if (f.filters && (f.subject === 'count' || f.subject === 'empty' || f.subject === 'placed'))
        parts.push(f.filters)
      if ((f.subject === 'score' || f.subject === 'variant') && f.name) parts.push(q(f.name))
      // if calc nome: il nome del calcolo, senza @ né virgolette
      if (f.subject === 'calc') parts.push((f.ref ?? '').replace(/^@/, '').trim() || 'calc')
      // `if variant "X"` basta da solo (vale se è scelta), e `if empty @x` (ha caselle vuote)
      if (!(
        (f.subject === 'variant' || f.subject === 'empty') &&
        (f.cmp ?? '>') === '>' &&
        !f.expr &&
        !f.value
      ))
        parts.push(f.cmp ?? '>', f.expr ?? String(f.value ?? 0))
      break
    case 'refill':
      parts.push('refill', at(f.ref) || '@')
      opt('from', at(f.from) || '@')
      opt('face', f.face)
      opt('reshuffle', at(f.reshuffle))
      break
    case 'deal':
      parts.push('deal', String(Math.max(1, f.n ?? 1)))
      opt('from', at(f.from) || '@')
      if (f.name) parts.push(q(f.name))
      if (f.each) parts.push('each')
      opt('reshuffle', at(f.reshuffle))
      break
    case 'move':
      parts.push('move', at(f.ref) || '@')
      opt('to', at(f.to) || '@')
      if (f.n) opt('count', String(f.n))
      opt('face', f.face)
      if (f.filters) parts.push(f.filters)
      break
    case 'flip':
      parts.push('flip', at(f.ref) || '@')
      opt('face', f.face)
      break
    case 'shuffle':
      parts.push(f.kind, at(f.ref) || '@')
      opt('reshuffle', at(f.reshuffle))
      break
    case 'roll':
      parts.push(f.kind, at(f.ref) || '@')
      break
    case 'lock':
    case 'unlock':
    case 'raise':
    case 'lower':
      parts.push(f.kind, at(f.ref) || '@')
      if (f.each) parts.push('each')
      if (f.filters) parts.push(f.filters)
      break
    case 'rotate':
      parts.push('rotate', at(f.ref) || '@')
      if (f.name && f.name !== '90' && /^-?\d+$/.test(f.name)) parts.push(f.name)
      if (f.each) parts.push('each')
      if (f.filters) parts.push(f.filters)
      break
    case 'counter':
      parts.push('counter', at(f.ref) || '@', COUNTER_DELTA.test(f.delta ?? '') ? f.delta! : '+1')
      break
    case 'message':
    case 'block':
    case 'log':
      parts.push(f.kind, q(f.name ?? ''))
      break
    default:
      parts.push(f.kind)
  }
  return parts.join(' ')
}

/** Un'automazione rifatta dalle sue righe (dopo che l'editor ne ha cambiata una) */
export function automationFrom(name: string, lines: string[]): Automation {
  const a = newAutomation(name)
  for (const l of lines) {
    a.lines.push(l)
    parseAutoLine(a, l)
  }
  return a
}
