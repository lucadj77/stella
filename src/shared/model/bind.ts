import { AMOUNT, parseCopies } from './copies'
import { msg, type Message } from '../messages'
import { parseSlice } from './slice'
import { parseRepeat } from './arrange'
import { translateLayer } from './edit'
import { cellFields, ruleAnchor, ruleCellFields } from './cells'
import { fitFixedGrid, gridGeometry, gridSize, MAX_CELLS } from './grid'
import { isGradient, mapGradientColors } from './gradient'
import { resolveAsset } from './assets'
import { parseCrop } from './crop'
import { isGenericFont, markupFonts } from './fonts'
import { evaluateFormula, truthy, type FormulaNumbers } from './formula'
import { localizeNumber } from './number'
import { cellsList } from './cellRules'
import type { NumberFormatting } from './numberFormat'
import { markupProblems, markupRefs } from './markup'
import { walkLayers } from './normalize'
import { imageBackdrop } from './shapes'
import { splitLanguage, translatedCells, translation, type Localization } from './language'
import { cardTemplate } from './inherit'
import { d4WedgeRows, dieOf } from './dice'
import { systemFields, systemOfSet, usesSide, type ProjectMeta, type SystemInfo } from './system'
import { findCard, isCardSource, isMessage, parseCardRef } from './document'
import type { LoadedSet } from '../project'
import {
  combineFlip,
  imageVariable,
  palette,
  imageStrokeWidth,
  parseImageAttrs,
  resolveColor,
  variableFields,
  PARAMS_KEY,
  DEFAULTS_KEY,
  argumentSegments,
  unquote,
  type Variables
} from './variables'
import {
  PRIMARY_PROPERTY,
  findOption,
  listOptions,
  type CellLook,
  type GridLayer,
  type GroupLayer,
  type Layer,
  type Side,
  type Shadow,
  type Bevel,
  type Stroke,
  type Template,
  type ValueLayer,
  type ValueSource
} from './template'
import { pageEntries, resolvePageRefs, usesPageIndex } from './pageIndex'
import { flowPiece, flowSlots, flowsOf, sameBoxes } from './textFlow'

// Applica una riga del foglio a un template: vedi docs/formato.md, "Fogli dati".

export interface CardData {
  /** Valori della riga per intestazione */
  fields: Record<string, string>
  amount: number
}

export interface BoundCard {
  template: Template
  amount: number
  problems: Message[]
  /** Nome della carta: il campo scelto nel template, o la prima colonna non vuota */
  label: string
}

/** I campi di una riga e le sue copie, dalla colonna `copies` (di base `amount`) */
export function rowToCard(headers: string[], row: string[], copies: string = AMOUNT): CardData {
  const fields: Record<string, string> = {}
  headers.forEach((h, i) => (fields[h] = row[i] ?? ''))
  return { fields, amount: parseCopies(fields[copies]) }
}

/**
 * Una riga di un set applicata al suo template: quello del set, o quello scelto per la carta nella
 * colonna `template`.
 */
export function bindRow(
  headers: string[],
  row: string[],
  setTemplate: Template,
  templates: Template[],
  ctx: BindContext = {}
): BoundCard {
  const { template, problem } = cardTemplate(headers, row, setTemplate, templates, {
    variables: ctx.variables,
    system: ctx.system
  })
  const sheet = ctx.system?.sheet
  const rowTemplate = sheet
    ? (r: number): Template =>
        sheet.rows[r]
          ? cardTemplate(sheet.headers, sheet.rows[r], setTemplate, templates, {
              variables: ctx.variables,
              system: ctx.system
            }).template
          : setTemplate
    : undefined
  const bound = bindCard(template, rowToCard(headers, row, ctx.system?.copies), {
    ...ctx,
    ...(rowTemplate ? { rowTemplate } : {})
  })
  return problem ? { ...bound, problems: [problem, ...bound.problems] } : bound
}

/** Progetto aperto: per controllare stili, immagini e font richiamati dai testi */
export interface BindContext {
  styles?: Record<string, string>
  assets?: string[]
  /** Dice se un font è disponibile: nel progetto, nell'app o installato sul computer */
  hasFont?: (family: string) => boolean
  variables?: Variables
  /** Progetto, set e posizione della carta, per le variabili di sistema */
  system?: SystemInfo
  /** Lingua in cui disegnare la carta, se non è la principale: vedi model/language.ts */
  localization?: Localization
  /** Come si leggono i numeri nelle formule e si scrivono sulla carta: vedi model/numberFormat.ts */
  numbers?: NumberFormatting
  /** Si sta legando uno spicchio di un d4: niente spicchi dentro gli spicchi */
  wedge?: boolean
  /**
   * Le carte del progetto, per i livelli immagine che mostrano un componente (sorgente card:…);
   * senza, quei livelli restano vuoti
   */
  cards?: ProjectCards
  /** I componenti che si stanno già disegnando, uno dentro l'altro: per fermare i giri */
  nesting?: string[]
  /** Il template di un'altra riga del set (da 0): le pagine di un testo che continua */
  rowTemplate?: (row: number) => Template
}

/**
 * Il template di un'altra riga del set della carta, dalle carte del progetto: quando la carta non
 * si lega con bindRow (esportazione, editor). Senza carte del progetto o set, nessuno.
 */
function rowTemplateOf(
  ctx: BindContext,
  system: SystemInfo | undefined
): ((row: number) => Template) | undefined {
  const sheet = system?.sheet
  const set = ctx.cards?.sets.find((s) => s.name === system?.set)
  const setTemplate = set && ctx.cards?.templates.find((t) => t.name === set.template)
  if (!sheet || !setTemplate || !ctx.cards) return undefined
  const templates = ctx.cards.templates
  return (r) =>
    sheet.rows[r]
      ? cardTemplate(sheet.headers, sheet.rows[r], setTemplate, templates, {
          variables: ctx.variables,
          system
        }).template
      : setTemplate
}

/** Set e template del progetto, per disegnare un componente dentro un altro */
export interface ProjectCards {
  sets: LoadedSet[]
  templates: Template[]
  project?: string | ProjectMeta
}

/**
 * Il progetto ha livelli immagine che mostrano un componente (card:… nel template o in una cella)
 * o testi del documento, che possono mostrare carte: solo allora le carte legate dipendono da tutte le altre, e si ridisegnano quando cambiano
 */
