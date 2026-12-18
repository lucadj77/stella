// Varianti di un tavolo: un solo file .table con righe che valgono solo in certi casi.
//
//   variant "Modalità" "Base" "Esperta"      una scelta tra più voci (la prima è quella di base)
//   variant "Mercato ridotto"                un interruttore sì/no, di base spento
//
//   when players = 2                         le righe rientrate valgono solo se la condizione è vera
//     fill mercato 1,1-2,3 from=@produzioni
//   when "Esperta" not "Mercato ridotto"     più condizioni sulla stessa riga: tutte vere
//     supply biglietti/valore=6 0,0
//
// La partita si gioca su un testo «effettivo»: le righe attive per la scelta fatta, senza le righe
// `variant` e `when`, rientrate come se fossero fuori dal blocco. L'editor lavora su quel testo e,
// quando salva, mergeEdited rimette le righe nei loro blocchi e lascia come sono quelle degli altri
// casi.
//
// Al posto di un numero si può scrivere un calcolo, fuori dalle virgolette: `count={players * 3}`,
// `count==IF({players} = 2; 4; 3)` (una formula di Stella dopo `=`), e `{variant "Modalità"}` dà la
// voce scelta (1 o 0 per un interruttore), anche nei testi. Il testo effettivo ha i valori al loro
// posto; mergeEdited rimette i calcoli dove l'editor ha lasciato il loro valore.

import { evaluateFormula } from './model/formula'
import { splitComment } from './tableSchema'

export interface TableVariant {
  name: string
  /** Le voci tra cui scegliere; vuoto = un interruttore sì/no */
  options: string[]
  /**
   * Con quanti giocatori si può scegliere (`variant "Scopone" when players = 4`): le condizioni dopo
   * `when`, solo sui giocatori; con gli altri numeri vale la scelta di base
   */
  when?: string
  /** Nell'editor: il nome e le voci che aveva nel file, per seguire le rinomine */
  was?: string
  wasOptions?: string[]
}

export interface VariantChoice {
  players: number
  /** Per ogni variante la voce scelta (o true/false per un interruttore) */
  picks: Record<string, string | boolean>
}

type Cmp = '=' | '!=' | '>' | '<' | '>=' | '<='
const CMPS: Cmp[] = ['>=', '<=', '!=', '=', '>', '<']

export interface WhenCond {
  players?: { cmp: Cmp; value: number }[]
  /** Nomi (voce o interruttore) che devono essere scelti */
  on: string[]
  /** Nomi che non devono essere scelti */
  off: string[]
}

const indentOf = (line: string): number => /^\s*/.exec(line)![0].replace(/\t/g, '  ').length

/** Le parole di una riga, con i testi tra virgolette tenuti insieme (senza virgolette) */
function tokens(line: string): { text: string; quoted: boolean }[] | null {
  const out: { text: string; quoted: boolean }[] = []
  const re = /\s*(?:"((?:[^"\\]|\\.)*)"|“([^”]*)”|(\S+))/gy
  let m: RegExpExecArray | null
  let at = 0
  while (at < line.length && (m = re.exec(line))) {
    at = re.lastIndex
    if (m[1] !== undefined) out.push({ text: m[1].replace(/\\(.)/g, '$1'), quoted: true })
    else if (m[2] !== undefined) out.push({ text: m[2], quoted: true })
    else if (m[3] !== undefined) out.push({ text: m[3], quoted: false })
  }
  if (line.slice(at).trim()) return null
  return out
}

const head = (line: string): string => line.trim().split(/\s+/)[0]?.toLowerCase() ?? ''

/** Una riga `variant "Nome" ["Voce" …] [when players …]`; null se non lo è o non si capisce */
export function parseVariantLine(line: string): TableVariant | null {
  if (head(line) !== 'variant') return null
  const w = tokens(splitComment(line).code.trim())
  if (!w) return null
  // `when …` in fondo: con quanti giocatori si può scegliere
  const cut = w.findIndex((x, k) => k > 0 && !x.quoted && x.text.toLowerCase() === 'when')
  const names = cut < 0 ? w.slice(1) : w.slice(1, cut)
  let when: string | undefined
  if (cut >= 0) {
    when = w
      .slice(cut + 1)
      .map((x) => x.text)
      .join(' ')
    const c = parseWhenLine(`when ${when}`)
    if (!c || c.on.length || c.off.length || !c.players) return null
  }
  if (names.length < 1 || !names.every((x) => x.quoted && x.text.trim())) return null
  const [name, ...options] = names.map((x) => x.text.trim())
  // una sola voce non è una scelta: si legge come interruttore
  return { name, options: options.length > 1 ? options : [], ...(when ? { when } : {}) }
}

