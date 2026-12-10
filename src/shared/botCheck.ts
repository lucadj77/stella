// Il controllo di un profilo di bot (tables/bot/<nome>.bot) per `stella check`: righe che non si
// capiscono, tavoli che non ci sono, e passi, posti e pulsanti che i tavoli del profilo non hanno.
import { botOutline, moveForm, ruleForm } from './botEdit'
import { botFits, parseBot } from './tableBot'
import { tableFileSchema } from './tableCheck'
import type { TableSchema } from './tableSchema'

export interface BotProblem {
  line: number
  problem: string
}

/** I posti che si possono nominare con @ su un tavolo */
function placesOf(s: TableSchema): Set<string> {
  const out = new Set(['table', 'common', 'area', 'hand', 'this'])
  for (const a of s.areas) {
    if (a.label) out.add(a.label.toLowerCase())
    for (const g of a.grids) if (g.name) out.add(g.name.toLowerCase())
    for (const it of a.setup.items) if (it.name) out.add(it.name.toLowerCase())
    for (const x of a.tokens) if (x.name) out.add(x.name.toLowerCase())
    for (const x of a.supplies) if (x.name) out.add(x.name.toLowerCase())
  }
  return out
}

export function botProblems(
  text: string,
  name: string,
  tables: { name: string; text: string }[]
): BotProblem[] {
  const bot = parseBot(text, name)
  const out: BotProblem[] = bot.bad.map((b) => ({ line: b.line, problem: 'line not understood' }))
  const outline = botOutline(text)
  const headLine = (outline.header?.line ?? 0) + 1
  const known = new Set(tables.map((t) => t.name))
  for (const t of bot.tables)
    if (!known.has(t))
      out.push({ line: headLine, problem: `table "${t}" not found in the project` })
  const fit = tables.filter((t) => botFits(bot, t.name))
  if (!fit.length) return out.sort((a, b) => a.line - b.line)
  const schemas = fit.map((t) => {
    try {
      return tableFileSchema(t.text, 'all')
    } catch {
      return null
    }
  })
  const ok = schemas.filter((s): s is TableSchema => !!s)
  const steps = new Set(ok.flatMap((s) => (s.flow?.phases ?? []).flatMap((p) => p.steps)))
  const places = new Set(ok.flatMap((s) => [...placesOf(s)]))
  const buttons = new Set(
    ok.flatMap((s) => s.areas.flatMap((a) => (a.buttons ?? []).map((b) => b.label)))
  )
  const where = fit.length === 1 ? `table "${fit[0].name}"` : 'the tables of the profile'
  const checkPlace = (p: string, line: number): void => {
    if (!p.startsWith('@') || p.includes('{')) return
    const n = p.slice(1).replace(/#\d+$/, '').toLowerCase()
    if (!places.has(n)) out.push({ line, problem: `place "${p}" not found on ${where}` })
  }
  for (const r of outline.rules) {
    const f = ruleForm(r.text)
    if (f.step && !steps.has(f.step))
      out.push({ line: r.line + 1, problem: `step "${f.step}" not found on ${where}` })
    const moves = r.items.flatMap((it) =>
      it.kind === 'move' ? [it] : it.kind === 'group' ? (it.children ?? []) : []
    )
    for (const m of moves) {
      const mf = moveForm(m.text)
      if (!mf) continue
      if (mf.verb === 'press' && mf.text && !buttons.has(mf.text))
        out.push({ line: m.line + 1, problem: `button "${mf.text}" not found on ${where}` })
      for (const side of [mf.src, mf.dst, mf.alt])
        if (side?.place) checkPlace(side.place, m.line + 1)
    }
  }
  return out.sort((a, b) => a.line - b.line)
}