export function usesComponents(sets: LoadedSet[], templates: Template[]): boolean {
  const isCard = (v: string): boolean => /^\s*\{?\s*card:/i.test(v)
  for (const t of templates)
    for (const l of walkLayers([...t.front, ...t.back]))
      if ((l.type === 'image' && isCard(l.src)) || (l.type === 'text' && l.blocks)) return true
  return sets.some((s) => s.data?.rows.some((r) => r.some(isCard)))
}

/** Set e template di un progetto caricato, per i livelli che mostrano un componente */
export function projectCards(project: {
  sets: LoadedSet[]
  templates: Template[]
  file: ProjectMeta
}): ProjectCards | undefined {
  if (!usesComponents(project.sets, project.templates)) return undefined
  const { name, author, version } = project.file
  return { sets: project.sets, templates: project.templates, project: { name, author, version } }
}

/**
 * Le carte che un testo del documento può mostrare: i set il cui nome compare nel testo (in una
 * carta, un'anatomia o uno schema), con tutti i template
 */
export function docCards(text: string, cards: ProjectCards): ProjectCards {
  // il contenuto della scatola conta tutti i set, anche se il testo non ne nomina nessuno
  if (/^\s*(```|~~~)\s*components\b/m.test(text)) return cards
  const sets = cards.sets.filter(
    (s) => s.name && (text.includes(s.name) || text.includes(encodeURIComponent(s.name)))
  )
  return { ...cards, sets }
}

/** Quanti componenti uno dentro l'altro si disegnano al massimo */
export const MAX_COMPONENT_NESTING = 3

/** Le opzioni dei numeri per leggere le formule, e per scrivere il risultato se `shown` */
function formulaNumbers(
  numbers: NumberFormatting | undefined,
  shown = false
): FormulaNumbers | undefined {
  if (!numbers) return undefined
  return shown ? numbers : { decimalComma: numbers.decimalComma }
}

/** Progetto e set con i nomi della lingua scelta */
function localizeSystem(system?: SystemInfo, loc?: Localization): SystemInfo | undefined {
  if (!system || !loc) return system
  return {
    ...system,
    project: loc.project ?? system.project,
    set: (system.set !== undefined && loc.sets?.[system.set]) || system.set
  }
}

/** Una formula con = (logica e calcoli) usa i valori della lingua principale */
function isExpression(expr: string): boolean {
  return expr.trimStart().startsWith('=')
}

/**
 * Aspetto di ogni casella secondo le regole della griglia, in ordine: una regola dopo prevale.
 * Le condizioni leggono i campi della carta e quelli della casella. Per ogni casella anche i
 * valori che le regole danno ai livelli del contenuto, per nome. I problemi si segnalano dalla
 * prima casella.
 */
function cellRuleResults(
  grid: GridLayer,
  fields: Record<string, string>,
  say: (m: Message) => void,
  numbers?: NumberFormatting,
  card = 0
): {
  looks: CellLook[]
  values: Record<string, string>[]
  /** Il gruppo di una regola che prende il posto del contenuto, e la regola */
  contents: ({ name: string; rule: number } | null)[]
} {
  const cells = ruleCellFields(grid, fields, formulaNumbers(numbers), card)
  const count = cells.length
  const base: CellLook = {
    fill: grid.fill,
    stroke: grid.stroke,
    radius: grid.radius,
    hidden: false,
    ...(grid.writable ? { writable: true } : {})
  }
  const looks: CellLook[] = []
  const values: Record<string, string>[] = []
  const contents: ({ name: string; rule: number } | null)[] = []
  for (let i = 0; i < count; i++) {
    const f = cells[i]
    let look = base
    let set: Record<string, string> = {}
    let content: { name: string; rule: number } | null = null
    grid.cellRules.forEach((rule, k) => {
      const when = rule.when.trim()
      if (!when) return
      const r = evaluateFormula(
        when.startsWith('=') ? when : `=${when}`,
        f,
        formulaNumbers(numbers)
      )
      if (i === 0) {
        const layer = `${grid.name} (${k + 1})`
        for (const field of r.missing) say(msg('bind.formulaField', { layer, field }))
        if (r.error)
          say(msg('bind.cellRuleError', { layer: grid.name, rule: k + 1, error: r.error }))
      }
      if (r.error || !truthy(r.value)) return
      look = {
        fill: rule.fill !== undefined ? rule.fill : look.fill,
        stroke: rule.stroke !== undefined ? rule.stroke : look.stroke,
        radius: rule.radius ?? look.radius,
        hidden: rule.hidden ?? look.hidden,
        ...((rule.writable ?? look.writable) ? { writable: true } : {})
      }
      if (rule.values) set = { ...set, ...rule.values }
      if (rule.content?.trim()) content = { name: rule.content.trim(), rule: k }
    })
    looks.push(look)
    values.push(set)
    contents.push(content)
  }
  return { looks, values, contents }
}

/**
 * Il valore di una regola senza = è un testo con i {campi}: «+2» o «1-3» restano scritti così,
 * non diventano un calcolo come in una formula senza =.
 */
function ruleValueExpr(v: string): string {
  if (v.trimStart().startsWith('=') || !/[-+*/]/.test(v.replace(/\{[^{}]*\}/g, ''))) return v
  const parts: string[] = []
  let last = 0
  for (const m of v.matchAll(/(?<!\\)\{([^{}*]+)\}/g)) {
    if (m.index > last) parts.push(`"${v.slice(last, m.index).replace(/"/g, '""')}"`)
    parts.push(`{${m[1].trim()}}`)
    last = m.index + m[0].length
  }
  if (last < v.length) parts.push(`"${v.slice(last).replace(/"/g, '""')}"`)
  return '=' + parts.join(' & ')
}

/**
 * Il gruppo del contenuto con i valori delle regole: ogni livello nominato prende il valore come
 * una formula, quindi con i campi della carta e della casella
 */
function withCellValues(group: GroupLayer, values: Record<string, string>): GroupLayer {
  if (!Object.keys(values).length) return group
  const apply = (layers: Layer[]): Layer[] =>
    layers.map((l) => {
      const v = Object.prototype.hasOwnProperty.call(values, l.name) ? values[l.name] : undefined
      const out: Layer =
        v === undefined ? l : { ...l, source: { kind: 'formula', expr: ruleValueExpr(v) } }
      return out.type === 'group' ? { ...out, children: apply(out.children) } : out
    })
  return apply([group])[0] as GroupLayer
}

export { cellFields }