/** La variante si può scegliere con questo numero di giocatori? */
export function variantAvailable(v: TableVariant, players: number): boolean {
  if (!v.when) return true
  const c = parseWhenLine(`when ${v.when}`)
  return !c?.players || c.players.every((p) => compare(players, p.cmp, p.value))
}

/** La scelta di una variante in questa partita: quella di base se con questi giocatori non c'è */
const pickOf = (v: TableVariant, choice: VariantChoice): string | boolean => {
  const base = v.options.length ? v.options[0] : false
  return variantAvailable(v, choice.players) ? (choice.picks[v.name] ?? base) : base
}

/** Una riga `when …`; null se non lo è o non si capisce */
export function parseWhenLine(line: string): WhenCond | null {
  if (head(line) !== 'when') return null
  const w = tokens(splitComment(line).code.trim())
  if (!w || w.length < 2) return null
  const cond: WhenCond = { on: [], off: [] }
  let i = 1
  while (i < w.length) {
    const t = w[i]
    if (t.quoted) {
      cond.on.push(t.text.trim())
      i++
      continue
    }
    const low = t.text.toLowerCase()
    if (low === 'not' && w[i + 1]?.quoted) {
      cond.off.push(w[i + 1].text.trim())
      i += 2
      continue
    }
    // players = 2, players>=3, players >= 3
    const m = /^players(.*)$/i.exec(t.text)
    if (!m) return null
    let rest = m[1]
    let used = 1
    while (!/\d/.test(rest) && w[i + used] && !w[i + used].quoted && used < 3) {
      rest += w[i + used].text
      used++
    }
    const op = CMPS.find((c) => rest.startsWith(c))
    const n = op ? Number(rest.slice(op.length)) : NaN
    if (!op || !Number.isInteger(n)) return null
    ;(cond.players ??= []).push({ cmp: op, value: n })
    i += used
  }
  return cond.players || cond.on.length || cond.off.length ? cond : null
}

const compare = (a: number, cmp: Cmp, b: number): boolean =>
  cmp === '='
    ? a === b
    : cmp === '!='
      ? a !== b
      : cmp === '>'
        ? a > b
        : cmp === '<'
          ? a < b
          : cmp === '>='
            ? a >= b
            : a <= b

/** Un nome scelto: la voce di una variante a più voci, o un interruttore acceso */
export function isPicked(name: string, variants: TableVariant[], choice: VariantChoice): boolean {
  const n = name.trim().toLowerCase()
  for (const v of variants) {
    const pick = pickOf(v, choice)
    if (!v.options.length && v.name.toLowerCase() === n) return pick === true
    if (v.options.length && typeof pick === 'string' && pick.toLowerCase() === n) return true
  }
  return false
}

export function whenHolds(c: WhenCond, variants: TableVariant[], choice: VariantChoice): boolean {
  if (c.players && !c.players.every((p) => compare(choice.players, p.cmp, p.value))) return false
  if (!c.on.every((n) => isPicked(n, variants, choice))) return false
  return c.off.every((n) => !isPicked(n, variants, choice))
}

/** Le varianti dichiarate nel testo, nell'ordine */
export function variantsOf(text: string): TableVariant[] {
  const out: TableVariant[] = []
  for (const l of text.split('\n')) {
    const v = parseVariantLine(l)
    if (v && !out.some((x) => x.name === v.name)) out.push(v)
  }
  return out
}

/** Le scelte di base: la prima voce di ogni variante, gli interruttori spenti */
export function defaultPicks(variants: TableVariant[]): Record<string, string | boolean> {
  return Object.fromEntries(variants.map((v) => [v.name, v.options.length ? v.options[0] : false]))
}

