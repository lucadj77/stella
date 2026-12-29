// Lo schema di un file tables/<nome>.table e il suo controllo: righe che non si capiscono e set che
// il progetto non ha. Lo usano l'app (avviso nella barra del tavolo) e `stella check`.
import { evaluateFormula } from './model/formula'
import { rowToCard } from './model/bind'
import { copiesColumn } from './model/copies'
import { anatomyCardSource, findCard, isMessage, parseCardRef } from './model/document'
import { msg, type Message } from './messages'
import type { LoadedSet } from './project'
import {
  parseTableSchema,
  seatChoices,
  seatPick,
  withRow,
  type TableArea,
  type TableSchema
} from './tableSchema'
import { pickDist } from './tableAuto'
import {
  defaultPicks,
  effectiveTable,
  hasVariants,
  variantsOf,
  type VariantChoice
} from './tableVariants'

/**
 * Lo schema di un file tables/<nome>.table: con le varianti, quello della scelta data (di base la
 * prima voce di ogni variante e il numero minimo di giocatori); 'all' legge le righe di tutti i casi,
 * per segnalare quelle che non si capiscono
 */
export function tableFileSchema(text: string, choice?: VariantChoice | 'all'): TableSchema {
  const all = text.split('\n')
  const offsets: number[] = []
  let at = 0
  for (const l of all) {
    offsets.push(at)
    at += l.length + 1
  }
  if (!hasVariants(text)) return parseTableSchema(all, offsets)
  const variants = variantsOf(text)
  let pick = choice
  if (!pick) {
    const base = parseTableSchema(effectiveTable(text, 'all').lines, offsets)
    pick = { players: base.players.min, picks: defaultPicks(variants) }
  }
  const eff = effectiveTable(text, pick)
  const schema = parseTableSchema(
    eff.lines,
    eff.source.map((s, k) => offsets[s] + eff.cut[k])
  )
  return { ...schema, variants }
}

/**
 * Le righe (da 1) che lo schema non capisce. Con le varianti si legge tutto insieme, ma una riga
 * che lì sembra sbagliata (per esempio la stessa griglia in due blocchi `when players`) va bene se
 * c'è e si capisce almeno con un numero di giocatori o una scelta di varianti
 */
export function tableBadLines(text: string): number[] {
  const lineOf = (from: number): number => text.slice(0, from).split('\n').length
  const lines = (s: TableSchema): number[] => [...new Set(s.bad.map((b) => lineOf(b.from)))]
  if (!hasVariants(text)) return lines(tableFileSchema(text))
  const allBad = lines(tableFileSchema(text, 'all'))
  if (!allBad.length) return []
  const variants = variantsOf(text)
  const base = defaultPicks(variants)
  const { min, max } = tableFileSchema(text, 'all').players
  const pickSets: Record<string, string | boolean>[] = [base]
  for (const v of variants)
    for (const o of v.options.length ? v.options : [true])
      if (o !== base[v.name]) pickSets.push({ ...base, [v.name]: o })
  const good = new Set<number>()
  for (let players = min; players <= Math.min(max, min + 12); players++)
    for (const picks of pickSets) {
      const choice: VariantChoice = { players, picks }
      const bad = new Set(lines(tableFileSchema(text, choice)))
      for (const s of effectiveTable(text, choice).source) if (!bad.has(s + 1)) good.add(s + 1)
    }
  return allBad.filter((n) => !good.has(n))
}

/** Un problema di un file del tavolo: la riga (da 1) e cosa non va */
export interface TableProblem {
  line: number
  problem: string
}

/** Il set di un riferimento a una carta (`Set/3?side=back`, `Set`); null per i pezzi generici (`@d6`) */
export function refSetName(ref: string): string | null {
  if (ref.startsWith('@')) return null
  const path = ref.split('?')[0]
  const cut = path.lastIndexOf('/')
  // la riga dopo la barra può essere un numero, {seat} o un calcolo
  const name = cut > 0 ? path.slice(0, cut) : path
  try {
    return decodeURIComponent(name)
  } catch {
    return name
  }
}

/**
 * I problemi di un file del tavolo: le righe che non si capiscono (con le varianti, quelle che non
 * vanno in nessun caso) e i set nominati da carte, mazzi, dadi, riserve, sacchetti e griglie che il
 * progetto non ha
 */