export function bindCard(template: Template, card: CardData, ctx: BindContext = {}): BoundCard {
  const problems: Message[] = []
  const language = ctx.localization?.language
  const system = localizeSystem(ctx.system, ctx.localization)
  // le colonne nome@lingua valgono solo nella loro lingua, al posto della colonna nome
  const cells = Object.entries(card.fields).filter(([h]) => splitLanguage(h).language === null)
  if (language) cells.push(...Object.entries(translatedCells(card.fields, language)))
  const overrides = new Map<string, Map<string, string>>()
  for (const [header, value] of cells) {
    if (value === '' || header === (ctx.system?.copies ?? AMOUNT)) continue
    const dot = header.indexOf('.')
    const layer = dot < 0 ? header : header.slice(0, dot)
    const prop = dot < 0 ? null : header.slice(dot + 1)
    // cella vuota: vale il valore del template; solo spazi svuotano il valore principale, mentre
    // per le altre proprietà (dimensione, colore...) contano come cella vuota
    if (prop !== null && value.trim() === '') continue
    if (!overrides.has(layer)) overrides.set(layer, new Map())
    overrides.get(layer)!.set(prop ?? '', value.trim() === '' ? '' : value)
  }

  // una variabile con il nome di un livello o di una colonna resta nascosta: {nome} è il campo
  if (ctx.variables) {
    const layerNames = new Set(walkLayers([...template.front, ...template.back]).map((l) => l.name))
    for (const name of Object.keys(ctx.variables)) {
      if (layerNames.has(name)) problems.push(msg('bind.variableIsLayer', { name }))
      else if (name in card.fields) problems.push(msg('bind.variableIsColumn', { name }))
    }
  }
  const nums = ctx.numbers
  const front = fieldSets(template, card, ctx.variables, system, 'front', language, nums)
  // {card.side} vale back sul retro: solo allora servono campi a parte
  const back = usesSide(template)
    ? fieldSets(template, card, ctx.variables, system, 'back', language, nums)
    : front
  const pal = palette(ctx.variables)
  // i testi tradotti valgono solo per ciò che si legge: nomi di immagini e font, colori,
  // ripetizioni e formule con = usano i valori della lingua principale. Una colonna immagine
  // tradotta (icona@en) cambia l'immagine apposta, e vale anche per {icona} nei testi.
  const bindSide = (layers: Layer[], { main, shown }: FieldSets): Layer[] => {
    const fields = main === shown ? main : { ...main }
    if (main !== shown)
      for (const l of walkLayers([...template.front, ...template.back])) {
        if (l.type !== 'image' || l.source.kind !== 'column') continue
        const column = l.source.column ?? l.name
        if (shown[column] !== main[column]) fields[column] = shown[column]
      }
    const images = imageFields(template, fields, nums)
    /**
     * Lega i livelli con i campi dati. Le caselle di una griglia ripetono il legame con i campi
     * {cell.…}; i problemi si segnalano una volta sola, dalla prima casella.
     */
    const bindWith = (
      fields: Record<string, string>,
      shown: Record<string, string>,
      report: boolean
    ): ((layers: Layer[]) => Layer[]) => {
      const say = (m: Message): void => {
        if (report) problems.push(m)
      }
      // nei testi i campi che sono numeri si scrivono nel formato della lingua: 2,5
      const written = nums
        ? Object.fromEntries(
            Object.entries(shown).map(([k, v]) => [k, localizeNumber(v, nums.shown)])
          )
        : shown
      const apply = (layers: Layer[]): Layer[] =>
        layers.map((layer) => {
          let out: Layer = layer
          const src = layer.source
          const column = src.kind === 'column' && src.column ? src.column : layer.name
          const props = new Map(overrides.get(column))
          // un elenco: la voce scelta deve essere una delle sue (le traduzioni dei testi no)
          const options = listOptions(layer)
          const chosen = props.get('')
          if (
            options &&
            chosen?.trim() &&
            !(language && (layer.type === 'text' || layer.type === 'value')) &&
            !findOption(options, chosen)
          )
            say(msg('bind.notInList', { layer: layer.name, value: chosen.trim() }))
          // il valore principale segue la fonte scelta; le colonne delle altre proprietà valgono sempre
          if (src.kind === 'fixed') {
            props.delete('')
            // un testo fisso tradotto nella lingua della carta
            const tr = layer.type === 'text' ? translation(layer.texts, language) : undefined
            if (tr !== undefined) props.set('', tr)
          }
          if (src.kind === 'formula') {
            const read = layer.type === 'text' && !isExpression(src.expr) ? shown : fields
            const r = evaluateFormula(src.expr, read, formulaNumbers(nums, layer.type === 'text'))
            for (const f of r.missing)
              say(msg('bind.formulaField', { layer: layer.name, field: f }))
            if (r.error) say(msg('bind.formulaError', { layer: layer.name, error: r.error }))
            // un testo, un valore o un'immagine vuoti restano vuoti (DEAL lascia caselle vuote); per
            // le altre proprietà (colore, numeri) un risultato vuoto lascia il valore del template
            if (
              r.value.trim() !== '' ||
              layer.type === 'text' ||
              layer.type === 'value' ||
              layer.type === 'image'
            )
              props.set('', r.value)
            else props.delete('')
          }
          // le proprietà dai campi nel template ({or}, =formula); la colonna livello.proprietà vince
          for (const [key, text] of Object.entries(layer.bound ?? {})) {
            if (props.has(key)) continue
            let value: string
            if (text.trimStart().startsWith('=')) {
              const r = evaluateFormula(text, fields, formulaNumbers(nums, false))
              for (const f of r.missing)
                say(msg('bind.formulaField', { layer: `${layer.name}.${key}`, field: f }))
              if (r.error)
                say(msg('bind.formulaError', { layer: `${layer.name}.${key}`, error: r.error }))
              // la condizione di visibilità vale come un SE: vuoto, 0, FALSE e no nascondono
              value = key === 'visible' ? String(truthy(r.value)) : r.value
            } else {
              const missing = boundFields(text).filter((f) => !(f in fields))
              for (const f of missing)
                say(msg('bind.boundField', { property: `${layer.name}.${key}`, field: f }))
              value = substituteFields(text, fields)
            }
            // un campo vuoto lascia il valore del template
            if (value.trim() !== '') props.set(key, value.trim())
          }
          // il numero di una colonna, sulla carta, nel formato della lingua
          if (nums && layer.type === 'text' && src.kind === 'column' && props.has(''))
            props.set('', localizeNumber(props.get('')!, nums.shown))
          if (props.size) {
            const patch: Record<string, unknown> = {}
            for (const [prop, raw] of props) {
              const key = prop || PRIMARY_PROPERTY[layer.type]
              if (!(key in layer)) {
                say(msg('bind.unknownProperty', { column: `${column}.${key}` }))
                continue
              }
              const parsed = parseValue(
                key,
                (layer as unknown as Record<string, unknown>)[key],
                raw
              )
              if (parsed === undefined)
                say(msg('bind.invalidValue', { column: `${column}.${key}`, value: raw }))
              else patch[key] = parsed
            }
            out = { ...layer, ...patch } as Layer
          }
          // l'occhio chiuso nel template nasconde il livello anche se una condizione (Visibile se…,
          // o la formula di un gruppo) lo mostrerebbe; solo la colonna livello.visible lo riapre
          if (!layer.visible && out.visible) {
            const cells = overrides.get(column)
            const byColumn =
              !!cells?.has('visible') ||
              (layer.type === 'group' && src.kind === 'column' && !!cells?.has(''))
            if (!byColumn) out = { ...out, visible: false } as Layer
          }
          if (out.type === 'text' && out.blocks && out.flow && system?.sheet && system.number) {
            // testo che continua: le pagine dopo con la cella vuota ricevono il testo della
            // pagina che apre il filo, e mostrano il loro pezzo
            const piece = flowPiece(system.sheet, column, system.number - 1, language)
            if (piece) {
              // le pagine del filo con un'altra variante, senza questo livello, non prendono un
              // pezzo; quelle con uno spazio diverso lo prendono a blocchi interi
              const own = template
              const other = ctx.rowTemplate ?? rowTemplateOf(ctx, system)
              const slots = flowSlots(system.sheet, column, piece.start, (r) =>
                r === system.number! - 1 ? own : (other?.(r) ?? own)
              )
              const at = slots.rows.indexOf(piece.column)
              out = {
                ...out,
                text: piece.text,
                flowPiece: {
                  column: at >= 0 ? at : piece.column,
                  last: at >= 0 ? at === slots.rows.length - 1 : piece.last,
                  start: piece.start,
                  field: column,
                  rows: slots.rows,
                  ...(sameBoxes(slots.boxes) ? {} : { boxes: slots.boxes })
                }
              }
            }
          }
          if (out.type === 'text' && system?.sheet && usesPageIndex(out.text)) {
            // documento avanzato: {page:Titolo} diventa il numero della pagina, e i blocchi
            // ```index ricevono le voci di tutte le pagine
            const entries = pageEntries(system.sheet, template, language)
            const name = layer.name
            const resolved = resolvePageRefs(out.text, entries, (title) =>
              say(msg('bind.pageRefMissing', { layer: name, title }))
            )
            out = {
              ...out,
              // con le funzioni avanzate i rimandi li risolve il disegno, che sa su quale pagina
              // cade un titolo di un testo che continua (render/flowStore.ts)
              text: out.blocks ? out.text : resolved,
              ...(out.blocks
                ? {
                    pageIndex: {
                      entries,
                      page: system.number ?? 1,
                      ...flowsOf(
                        entries,
                        template,
                        system.sheet,
                        ctx.rowTemplate ?? rowTemplateOf(ctx, system) ?? (() => template),
                        language
                      )
                    }
                  }
                : {})
            }
          }
          if (out.type === 'text') {
            // il font può essere una variabile o un campo: {titoli}
            out = {
              ...out,
              text: substituteFields(out.text, written, images, (name, n) =>
                say(msg('bind.missingParameter', { layer: layer.name, name, n }))
              ),
              font: substituteFields(out.font, fields).trim()
            }
            // il testo del documento disegna le carte dei set che nomina
            if (out.blocks && ctx.cards) out = { ...out, docCards: docCards(out.text, ctx.cards) }
            if (out.visible) {
              textProblems(out.name, out.text, ctx).forEach(say)
              if (ctx.hasFont)
                for (const font of new Set([
                  out.font,
                  ...markupFonts(out.text, ctx.styles, ctx.variables)
                ]))
                  if (font.trim() && !isGenericFont(font) && !ctx.hasFont(font))
                    say(msg('bind.missingFont', { layer: out.name, font }))
            }
          }
          if (out.type === 'image' && isCardSource(substituteFields(out.src, fields))) {
            // un componente del progetto: si lega alla sua riga e si disegna dentro il riquadro
            out = { ...out, src: substituteFields(out.src, fields).trim() }
            const found = boundComponent(out.src, ctx)
            if ('template' in found) out = { ...out, component: found }
            else if (out.visible && ctx.cards)
              say(msg('bind.component', { layer: out.name, problem: found }))
          } else if (out.type === 'image') {
            out = { ...out, src: substituteFields(out.src, fields) }
            // una variabile immagine prevale su un file con lo stesso nome
            // {spada} come sorgente vale quanto spada
            const wanted = out.src.trim().replace(/^\{(.*)\}$/, '$1')
            // un'icona composta ({costo:3}) si disegna con i suoi livelli: resta il richiamo
            const layered = !!imageVariable(wanted.split(':')[0], ctx.variables)?.layers
            if (layered) out = { ...out, src: wanted }
            const v = layered ? undefined : imageVariable(wanted, ctx.variables)
            if (v) {
              const [flipH, flipV] = combineFlip(v.flip, out.flipH, out.flipV)
              const backdrop = imageBackdrop(v, ctx.variables)
              out = {
                ...out,
                src: v.src,
                tint: out.tint ?? v.tint ?? null,
                flipH,
                flipV,
                opacity: out.opacity * (v.opacity ?? 1),
                // il contorno della variabile, se il livello non ne ha uno suo; in % vale
                // dell'altezza del livello
                stroke:
                  out.stroke ??
                  (v.stroke
                    ? { color: v.stroke.color, width: imageStrokeWidth(v.stroke, out.h) }
                    : null),
                ...(backdrop ? { backdrop } : {})
              }
            }
          }
          if (out.type === 'group') {
            // un campo vuoto vale 0; un campo che non c'è (template senza dati) resta 1
            const repeat = substituteFields(out.repeat, fields).trim() || '0'
            if (parseRepeat(repeat) === null && !/\{[^}]*\}/.test(repeat))
              say(msg('bind.invalidValue', { column: `${layer.name}.repeat`, value: repeat }))
            out = { ...out, repeat, children: apply(out.children) }
          }
          if (out.type === 'grid') {
            // righe e colonne dal foglio cambiano la misura di una griglia con la casella fissa
            const grid = fitFixedGrid(out)
            const { rows, columns } = gridSize(grid)
            const asked = Math.round(grid.rows) * Math.round(grid.columns)
            if (asked > rows * columns)
              say(
                msg('bind.gridTooBig', {
                  layer: grid.name,
                  rows: Math.round(grid.rows),
                  columns: Math.round(grid.columns),
                  max: MAX_CELLS
                })
              )
            const ruled = grid.cellRules?.length
              ? cellRuleResults(grid, fields, say, nums, system?.number)
              : null
            // i gruppi della griglia si disegnano solo nelle caselle
            const groupNamed = (name: string): GroupLayer | undefined =>
              grid.groups.find((g) => g.name === name)
            const name = grid.content.trim()
            const group = name ? groupNamed(name) : undefined
            if (name && !group) say(msg('bind.gridContent', { layer: grid.name, group: name }))
            if (ruled && report)
              for (const [k, rule] of grid.cellRules.entries()) {
                const own = rule.content?.trim()
                if (own && !groupNamed(own))
                  say(msg('bind.gridContent', { layer: `${grid.name} (${k + 1})`, group: own }))
                for (const layer of Object.keys(rule.values ?? {}))
                  if (
                    ![group, own ? groupNamed(own) : undefined].some(
                      (g) => g && walkLayers([g]).some((l) => l.name === layer)
                    )
                  )
                    say(msg('bind.cellRuleLayer', { layer: grid.name, rule: k + 1, name: layer }))
              }
            const count = rows * columns
            // le caselle nascoste, per CELLNUMBER(…; "visible")
            const hidden = ruled
              ? cellsList(ruled.looks.flatMap((k, i) => (k.hidden ? [i + 1] : [])))
              : ''
            // una casella vuota resta un gruppo vuoto: l'ordine delle caselle non cambia
            const empty = (i: number): GroupLayer => ({
              ...(group ?? grid.groups[0]),
              children: [],
              visible: false,
              id: `${grid.id}-c${i}`
            })
            const reported = new Set<string>()
            // il gruppo di una regola è disegnato nella sua casella di riferimento: nelle altre
            // si sposta come quello del contenuto, che sta nella prima
            const { centers } = gridGeometry(grid)
            const anchors = new Map<number, { x: number; y: number }>()
            const shift = (rule: number): { x: number; y: number } => {
              if (!anchors.has(rule)) {
                const a = centers[ruleAnchor(grid, rule)] ?? centers[0]
                anchors.set(rule, { x: centers[0].x - a.x, y: centers[0].y - a.y })
              }
              return anchors.get(rule)!
            }
            const cells =
              (group || ruled?.contents.some((c) => c && groupNamed(c.name))) &&
              Array.from({ length: count }, (_, i) => {
                const own = ruled?.contents[i]
                const ruleGroup = own ? groupNamed(own.name) : undefined
                const d = ruleGroup && own ? shift(own.rule) : null
                const base =
                  ruleGroup && d && (d.x || d.y)
                    ? (translateLayer(ruleGroup, d.x, d.y) as GroupLayer)
                    : (ruleGroup ?? group)
                if (!base) return empty(i)
                const cell = {
                  ...cellFields(grid.name, i, columns, count, system?.number, fields['set.seed']),
                  'cell.hidden': hidden
                }
                const f = { ...fields, ...cell }
                const sh = shown === fields ? f : { ...shown, ...cell }
                const g = ruled ? withCellValues(base, ruled.values[i]) : base
                // i problemi di ogni gruppo si dicono una volta, dalla sua prima casella
                const first = report && !reported.has(base.name)
                reported.add(base.name)
                const bound = bindWith(f, sh, first)([g])[0] as GroupLayer
                // una casella nascosta da una regola nasconde anche il suo contenuto
                return ruled?.looks[i].hidden ? { ...bound, visible: false } : bound
              })
            out = { ...grid, ...(cells && { cells }), ...(ruled && { looks: ruled.looks }) }
          }
          // i tag dello snap point possono leggere i campi: {tipo}
          if (out.snap?.tags.includes('{'))
            out = { ...out, snap: { ...out.snap, tags: substituteFields(out.snap.tags, fields) } }
          return paintLayer(out, pal, fields)
        })
      return apply
    }
    return bindWith(fields, shown, true)(layers)
  }

  return {
    template: {
      ...template,
      ...(template.ttsTags?.includes('{')
        ? { ttsTags: substituteFields(template.ttsTags, front.main) }
        : {}),
      front: bindSide(template.front, front),
      back: bindSide(template.back, back),
      ...d4Wedges(template, ctx)
    },
    amount: card.amount,
    problems,
    label: cardLabel(template, front.shown)
  }
}