/** Le scelte tenute solo per le varianti che ci sono, con voci valide */
export function cleanPicks(
  variants: TableVariant[],
  picks: Record<string, string | boolean> | undefined
): Record<string, string | boolean> {
  const out = defaultPicks(variants)
  for (const v of variants) {
    const p = picks?.[v.name]
    if (v.options.length ? typeof p === 'string' && v.options.includes(p) : typeof p === 'boolean')
      out[v.name] = p as string | boolean
  }
  return out
}

/** Un calcolo sostituito in una riga: dove sta il valore nel testo calcolato, cosa c'era scritto */
export interface ComputedPart {
  at: number
  orig: string
  value: string
}

const VARIANT_FIELD = /^\s*variant\s+(?:\\?"((?:[^"\\])*)\\?"|(.+?))\s*$/i

/** La voce scelta di una variante (1 o 0 per un interruttore); null se non c'è */
export function variantValue(
  name: string,
  variants: TableVariant[],
  choice: VariantChoice
): string | null {
  const v = variants.find((x) => x.name.toLowerCase() === name.trim().toLowerCase())
  if (!v) return null
  const p = pickOf(v, choice)
  return v.options.length ? String(p) : p === true ? '1' : '0'
}

const isNumber = (x: string): boolean => x.trim() !== '' && Number.isFinite(Number(x))

/**
 * Una riga con i calcoli fatti: `{…}` con `players` o `variant "…"` dentro (fuori dalle virgolette;
 * `{variant "…"}` anche nei testi) e `chiave==formula`. Quello che non si calcola resta com'è.
 */
export function computeLine(
  line: string,
  variants: TableVariant[],
  choice: VariantChoice
): { text: string; parts: ComputedPart[] } {
  const parts: ComputedPart[] = []
  if (!line.includes('{') && !line.includes('==')) return { text: line, parts }
  /** Il valore di un campo tra graffe; `operand` lo scrive come pezzo di una formula */
  const field = (inner: string, operand: boolean): string | null => {
    const vm = VARIANT_FIELD.exec(inner)
    if (vm) {
      const v = variantValue(vm[1] ?? vm[2], variants, choice)
      if (v === null) return null
      return operand && !isNumber(v) ? JSON.stringify(v) : v
    }
    if (!/\bplayers\b/i.test(inner)) return null
    const expr = inner.replace(/\bplayers\b/gi, String(choice.players))
    if (operand && /^\s*\d+\s*$/.test(expr)) return expr.trim()
    const r = evaluateFormula('=' + expr, {})
    return !r.error && !r.missing.length && isNumber(r.value) ? r.value : null
  }
  let out = ''
  let inQ = false
  let i = 0
  while (i < line.length) {
    const ch = line[i]
    if (ch === '"' && line[i - 1] !== '\\') {
      inQ = !inQ
      out += ch
      i++
      continue
    }
    if (ch === '{') {
      const end = line.indexOf('}', i)
      const inner = end < 0 ? '' : line.slice(i + 1, end)
      if (end > 0 && !inner.includes('{') && (!inQ || VARIANT_FIELD.test(inner))) {
        const v = field(inner, false)
        if (v !== null) {
          parts.push({ at: out.length, orig: line.slice(i, end + 1), value: v })
          out += v
          i = end + 1
          continue
        }
      }
    }
    // chiave==formula: la formula arriva fino al primo spazio fuori da parentesi e virgolette
    if (!inQ && ch === '=' && line[i + 1] === '=' && /[A-Za-z]$/.test(out)) {
      let j = i + 1
      let depth = 0
      let q = false
      while (j < line.length) {
        const c = line[j]
        if (c === '"') q = !q
        else if (!q && c === '(') depth++
        else if (!q && c === ')') depth--
        else if (!q && depth <= 0 && /\s/.test(c)) break
        j++
      }
      const formula = line.slice(i + 1, j)
      let ok = true
      const body = formula.replace(/\{([^{}]*)\}/g, (all, inner: string) => {
        const v = field(inner, true)
        if (v === null) ok = false
        return v ?? all
      })
      const r = ok ? evaluateFormula(body, {}) : null
      if (r && !r.error && !r.missing.length && r.value !== '') {
        out += '='
        parts.push({ at: out.length, orig: formula, value: r.value })
        out += r.value
        i = j
        continue
      }
    }
    out += ch
    i++
  }
  return { text: out, parts }
}