export function tableProblems(text: string, sets: string[]): TableProblem[] {
  const out: TableProblem[] = tableBadLines(text).map((line) => ({
    line,
    problem: 'line not understood'
  }))
  const known = new Set(sets)
  const lines = text.split('\n')
  const missing = new Set<string>()
  const s = tableFileSchema(text, hasVariants(text) ? 'all' : undefined)
  for (const a of s.areas) {
    const refs = [
      ...a.setup.items.flatMap((i) => ('cards' in i ? i.cards : 'card' in i ? [i.card] : [])),
      ...a.supplies.map((x) => x.card),
      ...a.bags.flatMap((b) => b.items.map((i) => i.card))
    ]
    // {seat:A|B}: ogni voce è un set da controllare (una voce vuota non dà niente a quel posto)
    const names = refs
      .flatMap(seatChoices)
      .filter((r) => r && !r.startsWith('/') && !r.startsWith('?'))
      .map(refSetName)
      .filter((n): n is string => n !== null)
    for (const t of a.tokens) if (t.kind === 'die' && !t.ref.startsWith('@')) names.push(t.ref)
    for (const g of a.grids) if ('set' in g.cell) names.push(g.cell.set)
    for (const e of Object.values(a.extras)) for (const w of e.with ?? []) names.push(w)
    for (const n of names) if (n && !known.has(n)) missing.add(n)
    // `grid … on=@nome`: il componente deve stare nella stessa area
    for (const g of a.grids)
      if (g.on && !a.setup.items.some((it) => it.name === g.on)) {
        const at = lines.findIndex(
          (l) => !/^\s*\/\//.test(l) && new RegExp(`^\\s*grid\\s+${g.name}\\b`).test(l)
        )
        out.push({
          line: at + 1,
          problem: `grid "${g.name}": component "@${g.on}" not found in its area`
        })
      }
  }
  out.push(...calcProblems(s, lines))
  out.push(...pickProblems(s, lines))
  for (const n of missing) {
    const enc = n.replace(/%/g, '%25').replace(/ /g, '%20')
    const at = lines.findIndex((l) => !/^\s*\/\//.test(l) && (l.includes(n) || l.includes(enc)))
    out.push({ line: at + 1, problem: `set "${n}" not found in the project` })
  }
  return out.sort((x, y) => x.line - y.line)
}

/** I posti con un nome nello schema: griglie, elementi, mani, segnalini, riserve */
function placeNames(s: TableSchema): Set<string> {
  const out = new Set<string>(['area', 'hand', 'common', 'table'])
  for (const a of s.areas) {
    const lists: unknown[][] = [
      a.setup.items,
      a.grids,
      a.hands,
      a.tokens,
      a.supplies,
      a.fills,
      a.bags
    ]
    for (const list of lists)
      for (const x of list) {
        const name = (x as { name?: unknown }).name
        if (typeof name === 'string' && name) out.add(name.replace(/^@/, '').toLowerCase())
      }
  }
  return out
}

/**
 * I problemi dei calcoli (`calc nome = formula`): formule che non si leggono, posti che non ci sono,
 * {calc.nome} e `if calc nome` che nominano un calcolo che non c'è
 */
function calcProblems(s: TableSchema, lines: string[]): TableProblem[] {
  const out: TableProblem[] = []
  const calcs = s.calcs ?? []
  const names = new Set(calcs.map((c) => c.name.toLowerCase()))
  const places = placeNames(s)
  const lineOf = (re: RegExp): number => {
    const at = lines.findIndex((l) => !/^\s*\/\//.test(l) && re.test(l))
    return at + 1
  }
  const esc = (t: string): string => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const NAME = '[\\p{L}\\p{N}_-]+'
  for (const c of calcs) {
    const line = lineOf(new RegExp(`^\\s*calc\\s+${esc(c.name)}\\s*=`, 'iu'))
    const fn = new RegExp(
      `\\b(?:COUNT|SUM|DISTINCT)\\(\\s*(@?${NAME})(\\[[^\\[\\]]*\\.\\.[^\\[\\]]*\\])?`,
      'giu'
    )
    for (const m of c.formula.matchAll(fn)) {
      const place = m[1].replace(/^@/, '').toLowerCase()
      const ok = m[2]
        ? [...places].some((p) => p.startsWith(place) && /^\d+$/.test(p.slice(place.length)))
        : places.has(place)
      if (!ok)
        out.push({
          line,
          problem: `calc "${c.name}": place "${m[1]}${m[2] ? '[…]' : ''}" not found`
        })
    }
    // la forma della formula: posti, segnalini e campi diventano 1
    const shape = c.formula
      .replace(new RegExp(`\\b(COUNT|SUM|DISTINCT)\\((?:[^()]|\\([^()]*\\))*\\)`, 'giu'), '1')
      .replace(new RegExp(`@${NAME}`, 'gu'), '1')
      .replace(/\{[^{}]*\}/g, '1')
    const r = evaluateFormula(`=${shape}`, {})
    if (r.error) out.push({ line, problem: `calc "${c.name}": ${r.error}` })
    for (const m of c.formula.matchAll(/\{calc\.([^{}]+)\}/giu))
      if (!names.has(m[1].trim().toLowerCase()))
        out.push({ line, problem: `calc "${m[1]}" not found` })
  }
  // {calc.nome} e `if calc nome` nelle automazioni
  lines.forEach((l, k) => {
    if (/^\s*\/\//.test(l) || /^\s*calc\s/i.test(l)) return
    for (const m of l.matchAll(/\{calc\.([^{}]+)\}/giu))
      if (!names.has(m[1].trim().toLowerCase()))
        out.push({ line: k + 1, problem: `calc "${m[1]}" not found` })
    const cond = /\bif\s+(?:not\s+)?calc\s+([\p{L}\p{N}_]+)/iu.exec(l)
    if (cond && !names.has(cond[1].toLowerCase()))
      out.push({ line: k + 1, problem: `calc "${cond[1]}" not found` })
  })
  return out
}

/**
 * I problemi dei filtri di `pick` che il tavolo non dice: il pezzo di `near=` che non c'è, `dist=` e
 * `diag=` scritti male (o senza `near=`), una formula di `if=` che non si legge
 */
function pickProblems(s: TableSchema, lines: string[]): TableProblem[] {
  const out: TableProblem[] = []
  const places = placeNames(s)
  for (const a of s.automations ?? []) {
    const f = a.pick?.filters
    if (!f) continue
    // la riga del pick: la prima riga `pick` dopo l'intestazione dell'automazione
    const head = lines.findIndex((l) =>
      new RegExp(`^\\s*automation\\s+"${a.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(l)
    )
    const at = lines.findIndex((l, k) => k > head && /^\s+pick\s/i.test(l))
    const line = at + 1
    const say = (problem: string): void => {
      out.push({ line, problem: `pick in "${a.name}": ${problem}` })
    }
    if (f.near !== undefined) {
      const name = f.near.replace(/^@/, '').toLowerCase()
      if (!f.near.startsWith('@')) say(`near=${f.near}: write the piece as @name`)
      else if (name !== 'this' && !name.includes('{') && !places.has(name))
        say(`near=${f.near}: place not found`)
    } else if (f.dist !== undefined || f.diag !== undefined) say('dist= and diag= need near=@piece')
    if (f.dist !== undefined && !pickDist(f.dist))
      say(`dist=${f.dist}: write a number of steps (2) or a range (1..3)`)
    if (f.diag !== undefined && !/^(yes|no|si|sì|true|false|1|0)$/i.test(f.diag))
      say(`diag=${f.diag}: write yes or no`)
    if (f.if !== undefined) {
      // la forma della formula: campi e calcoli diventano 1
      const shape = f.if
        .trim()
        .replace(/^=/, '')
        .replace(/\{[^{}]*\}/g, '1')
      const r = evaluateFormula(`=${shape}`, {})
      if (!shape.trim()) say('if= is empty')
      else if (r.error) say(`if=${f.if}: ${r.error}`)
    }
  }
  return out
}

/** Una carta dello schema che il tavolo non riesce a mettere, o che chiede più copie di quante ce ne sono */
export interface TableCardProblem {
  line: number
  /** Il riferimento com'è scritto (con {seat} già sostituito) */
  ref: string
  message: Message
}

/** I riferimenti alle carte di un'area per un posto (da 0; null = area comune), con la riga */
function areaCardRefs(
  a: TableArea,
  seat: number | null,
  lineOf: (from: number) => number,
  lines: string[]
): { ref: string; line: number; placed: boolean }[] {
  const out: { ref: string; line: number; placed: boolean }[] = []
  const fix = (ref: string): string =>
    seat === null ? ref : seatPick(ref, seat).replaceAll('{seat}', String(seat + 1))
  const findLine = (ref: string): number =>
    lines.findIndex((l) => !/^\s*\/\//.test(l) && l.includes(ref)) + 1
  for (const it of a.setup.items) {
    // i mazzi prendono tutto il set: il set lo controlla tableProblems
    const refs = it.kind === 'card' ? [it.card] : 'cards' in it ? it.cards : []
    for (const r of refs) out.push({ ref: fix(r), line: lineOf(it.from), placed: true })
  }
  // riserve e sacchetti non tolgono carte ai mazzi: si controlla solo che la carta ci sia
  for (const s of a.supplies) out.push({ ref: fix(s.card), line: findLine(s.card), placed: false })
  for (const b of a.bags)
    for (const i of b.items) out.push({ ref: fix(i.card), line: findLine(i.card), placed: false })
  // un set mancante e un posto senza voce in {seat:A|B} li dice già tableProblems
  return out.filter((x) => x.ref && !x.ref.startsWith('@') && !x.ref.startsWith('/'))
}

/**
 * Le carte dello schema del tavolo che non si trovano nel loro set (`card Set/5` con un set di 3
 * righe, `card Set/Nome=X` senza X) e quelle messe più volte delle copie del set. Con `choice`
 * per quella partita (giocatori e varianti), se no per tutti i numeri di giocatori.
 */
export function tableCardProblems(
  text: string,
  sets: LoadedSet[],
  choice?: VariantChoice
): TableCardProblem[] {
  const lineOf = (from: number): number => text.slice(0, from).split('\n').length
  const lines = text.split('\n')
  // un set che non c'è lo segnala già tableProblems
  const known = (ref: string): boolean => {
    const name = refSetName(ref)?.trim().toLowerCase()
    return sets.some((s) => s.name.trim().toLowerCase() === name)
  }
  const out: TableCardProblem[] = []
  const seen = new Set<string>()
  const add = (p: TableCardProblem): void => {
    const key = `${p.line}|${p.ref}|${p.message.key}`
    if (seen.has(key)) return
    seen.add(key)
    out.push(p)
  }
  const variants = hasVariants(text) ? variantsOf(text) : []
  const all = tableFileSchema(text, variants.length ? 'all' : undefined)
  // la partita in corso: solo il suo numero di giocatori e le sue varianti
  const passes: { n: number; count: boolean; s: TableSchema }[] = []
  if (choice)
    passes.push({
      n: choice.players,
      count: true,
      s: variants.length ? tableFileSchema(text, choice) : all
    })
  else {
    const { min, max } = all.players
    for (let n = min; n <= Math.min(max, min + 12); n++)
      passes.push({
        n,
        count: true,
        s: variants.length
          ? tableFileSchema(text, { players: n, picks: defaultPicks(variants) })
          : all
      })
    // con le varianti le copie si contano per la scelta di base, le righe si leggono tutte
    if (variants.length) passes.push({ n: Math.min(max, min + 12), count: false, s: all })
  }
  for (const { n, count, s } of passes) {
    // quante volte lo schema mette ogni carta sul tavolo
    const used = new Map<string, { n: number; ref: string; line: number; copies: number }>()
    for (const a of s.areas)
      for (const seat of a.kind === 'common' ? [null] : Array.from({ length: n }, (_, k) => k))
        for (const r of areaCardRefs(a, seat, lineOf, lines)) {
          if (!known(r.ref)) continue
          const ref = parseCardRef(anatomyCardSource(withRow(r.ref)))
          if (isMessage(ref)) {
            add({ line: r.line, ref: r.ref, message: msg('table.card.badRef', { ref: r.ref }) })
            continue
          }
          const found = findCard(ref, sets)
          if (isMessage(found)) {
            add({ line: r.line, ref: r.ref, message: found })
            continue
          }
          if (!r.placed || !count) continue
          const key = `${found.set.name}\u0000${found.row}`
          const u = used.get(key)
          if (u) u.n++
          else {
            const data = found.set.data!
            const copies = rowToCard(
              data.headers,
              data.rows[found.row],
              copiesColumn(found.set)
            ).amount
            used.set(key, { n: 1, ref: r.ref, line: r.line, copies })
          }
        }
    for (const u of used.values())
      if (u.n > u.copies)
        add({
          line: u.line,
          ref: u.ref,
          message: msg('table.card.tooMany', { ref: u.ref, n: u.n, players: n, copies: u.copies })
        })
  }
  return out.sort((x, y) => x.line - y.line)
}