/**
 * Il componente richiamato da una sorgente card:Set/3 (o card:Set/campo=valore, ?side=back),
 * legato ai dati della sua riga; o il messaggio che dice perché non si può disegnare
 */
export function boundComponent(
  src: string,
  ctx: BindContext
): { template: Template; side: Side } | Message {
  const ref = parseCardRef(src)
  if (isMessage(ref)) return msg('bind.component.badRef', { ref: src })
  if (!ctx.cards) return msg('bind.component.missing', { ref: src })
  const key = src.trim().toLowerCase()
  const nesting = ctx.nesting ?? []
  if (nesting.includes(key) || nesting.length >= MAX_COMPONENT_NESTING)
    return msg('bind.component.loop', { ref: src })
  const found = findCard(ref, ctx.cards.sets)
  if (isMessage(found)) return found
  const { set, row } = found
  const tpl = ctx.cards.templates.find((x) => x.name === set.template)
  if (!tpl || !set.data) return msg('bind.component.missing', { ref: src })
  const bound = bindRow(set.data.headers, set.data.rows[row], tpl, ctx.cards.templates, {
    ...ctx,
    system: { ...systemOfSet(ctx.cards.project ?? '', set), number: row + 1 },
    nesting: [...nesting, key],
    wedge: false
  })
  return { template: bound.template, side: ref.side }
}