/** Una riga riscritta dall'editor con i calcoli rimessi dove è rimasto il loro valore */
export function restoreComputed(edited: string, computed: string, parts: ComputedPart[]): string {
  let out = edited
  let from = 0
  for (const p of parts) {
    // il valore si cerca con il testo che lo precede (fino a 12 caratteri, poi meno)
    let use = computed.slice(Math.max(0, p.at - 12), p.at)
    let k = -1
    while (use.length) {
      k = out.indexOf(use + p.value, from)
      if (k >= 0) break
      use = use.slice(1)
    }
    if (k < 0) continue
    const at = k + use.length
    const next = out[at + p.value.length]
    if (next && /[\p{L}\p{N}_.]/u.test(next)) continue
    out = out.slice(0, at) + p.orig + out.slice(at + p.value.length)
    from = at + p.orig.length
  }
  return out
}

/** Il numero minimo di giocatori scritto nel file (1 se non c'è) */
const minPlayers = (text: string): number => {
  const m = /^\s*players\s+(\d+)/im.exec(text)
  return m ? Number(m[1]) : 1
}

/** Una riga del file, letta con i blocchi */
interface SourceLine {
  /** Il testo della riga senza la rientranza dei blocchi `when` che la contengono */
  text: string
  /** Quanti caratteri di rientranza si tolgono */
  cut: number
  /** Le righe `when` che la contengono, dalla più esterna (indici nel file) */
  path: number[]
  kind: 'line' | 'when' | 'variant' | 'blank'
}

/** Il file riga per riga, con il blocco `when` di ognuna */
function readLines(text: string): SourceLine[] {
  const lines = text.split('\n')
  const out: SourceLine[] = []
  /** I blocchi aperti: la riga `when`, la sua rientranza, quella delle righe dentro */
  const open: { at: number; indent: number; inner: number | null }[] = []
  lines.forEach((raw, i) => {
    if (!raw.trim()) {
      out.push({ text: '', cut: 0, path: open.map((b) => b.at), kind: 'blank' })
      return
    }
    const ind = indentOf(raw)
    while (open.length && ind <= open[open.length - 1].indent) open.pop()
    if (open.length && open[open.length - 1].inner === null) open[open.length - 1].inner = ind
    const cut = open.length ? open[open.length - 1].inner! : 0
    // la rientranza propria della riga (es. le righe di un'automazione) resta
    const text = raw.replace(/^\s*/, (s) => s.replace(/\t/g, '  ').slice(Math.min(cut, s.length)))
    const path = open.map((b) => b.at)
    if (parseWhenLine(raw)) {
      out.push({ text, cut, path, kind: 'when' })
      open.push({ at: i, indent: ind, inner: null })
      return
    }
    // una riga variant che non si capisce resta una riga: il tavolo la segnala
    out.push({ text, cut, path, kind: parseVariantLine(raw) ? 'variant' : 'line' })
  })
  return out
}

/** Le righe attive per una scelta: testo effettivo e, per ogni sua riga, la riga del file */
export function effectiveTable(
  text: string,
  choice: VariantChoice | 'all'
): { lines: string[]; source: number[]; cut: number[]; parts: ComputedPart[][] } {
  const variants = variantsOf(text)
  const calc: VariantChoice =
    choice === 'all' ? { players: minPlayers(text), picks: defaultPicks(variants) } : choice
  const all = text.split('\n')
  const read = readLines(text)
  const holds = new Map<number, boolean>()
  // 'all': tutte le righe di tutti i casi, per segnalare quelle che non si capiscono
  const active = (path: number[]): boolean =>
    choice === 'all' ||
    path.every((at) => {
      if (!holds.has(at)) holds.set(at, whenHolds(parseWhenLine(all[at])!, variants, choice))
      return holds.get(at)!
    })
  const lines: string[] = []
  const source: number[] = []
  const cut: number[] = []
  const parts: ComputedPart[][] = []
  read.forEach((l, i) => {
    if (l.kind === 'when' || l.kind === 'variant') return
    if (!active(l.path)) return
    const c = computeLine(l.text, variants, calc)
    lines.push(c.text)
    parts.push(c.parts)
    source.push(i)
    cut.push(l.cut)
  })
  return { lines, source, cut, parts }
}

