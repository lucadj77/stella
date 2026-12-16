// Lo schema di un file tables/<nome>.table e il suo controllo: righe che non si capiscono e set che
// il progetto non ha. Lo usano l'app (avviso nella barra del tavolo) e `stella check`.
import { parseTableSchema, seatChoices, type TableSchema } from './tableSchema'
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
  }
  for (const n of missing) {
    const enc = n.replace(/%/g, '%25').replace(/ /g, '%20')
    const at = lines.findIndex((l) => !/^\s*\/\//.test(l) && (l.includes(n) || l.includes(enc)))
    out.push({ line: at + 1, problem: `set "${n}" not found in the project` })
  }
  return out.sort((x, y) => x.line - y.line)
}