/**
 * d4: gli spicchi in basso della faccia vengono dalle righe che condividono quei vertici, legati
 * ognuno ai dati della sua riga
 */
function d4Wedges(template: Template, ctx: BindContext): Pick<Template, 'wedges'> {
  const sheet = ctx.system?.sheet
  const number = ctx.system?.number
  if (ctx.wedge || dieOf(template) !== 'd4' || !sheet || !number) return {}
  const rows = d4WedgeRows(number, sheet.rows.length)
  if (!rows) return {}
  const wedge = (r: number): Layer[] =>
    bindCard(template, rowToCard(sheet.headers, sheet.rows[r], ctx.system?.copies), {
      ...ctx,
      wedge: true,
      system: { ...ctx.system, number: r + 1 }
    }).template.front
  return { wedges: [wedge(rows[0]), wedge(rows[1])] }
}

/** Il blocco del contenuto della scatola in un testo con le funzioni avanzate */
const CONTENTS_BLOCK = /^[ \t]*```components[^\n]*\n[\s\S]*?^[ \t]*```/gm

/** Errori del markup di un testo, e {nome} che non è né un campo né un'immagine */
function textProblems(layer: string, text: string, ctx: BindContext): Message[] {
  const out = markupProblems(text, ctx.styles).map((p) =>
    msg('bind.markup', { layer, problem: p.message })
  )
  if (ctx.assets)
    // nel contenuto della scatola (```components) {cubetto|cubetti} è il plurale, non un campo
    for (const name of new Set(markupRefs(text.replace(CONTENTS_BLOCK, '')))) {
      if (!name) continue
      // {page:Titolo} nei testi con le funzioni avanzate lo risolve il disegno (pageIndex.ts)
      if (name.startsWith('page:')) continue
      // un'icona composta, anche con gli argomenti ({costo:3}), non ha un file
      if (imageVariable(name.split(':')[0], ctx.variables)?.layers) continue
      // di una variabile immagine si controlla il file
      const v = imageVariable(name, ctx.variables)
      const r = resolveAsset(v ? v.src : name, ctx.assets)
      if (r.ok) continue
      if (v && r.reason !== 'ambiguous')
        out.push(msg('bind.missingVariableImage', { layer, name, src: v.src }))
      else
        out.push(
          msg(r.reason === 'ambiguous' ? 'bind.ambiguousRef' : 'bind.unknownRef', {
            layer,
            name: v ? v.src : name
          })
        )
    }
  return out
}

function cardLabel(template: Template, fields: Record<string, string>): string {
  // senza un campo scelto il nome è vuoto: la vista mostra al suo posto le lettere della riga
  // (rowLetters: A, B… AA), che non si confondono con il numero di copie
  return template.labelField ? (fields[template.labelField] ?? '') : ''
}

/** Valore principale di un livello come testo, quello che vale se la riga non lo cambia */
export function defaultValue(l: Layer): string | null {
  switch (l.type) {
    case 'text':
      return l.text
    case 'image':
      return l.src
    case 'shape':
    case 'grid':
      return l.fill ?? ''
    case 'value':
      return l.value
    default:
      return null
  }
}

/** La fonte come si sceglie nel pannello: l'elenco è una colonna con le voci */
export type SourceChoice = ValueSource['kind'] | 'list'

export const sourceChoice = (l: Layer): SourceChoice => (listOptions(l) ? 'list' : l.source.kind)

/**
 * Fonte del livello dopo il cambio di tipo. Passando a formula si parte dal valore attuale,
 * così la carta non cambia; restando sullo stesso tipo non cambia nulla.
 */
export function switchSource(l: Layer, kind: SourceChoice): ValueSource {
  const options = listOptions(l)
  if (kind === 'list') {
    if (options) return l.source
    // la colonna resta quella di prima; il valore del template è la prima voce
    const column = l.source.kind === 'column' ? l.source.column : null
    const v = defaultValue(l)?.trim()
    return { kind: 'column', column, options: v && !v.startsWith('=') ? [v] : [] }
  }
  if (kind === 'column' && options && l.source.kind === 'column')
    return { kind, column: l.source.column }
  if (l.source.kind === kind) return l.source
  if (kind === 'column') return { kind, column: null }
  if (kind === 'fixed') return { kind }
  const v = defaultValue(l)
  return { kind, expr: v?.trim() ? v : `{${l.name}}` }
}

/**
 * Campi disponibili per formule e {campo}: i valori del template come base, sopra le celle non
 * vuote della riga, poi i livelli valore calcolati in ordine (uno può usare i precedenti).
 */