/** Il file ha varianti, blocchi `when` o calcoli da fare prima di leggerlo? */
export function hasVariants(text: string): boolean {
  const lines = text.split('\n')
  if (lines.some((l) => head(l) === 'variant' || head(l) === 'when')) return true
  const probe: VariantChoice = { players: 2, picks: {} }
  return lines.some((l) => computeLine(l, [], probe).parts.length > 0)
}

/** Una riga per confrontarla: senza commento in fondo, spazi ridotti */
export const lineKey = (l: string): string => splitComment(l).code.trim().replace(/\s+/g, ' ')
const key = lineKey
const loose = (l: string): string => key(l).split(' ').slice(0, 2).join(' ')

/**
 * Il file dopo che l'editor ha riscritto il testo effettivo di una scelta: le righe ritrovate (uguali,
 * poi con le stesse prime due parole) restano nel loro blocco `when`, quelle nuove vanno tra le comuni
 * (o nel blocco che `place` indica, per «Solo se…»), quelle sparite escono; le righe degli altri casi,
 * le righe `variant` e `when` restano dove erano.
 */
export function mergeEdited(
  text: string,
  choice: VariantChoice,
  edited: string,
  place?: (line: string) => string | null | undefined,
  /**
   * Modifiche fatte «dentro» un caso (`players = 2`, `"Breve"`…): le righe senza «Solo se…» (turni,
   * regole delle caselle, punteggi, automazioni intere) cambiate, nuove o tolte valgono solo lì; per
   * gli altri casi resta la riga di prima, sotto la condizione opposta
   */
  ctx?: {
    cond: string
    neg: string
    /**
     * Il testo che l'editor scriveva prima delle modifiche: una riga uguale a una di queste non è
     * cambiata, anche se nel file era scritta in un altro modo (`turns first=random` → `turns`)
     */
    base?: string
  }
): string {
  if (!hasVariants(text) && !place && !ctx) return edited
  const all = text.split('\n')
  const read = readLines(text)
  const eff = effectiveTable(text, choice)
  const effSet = new Set(eff.source)
  /** Il testo calcolato di ogni riga attiva, e i suoi calcoli */
  const comp = new Map<number, { text: string; parts: ComputedPart[] }>()
  eff.source.forEach((s, k) => comp.set(s, { text: eff.lines[k], parts: eff.parts[k] }))
  const next = edited.split('\n')
  // ogni riga nuova ritrova (se può) la sua riga del file
  const match = new Map<number, number>()
  const used = new Set<number>()
  for (const pass of [key, loose])
    next.forEach((l, i) => {
      if (match.has(i) || !l.trim()) return
      const want = pass(l)
      const j = eff.source.find(
        (s) => !used.has(s) && read[s].kind === 'line' && pass(comp.get(s)!.text) === want
      )
      if (j === undefined) return
      match.set(i, j)
      used.add(j)
    })
  // una riga con «Solo se…» che nel file sta in un blocco spento per questa scelta (l'editor la
  // mostra lo stesso) ritrova la sua riga: quella prende il posto della vecchia, che non resta doppia
  const taken = new Set<number>()
  const placed = new Set<number>()
  const known = variantsOf(text)
  if (place)
    for (const pass of [key, loose])
      next.forEach((l, i) => {
        if (match.has(i) || placed.has(i) || !l.trim() || place(l) === undefined) return
        const want = pass(l)
        const j = read.findIndex(
          (r, s) =>
            r.kind === 'line' &&
            !effSet.has(s) &&
            !taken.has(s) &&
            r.path.length > 0 &&
            pass(computeLine(r.text, known, choice).text) === want
        )
        if (j < 0) return
        taken.add(j)
        placed.add(i)
      })
  // le righe del file che non sono nel testo effettivo (altri casi, variant, when) restano,
  // agganciate all'ultima riga attiva che le precede e che c'è ancora
  const kept = new Set(match.values())
  const own = (l: string): number => /^\s*/.exec(l)![0].length
  /** Nel caso il blocco c'è già: la riga si cambia lì dov'è */
  const inCtx = (path: number[]): boolean =>
    !!ctx && path.some((at) => condText([all[at]]) === ctx.cond.trim())
  /** Righe tolte dentro un caso: restano per gli altri (una riga rientrata solo col suo blocco) */
  const gone = new Set<number>()
  /** Le righe che l'editor scriveva già prima: quelle non sono modifiche fatte nel caso */
  const before = new Map<string, number>()
  const beforeLoose = new Set<string>()
  for (const l of (ctx?.base ?? '').split('\n'))
    if (l.trim()) {
      before.set(key(l), (before.get(key(l)) ?? 0) + 1)
      beforeLoose.add(loose(l))
    }
  const nextLoose = new Set(next.filter((l) => l.trim()).map(loose))
  if (ctx) {
    let headGone = false
    read.forEach((l, i) => {
      if (l.kind !== 'line' || !effSet.has(i)) return
      const top = own(l.text) === 0
      // tolta nel caso: c'era nel testo di prima dell'editor e ora non c'è più
      const out =
        !kept.has(i) &&
        !inCtx(l.path) &&
        (ctx.base === undefined ||
          (beforeLoose.has(loose(comp.get(i)!.text)) && !nextLoose.has(loose(comp.get(i)!.text))))
      if (top) headGone = out
      if (out && (top || headGone)) gone.add(i)
    })
  }
  const after = new Map<number, number[]>()
  let anchor = -1
  read.forEach((l, i) => {
    if (effSet.has(i) && !gone.has(i)) {
      if (kept.has(i)) anchor = i
      return
    }
    if (l.kind === 'when' || l.kind === 'blank' || taken.has(i)) return
    const list = after.get(anchor) ?? []
    list.push(i)
    after.set(anchor, list)
  })
  type Entry = { text: string; path: number[]; extra?: string }
  const entries: Entry[] = []
  const pushKept = (a: number): void => {
    for (const s of after.get(a) ?? [])
      entries.push({
        text: read[s].text,
        path: read[s].path,
        ...(gone.has(s) ? { extra: `when ${ctx!.neg}` } : {})
      })
  }
  pushKept(-1)
  let lastPath: number[] = []
  /** La riga in alto del blocco (es. `automation`) è nuova dentro il caso: le sue righe la seguono */
  let headNew = false
  next.forEach((l, i) => {
    if (!l.trim()) {
      entries.push({ text: '', path: lastPath })
      return
    }
    const s = match.get(i)
    const wanted = place?.(l)
    let path = s !== undefined ? read[s].path : []
    let extra: string | undefined
    // una riga che l'editor scriveva già uguale non è una modifica (si conta una volta sola)
    const same = (before.get(key(l)) ?? 0) > 0
    if (same) before.set(key(l), before.get(key(l))! - 1)
    if (wanted !== undefined) {
      // «Solo se…»: null = tra le comuni, un testo = la riga `when` da usare
      path = []
      if (wanted) extra = wanted
      headNew = false
    } else if (ctx && !inCtx(path) && !same) {
      const top = own(l) === 0
      const fresh = s === undefined
      const changed = !fresh && key(l) !== key(comp.get(s!)!.text)
      if (top) headNew = fresh
      if (fresh && (top || headNew)) extra = `when ${ctx.cond}`
      else if (changed && top && !(next[i + 1] && own(next[i + 1]) > 0 && next[i + 1].trim())) {
        // la riga di prima per gli altri casi, quella nuova solo in questo
        entries.push({ text: read[s!].text, path, extra: `when ${ctx.neg}` })
        extra = `when ${ctx.cond}`
      }
    }
    // una riga che l'editor non ha cambiato torna com'era scritta, coi calcoli; una cambiata
    // riprende i calcoli il cui valore è rimasto
    let line = l
    if (s !== undefined) {
      const c = comp.get(s)!
      if (c.parts.length)
        line =
          key(l) === key(c.text)
            ? /^\s*/.exec(l)![0] + read[s].text.trim()
            : restoreComputed(l, c.text, c.parts)
    } else {
      // una copia di una riga (lo stesso elemento cambiato solo in un caso) riprende i suoi calcoli
      const twin = eff.source.find(
        (t) =>
          read[t].kind === 'line' &&
          comp.get(t)!.parts.length &&
          loose(comp.get(t)!.text) === loose(l)
      )
      if (twin !== undefined) line = restoreComputed(l, comp.get(twin)!.text, comp.get(twin)!.parts)
    }
    entries.push({ text: line, path, ...(extra ? { extra } : {}) })
    lastPath = path
    if (s !== undefined) pushKept(s)
  })
  // si riscrive: una riga `when` ogni volta che il blocco cambia
  const out: string[] = []
  let open: string[] = []
  const pad = (n: number): string => '  '.repeat(n)
  for (const e of entries) {
    const squash = (l: string): string => l.trim().replace(/\s+/g, ' ')
    const heads = [...e.path.map((at) => squash(all[at])), ...(e.extra ? [squash(e.extra)] : [])]
    if (!e.text.trim()) {
      out.push('')
      continue
    }
    let same = 0
    while (same < open.length && same < heads.length && open[same] === heads[same]) same++
    for (let k = same; k < heads.length; k++) out.push(pad(k) + heads[k])
    open = heads
    out.push(pad(heads.length) + e.text)
  }
  // niente righe vuote doppie o in fondo
  return out
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s+$/, '')
}