export function cardFields(
  template: Template,
  card: CardData,
  variables?: Variables,
  system?: SystemInfo,
  side: Side = 'front',
  numbers?: NumberFormatting
): Record<string, string> {
  return fieldSets(template, card, variables, system, side, undefined, numbers).main
}

/** I campi di una carta nella lingua principale e in quella scelta */
export interface FieldSets {
  /** Valori della lingua principale: li usano le formule con = */
  main: Record<string, string>
  /** Valori che si vedono: le celle tradotte al posto di quelle della lingua principale */
  shown: Record<string, string>
}

/**
 * Come cardFields, nella lingua principale e in `language`: senza lingua (o senza celle tradotte)
 * i due insiemi sono uguali.
 */
export function fieldSets(
  template: Template,
  card: CardData,
  variables?: Variables,
  system?: SystemInfo,
  side: Side = 'front',
  language?: string,
  numbers?: NumberFormatting
): FieldSets {
  const parse = formulaNumbers(numbers)
  const all = walkLayers([...template.front, ...template.back])
  // le variabili di testo e valore valgono come campi, ma un campo con lo stesso nome vince;
  // sotto ancora le variabili di sistema
  const fields: Record<string, string> = {
    ...systemFields(system, template, card.amount, side),
    ...variableFields(variables)
  }
  for (const l of all) {
    const v = defaultValue(l)
    if (v !== null) fields[l.name] = v
  }
  for (const [k, v] of Object.entries(card.fields))
    if (v !== '' || !(k in fields)) fields[k] = v.trim() === '' ? '' : v
  const local = language ? translatedCells(card.fields, language) : {}
  // variabili tradotte: valgono dove il campo è ancora quello della variabile (un livello o una
  // colonna con lo stesso nome vince, come nella lingua principale)
  const mainVars = language ? variableFields(variables) : {}
  const localVars = language ? variableFields(variables, language) : {}
  const varChanges = Object.keys(localVars).filter(
    (k) => localVars[k] !== mainVars[k] && fields[k] === mainVars[k]
  )
  const translated =
    Object.keys(local).length > 0 ||
    varChanges.length > 0 ||
    all.some(
      (l) => l.type === 'value' && l.source.kind === 'fixed' && translation(l.values, language)
    )
  // con un formato dei numeri i valori calcolati si vedono scritti in quel formato
  const separate = translated || numbers !== undefined
  const shown = separate ? { ...fields } : fields
  for (const k of varChanges) shown[k] = localVars[k]
  for (const [k, v] of Object.entries(local)) shown[k] = v.trim() === '' ? '' : v
  for (const l of inDependencyOrder(all.filter((l): l is ValueLayer => l.type === 'value'))) {
    const src = l.source
    if (src.kind === 'fixed') {
      fields[l.name] = l.value
      shown[l.name] = translation(l.values, language) ?? l.value
    } else if (src.kind === 'formula') {
      fields[l.name] = evaluateFormula(src.expr, fields, parse).value
      if (separate)
        shown[l.name] = isExpression(src.expr)
          ? numbers
            ? evaluateFormula(src.expr, fields, numbers).value
            : fields[l.name]
          : evaluateFormula(src.expr, shown, numbers).value
    } else if (src.column) {
      const cell = card.fields[src.column]
      fields[l.name] = cell ? (cell.trim() ? cell : '') : l.value
      if (translated && src.column in local)
        shown[l.name] = local[src.column].trim() ? local[src.column] : ''
      else if (separate) shown[l.name] = fields[l.name]
    }
  }
  return { main: fields, shown }
}

/**
 * I livelli Valore nell'ordine in cui calcolarli: una formula dopo i livelli Valore che richiama
 * ({colore} prima di =SWITCH(…; {colore})), qualunque sia il loro posto nell'elenco dei livelli.
 * A parità resta l'ordine dell'elenco. In un giro di richiami (a legge b e b legge a) uno dei due
 * legge il valore di base dell'altro.
 */
function inDependencyOrder<L extends Layer>(layers: L[]): L[] {
  const byName = new Map<string, L[]>()
  for (const l of layers) byName.set(l.name, [...(byName.get(l.name) ?? []), l])
  const out: L[] = []
  const seen = new Set<L>()
  const visit = (l: L): void => {
    if (seen.has(l)) return
    seen.add(l)
    if (l.source.kind === 'formula')
      for (const m of l.source.expr.matchAll(/(?<!\\)\{([^{}*]+)\}/g))
        for (const dep of byName.get(m[1].trim()) ?? []) if (dep !== l) visit(dep)
    out.push(l)
  }
  layers.forEach(visit)
  return out
}

/**
 * Valore principale dei livelli fissi e con formula per una carta: il valore del template o il
 * risultato della formula. Si mostrano in tabella, senza poterli modificare.
 */
export function computedValues(
  template: Template,
  card: CardData,
  variables?: Variables,
  numbers?: NumberFormatting,
  /** Il set e il numero della carta: senza, {card.number} è vuoto e RAND dà lo stesso numero */
  system?: SystemInfo
): Record<string, string> {
  const fields = cardFields(template, card, variables, system, 'front', numbers)
  const parse = formulaNumbers(numbers)
  const out: Record<string, string> = {}
  for (const l of walkLayers([...template.front, ...template.back])) {
    if (l.source.kind === 'column' || l.type === 'group') continue
    out[l.name] =
      l.type === 'value'
        ? (fields[l.name] ?? '')
        : l.source.kind === 'formula'
          ? evaluateFormula(l.source.expr, fields, parse).value
          : (defaultValue(l) ?? '')
  }
  return out
}

/** {spada} o {spada tint=red} come valore di un campo: il riferimento senza le graffe */
function unbrace(value: string): string {
  const v = value.trim()
  const m = /^\{([^{}*]+)\}$/.exec(v)
  return m ? m[1].trim() : v
}

/**
 * Campi che danno un'immagine: il nome di ogni livello immagine (e la colonna da cui prende il
 * valore) con l'immagine che mostra sulla carta. Nel testo {campo} di questi campi disegna
 * l'immagine invece di scriverne il nome.
 */
export function imageFields(
  template: Template,
  fields: Record<string, string>,
  numbers?: NumberFormatting
): Record<string, string> {
  const out: Record<string, string> = {}
  for (const l of walkLayers([...template.front, ...template.back])) {
    if (l.type !== 'image') continue
    const src = l.source
    const column = src.kind === 'column' && src.column ? src.column : l.name
    const raw =
      src.kind === 'formula'
        ? evaluateFormula(src.expr, fields, formulaNumbers(numbers)).value
        : src.kind === 'fixed'
          ? l.src
          : (fields[column] ?? l.src)
    const value = unbrace(substituteFields(raw, fields))
    if (!value || /[{}]/.test(value)) continue
    out[l.name] = value
    if (src.kind === 'column') out[column] ??= value
  }
  return out
}

/** {raccogli:2} · {scambio:3:1} · {raccogli:{forza}}: nome, poi i parametri divisi da : */
const PARAMETRIC = /(?<!\\)\{([^{}:*\s]+)(?::((?:[^{}]|\{[^{}]*\})*))?\}/g
/** {1} · {1|carta|carte} · {1|carta|carte|nessuna carta}: il parametro, o la parola giusta per lui */
const PLACEHOLDER = /(?<!\\)\{(\d+)(?:\|((?:[^{}]|\{\d+\})*))?\}/g

/**
 * {1|carta|carte}: la prima forma se il parametro vale 1, la terza (se c'è) se vale 0, altrimenti
 * la seconda; anche quando il parametro non è un numero (la X di un glossario)
 */
export function pluralForm(arg: string, forms: string): string {
  const [one, many = one, zero] = forms.split('|')
  const n = Number(arg.trim().replace(',', '.'))
  const isNum = arg.trim() !== '' && Number.isFinite(n)
  if (isNum && n === 1) return one
  if (isNum && n === 0 && zero !== undefined) return zero
  return many
}

/**
 * Variabili di testo (e campi) con parametri: {raccogli:2} scrive il testo di raccogli con {1}
 * al posto di 2. Un parametro può essere un campo ({raccogli:{forza}}); \: è un due punti
 * scritto. Un parametro che manca resta vuoto, e `missing` lo segnala. Il testo che ne risulta
 * può richiamare altre variabili con parametri, fino a cinque livelli.
 */
function withParameters(
  text: string,
  fields: Record<string, string>,
  images: Record<string, string>,
  missing?: (name: string, param: string) => void
): string {
  const has = (name: string): boolean => Object.prototype.hasOwnProperty.call(fields, name)
  let out = text
  for (let depth = 0; depth < 5; depth++) {
    const next = out.replace(PARAMETRIC, (m, name: string, rest?: string) => {
      // {raccogli} senza parametri: solo se il testo ne aspetta, per segnalarli
      if (!has(name) || (rest === undefined && !fields[name].match(PLACEHOLDER))) return m
      const names = fields[PARAMS_KEY(name)]?.split(':') ?? []
      // i valori base dei parametri che il richiamo non dà
      const defaults = JSON.parse(fields[DEFAULTS_KEY(name)] ?? '[]') as (string | null)[]
      const placed = placeArguments(
        rest === undefined
          ? []
          : argumentSegments(substituteFields(rest, fields, images, missing), names).map(
              (a) => a.text
            ),
        names
      )
      const args = names.length
        ? names.map((_, i) => placed[i] ?? defaults[i] ?? undefined)
        : placed
      return fields[name].replace(PLACEHOLDER, (_, n: string, forms?: string) => {
        const arg = args[Number(n) - 1]
        if (arg === undefined) missing?.(name, names[Number(n) - 1] ?? n)
        if (forms === undefined) return arg ?? ''
        // la forma scelta può contenere i parametri: {1|una carta|{1} carte}
        return pluralForm(arg ?? '', forms).replace(
          /\{(\d+)\}/g,
          (_, k: string) => args[Number(k) - 1] ?? ''
        )
      })
    })
    if (next === out) break
    out = next
  }
  return out
}

/**
 * Mette ogni argomento al suo posto: dai=3 va al parametro dai, ovunque sia scritto; gli argomenti
 * senza nome riempiono in ordine i posti ancora liberi. Così {scambia:3:1},
 * {scambia:dai=3:ricevi=1} e {scambia:ricevi=1:dai=3} sono la stessa cosa. Un nome che la
 * variabile non ha lascia l'argomento com'è scritto, come uno senza nome. Le virgolette attorno a
 * un valore si tolgono ("a:b", dai="a; b"); un argomento tutto tra virgolette non ha mai un nome.
 * \: e \; diventano : e ;.
 */
export function placeArguments(args: string[], names: string[]): (string | undefined)[] {
  const plain = (s: string): string => s.replace(/\\([:;])/g, '$1')
  const out: (string | undefined)[] = []
  const loose: string[] = []
  for (const a of args) {
    const whole = unquote(a)
    const m = whole.quoted ? null : a.trim().match(/^([\p{L}\p{N}_-]+)\s*=(.*)$/su)
    const at = m ? names.indexOf(m[1]) : -1
    if (m && at >= 0) {
      const v = unquote(m[2])
      out[at] = v.quoted ? v.value : plain(v.value)
    } else loose.push(whole.quoted ? whole.value : plain(whole.value))
  }
  let i = 0
  for (const a of loose) {
    while (out[i] !== undefined) i++
    out[i++] = a
  }
  return out
}

/**
 * Sostituisce {campo} con il valore della riga e, in {icona*campo}, il campo con il suo valore;
 * le altre graffe restano per le variabili e le immagini. Con `images` (vedi imageFields) i
 * campi immagine diventano l'immagine: {img} e {img*3} disegnano l'immagine del campo img.
 */
export function substituteFields(
  text: string,
  fields: Record<string, string>,
  images: Record<string, string> = {},
  missing?: (name: string, param: string) => void
): string {
  // il testo di un campo ({A} che richiama il livello A, {testo} di una variabile) può a sua
  // volta richiamare campi e variabili, anche con parametri ({pt:2}): si ripete, fino a cinque
  // livelli, finché il testo non cambia più
  let out = text
  for (let depth = 0; depth < MAX_NESTING; depth++) {
    const next = substituteOnce(out, fields, images, missing)
    if (next === out) break
    out = next
  }
  return out
}

const MAX_NESTING = 5

function substituteOnce(
  text: string,
  fields: Record<string, string>,
  images: Record<string, string>,
  missing?: (name: string, param: string) => void
): string {
  const has = (name: string): boolean => Object.prototype.hasOwnProperty.call(fields, name.trim())
  const image = (name: string): string | undefined =>
    Object.prototype.hasOwnProperty.call(images, name.trim()) ? images[name.trim()] : undefined
  return (
    withParameters(text, fields, images, missing)
      // font={titoli}: nel markup gli spazi del nome diventano _ (font=Open_Sans)
      .replace(/\bfont=\{([^{}*\s]+)\}/g, (m, name: string) =>
        has(name) ? `font=${fields[name.trim()].trim().replace(/\s+/g, '_')}` : m
      )
      .replace(/(?<!\\)\{([^{}*]+)\}/g, (m, inner: string) => {
        const img = image(inner)
        if (img !== undefined) return `{${img}}`
        if (has(inner)) return fields[inner.trim()]
        // {icona tint=red}: il campo dà il nome dell'immagine, gli attributi restano
        const at = inner.trim().search(/\s/)
        const name = at > 0 ? inner.trim().slice(0, at) : ''
        return name && (image(name) ?? has(name)) && parseImageAttrs(inner.trim().slice(at))
          ? `{${image(name) ?? unbrace(fields[name])}${inner.trim().slice(at)}}`
          : m
      })
      // {spada*{quanti}} è già diventato {spada*quanti} se quanti è un campo
      .replace(
        /(?<!\\)\{([^{}*]+)\*([^{}*\s]+)(\s[^{}]*)?\}/g,
        (m, name: string, count: string, rest?: string) => {
          const n = has(count) ? fields[count.trim()].trim() : count
          // {img*3}: il nome può essere un campo che dà un'immagine; i suoi attributi
          // ({spada tint=red}) vanno dopo il numero
          const ref = image(name) ?? (has(name) ? unbrace(fields[name.trim()]) : name)
          const at = ref.search(/\s/)
          const [base, attrs] = at > 0 ? [ref.slice(0, at), ref.slice(at)] : [ref, '']
          const out = `{${base}*${n}${attrs}${rest ?? ''}}`
          return /[{}]/.test(base) || !base ? m : out
        }
      )
  )
}