/** Le condizioni di una riga `when` senza la parola `when` (più blocchi uno dentro l'altro: unite) */
const condText = (lines: string[]): string =>
  lines
    .map((l) =>
      splitComment(l)
        .code.trim()
        .replace(/^when\s+/i, '')
    )
    .join(' ')

/**
 * Per le righe attive dentro un blocco `when`, il testo della condizione (es. `players = 2 "Esperta"`):
 * cercate con la riga calcolata intera e, se non c'è, con le sue prime due parole
 */
export function conditionsOf(text: string, choice: VariantChoice): Conditions {
  const all = text.split('\n')
  const read = readLines(text)
  const eff = effectiveTable(text, choice)
  const exact = new Map<string, string>()
  const looseMap = new Map<string, string>()
  const common = new Set<string>()
  eff.source.forEach((s, k) => {
    const path = read[s].path
    if (read[s].kind !== 'line') return
    if (!path.length) {
      common.add(key(eff.lines[k]))
      common.add(loose(eff.lines[k]))
      return
    }
    const cond = condText(path.map((at) => all[at]))
    exact.set(key(eff.lines[k]), cond)
    if (!looseMap.has(loose(eff.lines[k]))) looseMap.set(loose(eff.lines[k]), cond)
  })
  return { exact, loose: looseMap, common }
}

export interface Conditions {
  exact: Map<string, string>
  loose: Map<string, string>
  /** Le righe comuni, intere e per prime due parole */
  common: Set<string>
}

/** Trova la condizione di una riga scritta dall'editor; null = vale sempre */
export function conditionOf(line: string, conds: Conditions): string | null {
  const exact = conds.exact.get(key(line))
  if (exact !== undefined) return exact
  if (conds.common.has(key(line)) || conds.common.has(loose(line))) return null
  return conds.loose.get(loose(line)) ?? null
}

/** Una condizione scritta in un campo («Solo se…»): valida se si legge come riga `when` */
export function validCondition(cond: string): boolean {
  return !cond.trim() || parseWhenLine(`when ${cond.trim()}`) !== null
}

/** La condizione in breve, per le etichette: senza virgolette */
export const conditionLabel = (cond: string): string =>
  cond
    .replace(/"([^"]*)"/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()

/** La riga `variant` di una variante */
export const variantLine = (v: TableVariant): string =>
  [
    'variant',
    ...[v.name, ...v.options].map((x) => JSON.stringify(x)),
    ...(v.when ? ['when', v.when] : [])
  ].join(' ')

/** Le varianti sono cambiate rispetto al file? */
export function variantsChanged(text: string, now: TableVariant[]): boolean {
  const plain = (list: TableVariant[]): string =>
    JSON.stringify(list.map((v) => [v.name, v.options, v.when ?? '']))
  return plain(variantsOf(text)) !== plain(now)
}