/**
 * Colore di una proprietà: {campo} prende il valore del campo della carta (per esempio un
 * livello valore calcolato), poi i nomi della tavolozza diventano il loro valore. Come nei
 * testi, un campo vince su una variabile con lo stesso nome; un campo vuoto non colora.
 */
export function paintColor(
  color: string,
  pal: Record<string, string>,
  fields: Record<string, string> = {}
): string {
  const m = /^\{([^{}]+)\}$/.exec(color.trim())
  const name = m?.[1].trim()
  if (name !== undefined && Object.prototype.hasOwnProperty.call(fields, name)) {
    const v = fields[name].trim()
    return v ? resolveColor(v, pal) : 'transparent'
  }
  const c = resolveColor(color, pal)
  // un colore del progetto può essere una sfumatura, con altri colori del progetto dentro
  return c !== color && isGradient(c) ? mapGradientColors(c, (x) => resolveColor(x, pal)) : c
}

/** Colori del livello con campi e nomi della tavolozza del progetto sostituiti dal loro valore */
function paintLayer(
  l: Layer,
  pal: Record<string, string>,
  fields: Record<string, string> = {}
): Layer {
  if (!Object.keys(pal).length && !Object.keys(fields).length) return l
  const paint = (c: string): string => paintColor(c, pal, fields)
  // il contorno può essere sfumato come il riempimento
  const stroke = (s: Stroke | null): Stroke | null =>
    s && { ...s, color: isGradient(s.color) ? mapGradientColors(s.color, paint) : paint(s.color) }
  const shadow = l.shadow && { ...l.shadow, color: paint(l.shadow.color) }
  // l'ombra interna segue la tavolozza come l'ombra
  if (l.innerShadow)
    l = { ...l, innerShadow: { ...l.innerShadow, color: paint(l.innerShadow.color) } }
  switch (l.type) {
    case 'text':
      return {
        ...l,
        shadow,
        // il colore del testo può essere sfumato
        color: isGradient(l.color) ? mapGradientColors(l.color, paint) : paint(l.color),
        stroke: stroke(l.stroke)
      }
    case 'shape':
      return {
        ...l,
        shadow,
        fill: l.fill && (isGradient(l.fill) ? mapGradientColors(l.fill, paint) : paint(l.fill)),
        stroke: stroke(l.stroke)
      }
    case 'image':
      return {
        ...l,
        shadow,
        tint: l.tint && (isGradient(l.tint) ? mapGradientColors(l.tint, paint) : paint(l.tint)),
        stroke: stroke(l.stroke),
        ...(l.backdrop
          ? { backdrop: { ...l.backdrop, color: l.backdrop.color && paint(l.backdrop.color) } }
          : {})
      }
    case 'grid':
      return {
        ...l,
        shadow,
        fill: l.fill && (isGradient(l.fill) ? mapGradientColors(l.fill, paint) : paint(l.fill)),
        stroke: stroke(l.stroke),
        ...(l.looks && {
          looks: l.looks.map((k) => ({
            ...k,
            fill: k.fill && (isGradient(k.fill) ? mapGradientColors(k.fill, paint) : paint(k.fill)),
            stroke: stroke(k.stroke)
          }))
        }),
        background:
          l.background &&
          (isGradient(l.background) ? mapGradientColors(l.background, paint) : paint(l.background)),
        border: stroke(l.border)
      }
    default:
      return { ...l, shadow }
  }
}

const NULLABLE = new Set([
  'fill',
  'tint',
  'style',
  'stroke',
  'shadow',
  'innerShadow',
  'bevel',
  'crop',
  'slice',
  'background',
  'border'
])

/** Converte il testo di una cella nel tipo della proprietà, usando il valore attuale come guida */
const PERCENT = new Set(['zoom', 'opacity', 'cellRatio'])

export function parseValue(key: string, current: unknown, raw: string): unknown {
  const v = raw.trim()
  // lo snap point si imposta nel template, non da una cella
  if (key === 'snap') return undefined
  if (NULLABLE.has(key) && v.toLowerCase() === 'none') return null
  if (key === 'stroke' || key === 'border') return parseStroke(v)
  if (key === 'shadow' || key === 'innerShadow') return parseShadow(v)
  if (key === 'bevel') return parseBevel(v)
  if (key === 'crop') return parseCrop(v)
  if (key === 'slice') return parseSlice(v)
  // spazio tra le righe della griglia: un numero, o none per usare quello tra le colonne
  if (key === 'rowGap') {
    if (v.toLowerCase() === 'none') return null
    const n = Number(v.replace(',', '.'))
    return Number.isFinite(n) ? n : undefined
  }
  if (typeof current === 'number') {
    // zoom e opacità si possono scrivere anche in percentuale: 120% = 1.2
    if (PERCENT.has(key) && v.endsWith('%')) {
      const p = Number(v.slice(0, -1).trim().replace(',', '.'))
      return Number.isFinite(p) ? p / 100 : undefined
    }
    const n = Number(v.replace(',', '.'))
    return Number.isFinite(n) ? n : undefined
  }
  if (typeof current === 'boolean') {
    const s = v.toLowerCase()
    if (['true', 'yes', 'y', '1', 'x', 'sì', 'si'].includes(s)) return true
    if (['false', 'no', 'n', '0'].includes(s)) return false
    return undefined
  }
  return v
}

/** "colore/spessore/tratteggio", spessore in mm o in %, tratteggio dashed o dotted */
function parseStroke(v: string): Stroke | undefined {
  const [color, width, style] = v.split('/').map((p) => p.trim())
  if (!color) return undefined
  const dash: Pick<Stroke, 'dash'> = style === 'dashed' || style === 'dotted' ? { dash: style } : {}
  if (width === undefined || width === '') return { color, width: 0.3, ...dash }
  if (width.endsWith('%')) return { color, width, ...dash }
  const n = Number(width.replace(',', '.'))
  return Number.isFinite(n) ? { color, width: n, ...dash } : undefined
}

/** "colore/sfocatura/dx/dy/intensità" in mm; l'intensità (1-5) si può omettere */
function parseShadow(v: string): Shadow | undefined {
  const [color, ...nums] = v.split('/').map((p) => p.trim())
  const [blur = 0.5, dx = 0.3, dy = 0.3, strength = 1] = nums.map((n) =>
    Number(n.replace(',', '.'))
  )
  if (!color || [blur, dx, dy, strength].some((n) => !Number.isFinite(n))) return undefined
  const k = Math.max(1, Math.min(5, strength))
  return { color, blur, dx, dy, ...(k !== 1 ? { strength: k } : {}) }
}

/** "dimensione/angolo/intensità": 1/120/0.6; mancano angolo e intensità = 120 e 0.6 */
export function parseBevel(v: string): Bevel | undefined {
  const [size, angle = 120, strength = 0.6] = v
    .split('/')
    .map((p) => Number(p.trim().replace(',', '.')))
  if (![size, angle, strength].every(Number.isFinite) || size <= 0) return undefined
  return { size, angle, strength: Math.max(0, Math.min(1, strength)) }
}

/** Nomi dei campi scritti come {nome} in una proprietà dai campi */
function boundFields(text: string): string[] {
  return [...text.matchAll(/(?<!\\)\{([^{}*:|]+)\}/g)].map((m) => m[1].trim())
}