/**
 * Il file con le varianti cambiate nell'editor: le righe `variant` riscritte (al posto della prima),
 * i nomi e le voci rinominati seguiti nelle righe `when`, `if variant` e nei campi `{variant "…"}`
 */
export function applyVariants(text: string, now: TableVariant[]): string {
  /** Rinomine dei nomi (per `{variant "…"}`) e dei nomi scelti (voci e interruttori, per when/if) */
  const names = new Map<string, string>()
  const picks = new Map<string, string>()
  for (const v of now) {
    if (v.was !== undefined && v.was !== v.name) {
      names.set(v.was.toLowerCase(), v.name)
      if (!v.options.length && !v.wasOptions?.length) picks.set(v.was.toLowerCase(), v.name)
    }
    const old = v.wasOptions
    if (old && old.length === v.options.length)
      old.forEach((o, k) => {
        if (o !== v.options[k]) picks.set(o.toLowerCase(), v.options[k])
      })
  }
  const swapQuoted = (line: string, map: Map<string, string>): string =>
    line.replace(/"((?:[^"\\]|\\.)*)"/g, (all, inner: string) => {
      const to = map.get(inner.toLowerCase())
      return to !== undefined ? JSON.stringify(to) : all
    })
  const out: string[] = []
  let placed = false
  for (const line of text.split('\n')) {
    if (parseVariantLine(line)) {
      if (!placed) out.push(...now.map(variantLine))
      placed = true
      continue
    }
    let l = line
    if (head(l) === 'when') l = swapQuoted(l, picks)
    else if (/^\s*if\s+variant\s/i.test(l)) l = swapQuoted(l, picks)
    l = l.replace(
      /\{(\s*variant\s+)(\\?")([^"\\]*)(\\?")(\s*)\}/gi,
      (all, a: string, q1: string, n: string, q2: string, b: string) => {
        const to = names.get(n.toLowerCase())
        return to !== undefined ? `{${a}${q1}${to}${q2}${b}}` : all
      }
    )
    out.push(l)
  }
  if (!placed && now.length) {
    // le righe nuove dopo `players`, o in cima
    const at = out.findIndex((l) => head(l) === 'players')
    out.splice(at + 1, 0, ...now.map(variantLine))
  }
  return out.join('\n')
}

/** Il contrario di una condizione di un solo termine (`"X"`, `not "X"`, `players = 2`…); null se non si sa */
export function negateCondition(cond: string): string | null {
  const c = cond.trim()
  let m = /^not\s+("(?:[^"\\]|\\.)*")$/i.exec(c)
  if (m) return m[1]
  if (/^"(?:[^"\\]|\\.)*"$/.test(c)) return `not ${c}`
  m = /^players\s*(>=|<=|!=|=|>|<)\s*(\d+)$/i.exec(c)
  if (!m) return null
  const neg: Record<string, string> = {
    '=': '!=',
    '!=': '=',
    '>=': '<',
    '<': '>=',
    '<=': '>',
    '>': '<='
  }
  return `players ${neg[m[1]]} ${m[2]}`
}

/** Due condizioni insieme (tutte e due vere); null = sempre */
export const andCondition = (a: string | null | undefined, b: string | null): string | null =>
  [a, b].filter((x): x is string => !!x && !!x.trim()).join(' ') || null

/** La condizione contiene già quel termine? */
export const hasTerm = (cond: string | null | undefined, term: string): boolean =>
  !!cond && ` ${cond.replace(/\s+/g, ' ')} `.includes(` ${term.replace(/\s+/g, ' ')} `)

/** I casi in cui si possono fare modifiche, dal caso guardato: le voci scelte e i giocatori */
export function editContexts(
  variants: TableVariant[],
  choice: VariantChoice,
  ranged: boolean
): string[] {
  const out: string[] = []
  for (const v of variants) {
    if (!variantAvailable(v, choice.players)) continue
    const p = choice.picks[v.name] ?? (v.options.length ? v.options[0] : false)
    if (v.options.length) out.push(JSON.stringify(String(p)))
    else if (p === true) out.push(JSON.stringify(v.name))
  }
  if (ranged) out.push(`players = ${choice.players}`)
  return out
}
