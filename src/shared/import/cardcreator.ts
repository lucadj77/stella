// Conversione di un progetto Card Creator (Pixelatto, il predecessore di Tabletop Creator) nel
// formato di Stella: blueprint → template, cardset → foglio. Come per Tabletop Creator qui c'è solo
// la conversione dei dati; lettura dei file e copia delle immagini stanno in src/main/import/ttc.ts.
//
// Un blueprint ha livelli sovrapposti; ogni livello è un albero di pannelli che si dividono lo
// spazio. Card Creator salva per ogni pannello il riquadro finale (anchor_*_render) in frazioni
// della carta, con l'origine in basso a sinistra: i livelli di Stella hanno posizioni fisse.
// Le carte riportano solo le proprietà dei pannelli che cambiano rispetto al blueprint.

import { msg, type Message } from '../messages'
import { ATTRIBUTES } from '../model/markup'
import type { RawLayer, RawTemplate } from '../model/normalize'
import { isValidTemplateName } from '../model/normalize'
import { FORMAT_VERSION, type ProjectFile, type Sheet } from '../project'
import {
  bool,
  cleanName,
  color,
  convertText,
  convertVariables,
  fileSafe,
  imageSource,
  isWhite,
  num,
  pair,
  r3,
  sheetNameFor,
  str,
  unique,
  type Context
} from './ttc'
import { NEW_COPIES } from '../model/copies'

type Json = Record<string, unknown>

export interface CardCreatorFiles {
  project?: unknown
  /** Contenuto dei file data/blueprints/*.json: un blueprint per file */
  blueprints: unknown[]
  /** Contenuto dei file data/cardsets/*.json: un set per file */
  cardsets: unknown[]
  variables?: unknown
}

export interface CardCreatorImport {
  file: ProjectFile
  templates: RawTemplate[]
  sheets: Sheet[]
  /** Icone della libreria interna richiamate dal progetto: "Categoria/nome" */
  libraryIcons: string[]
  notes: Message[]
}

/** Cartella di assets/ delle immagini del progetto: %PROJECT%/x.png è assets/images/x.png */
const PROJECT_IMAGES = 'images'

/**
 * Punti per unità della dimensione del testo. Misurato sulle carte esportate da Card Creator:
 * Dongle a 50 ha le maiuscole alte 3,9 mm, cioè un em di circa 0,2 mm per unità.
 */
const TEXT_UNIT_PT = 0.55
/** Contorno e raggio degli angoli del materiale "Border", in mm, misurati sulle carte esportate */
const BORDER_WIDTH = 0.35
const BORDER_RADIUS = 3.5

// ——— pannelli ———

interface Box {
  x: number
  y: number
  w: number
  h: number
}

interface Panel {
  id: string
  type: string
  name: string
  enabled: boolean
  rotation: number
  material: string
  materialTint: string | null | undefined
  data: Json
  box: Box
}

interface PanelInfo extends Panel {
  /** Nome del livello in Stella, che è anche la colonna */
  layer: string
  /** Il pannello diventa un rettangolo colorato (immagine vuota con tinta) */
  asShape: boolean
}

interface Side {
  name: string
  panels: Panel[]
}

/** Riquadro in mm dalle frazioni della carta (origine in basso a sinistra) */
function boxOf(p: Json, all: Map<string, Json>, width: number, height: number): Box {
  let min = pair(p.anchor_min_render)
  let max = pair(p.anchor_max_render)
  if (!min || !max) {
    // file senza riquadro finale: si compongono le ancore dei genitori
    ;[min, max] = composed(p, all)
  }
  const x0 = Math.max(0, Math.min(1, min[0]))
  const x1 = Math.max(0, Math.min(1, max[0]))
  const y0 = Math.max(0, Math.min(1, min[1]))
  const y1 = Math.max(0, Math.min(1, max[1]))
  return {
    x: r3(x0 * width),
    y: r3((1 - y1) * height),
    w: r3(Math.max(0, x1 - x0) * width),
    h: r3(Math.max(0, y1 - y0) * height)
  }
}

function composed(
  p: Json,
  all: Map<string, Json>,
  depth = 0
): [[number, number], [number, number]] {
  const min = pair(p.anchor_min) ?? [0, 0]
  const max = pair(p.anchor_max) ?? [1, 1]
  const parent = all.get(str(p.parent_panel_id) ?? '')
  if (!parent || depth > 50) return [min, max]
  const [pmin, pmax] = composed(parent, all, depth + 1)
  const at = (v: number, i: 0 | 1): number => pmin[i] + v * (pmax[i] - pmin[i])
  return [
    [at(min[0], 0), at(min[1], 1)],
    [at(max[0], 0), at(max[1], 1)]
  ]
}

function sides(bp: Json, side: 'front' | 'back', width: number, height: number): Side[] {
  return ((bp[`${side}_layers`] as Json[] | undefined) ?? []).map((l) => {
    const raw = ((l.panels as Json[] | undefined) ?? []).filter((p) => str(p.panel_id))
    const all = new Map(raw.map((p) => [str(p.panel_id)!, p]))
    return {
      name: str(l.name)?.trim() ?? '',
      panels: raw
        .filter((p) => (str(p.type) ?? 'none') !== 'none')
        .map((p) => ({
          id: str(p.panel_id)!,
          type: str(p.type)!,
          name: str(p.name)?.trim() ?? '',
          enabled: bool(p.enabled) !== false,
          rotation: num(p.rotation) ?? 0,
          material: str(p.material_name) ?? '',
          materialTint: color(p.material_tint),
          data: (p.data as Json | undefined) ?? {},
          box: boxOf(p, all, width, height)
        }))
    }
  })
}

// ——— proprietà ———

const WEIGHTS: Record<string, number> = {
  thin: 100,
  extralight: 200,
  ultralight: 200,
  light: 300,
  regular: 400,
  normal: 400,
  medium: 500,
  semibold: 600,
  demibold: 600,
  bold: 700,
  extrabold: 800,
  ultrabold: 800,
  black: 900,
  heavy: 900
}

/** "Dongle Bold" → famiglia Dongle, peso 700; "Arial Bold Italic" → corsivo */
export function splitFont(name: string): { font: string; weight: number; italic: boolean } {
  const words = name.trim().split(/\s+/)
  let weight = 400
  let italic = false
  while (words.length > 1) {
    const w = words[words.length - 1].toLowerCase().replace(/[-_]/g, '')
    if (w === 'italic' || w === 'oblique') italic = true
    else if (WEIGHTS[w] !== undefined) weight = WEIGHTS[w]
    else break
    words.pop()
  }
  return { font: words.join(' '), weight, italic }
}

/** text_anchor di TextMeshPro: "middlecenter", "topleft", "bottomright"… */
function anchor(v: unknown): { align: string; valign: string } {
  const s = (str(v) ?? 'middlecenter').toLowerCase()
  const valign =
    s.startsWith('top') || s.startsWith('capline')
      ? 'top'
      : s.startsWith('bottom') || s.startsWith('baseline')
        ? 'bottom'
        : 'middle'
  const align = s.endsWith('left')
    ? 'left'
    : s.endsWith('right')
      ? 'right'
      : s.endsWith('justified') || s.endsWith('flush')
        ? 'justify'
        : 'center'
  return { align, valign }
}

const FIT: Record<string, string> = {
  // dalle carte esportate "fit" riempie il pannello e taglia ciò che esce
  fit: 'cover',
  fill: 'cover',
  stretch: 'stretch',
  fitwidth: 'contain',
  fitheight: 'contain',
  contain: 'contain'
}

/** Sorgente dell'immagine: %PROJECT%/x.png è un file di assets/images */
function uriSource(uri: string, ctx: Context): string {
  const v = uri.trim()
  if (!v) return ''
  const project = v.match(/^%PROJECT%[\\/](.+)$/i)
  if (project) return `${PROJECT_IMAGES}/${project[1].replace(/\\/g, '/')}`
  // un percorso assoluto: si cerca il file con lo stesso nome tra le immagini del progetto
  if (/^([a-z]:)?[\\/]/i.test(v)) {
    const file = v.slice(Math.max(v.lastIndexOf('/'), v.lastIndexOf('\\')) + 1)
    return `${PROJECT_IMAGES}/${file}`
  }
  return imageSource(v, ctx)
}

/** Spostamento dell'immagine: in Card Creator è in frazioni del pannello, con y verso l'alto */
function offsets(v: unknown, box: Box): [number, number] | undefined {
  const p = pair(v)
  if (!p || (p[0] === 0 && p[1] === 0)) return undefined
  return [r3(p[0] * box.w), r3(-p[1] * box.h)]
}

/** Il rettangolo del pannello, ruotato come in Card Creator intorno al centro */
function frame(p: Panel, rotation = p.rotation): RawLayer {
  const { x, y, w, h } = p.box
  const turn = ((((rotation + 180) % 360) + 360) % 360) - 180
  // ruotato di un quarto, il contenuto occupa lo stesso spazio con larghezza e altezza scambiate
  if (Math.abs(turn) === 90)
    return { x: r3(x + w / 2 - h / 2), y: r3(y + h / 2 - w / 2), w: h, h: w, rotation: turn }
  return { x, y, w, h, ...(turn ? { rotation: turn } : {}) }
}

interface TemplateNotes {
  unsupported: Map<string, Set<string>>
}

function note(tn: TemplateNotes, what: string, layer: string): void {
  if (!tn.unsupported.has(what)) tn.unsupported.set(what, new Set())
  tn.unsupported.get(what)!.add(layer)
}

function textLayer(p: PanelInfo, ctx: Context, tn: TemplateNotes): RawLayer {
  const d = p.data
  const size = num(d.font_preferred_size) ?? 36
  const layer: RawLayer = {
    type: 'text',
    name: p.layer,
    ...frame(p),
    text: convertText(str(d.text) ?? '', ctx),
    ...anchor(d.text_anchor),
    size: r3(size * TEXT_UNIT_PT),
    // Card Creator riduce il testo che non entra nel pannello
    fit: 'shrink',
    minSize: 4,
    lineHeight: r3(Math.max(0.5, num(d.line_spacing) ?? 1))
  }
  const family = str(d.font_family)
  if (family) Object.assign(layer, splitFont(family))
  const c = color(d.color)
  if (c !== undefined) layer.color = c ?? '#00000000'
  const outline = color(d.outline_color)
  const width = num(d.outline_length) ?? 0
  if (outline && width > 0) {
    layer.stroke = { color: outline, width: `${r3(width * 10)}%` }
    note(tn, 'cardcreator.unsupported.outline', p.layer)
  }
  return layer
}

function imageLayer(p: PanelInfo, ctx: Context, tn: TemplateNotes): RawLayer[] {
  const d = p.data
  const base = { name: p.layer, ...frame(p) }
  const border = p.material.toLowerCase() === 'border'
  const out: RawLayer[] = []
  if (p.asShape) {
    out.push({
      type: 'shape',
      ...base,
      shape: 'rect',
      fill: color(d.tint) ?? null,
      ...(border ? { radius: BORDER_RADIUS } : {})
    })
  } else {
    const fitMode = (str(d.fit_mode) ?? 'fit').toLowerCase()
    const layer: RawLayer = {
      type: 'image',
      ...base,
      src: uriSource(str(d.uri) ?? '', ctx),
      fit: FIT[fitMode] ?? 'cover'
    }
    // senza immagine nel blueprint, le carte che non ne indicano una non mostrano nulla
    if (!layer.src) layer.missing = 'hide'
    if (fitMode === 'fitwidth' || fitMode === 'fitheight')
      note(tn, 'ttc.unsupported.fitSide', p.layer)
    const tint = color(d.tint)
    if (tint === null) layer.visible = false
    else if (tint && !isWhite(tint)) layer.tint = tint
    const zoom = num(d.zoom)
    if (zoom !== undefined && zoom !== 1) layer.zoom = zoom
    const off = offsets(d.offset, p.box)
    if (off) [layer.offsetX, layer.offsetY] = off
    if (border) layer.radius = BORDER_RADIUS
    if (str(d.mask_uri)) note(tn, 'ttc.unsupported.mask', p.layer)
    out.push(layer)
  }
  if (border) out.push(borderLayer(p))
  return out
}

/** Il materiale "Border": angoli arrotondati e un sottile contorno */
function borderLayer(p: PanelInfo): RawLayer {
  const half = BORDER_WIDTH / 2
  const f = frame(p)
  return {
    type: 'shape',
    name: `${p.layer}_border`,
    ...f,
    x: r3((f.x as number) + half),
    y: r3((f.y as number) + half),
    w: r3(Math.max(0, (f.w as number) - BORDER_WIDTH)),
    h: r3(Math.max(0, (f.h as number) - BORDER_WIDTH)),
    shape: 'rect',
    fill: null,
    radius: r3(BORDER_RADIUS - half),
    stroke: { color: p.materialTint ?? '#000000', width: BORDER_WIDTH }
  }
}

function iconLayer(p: PanelInfo, ctx: Context): RawLayer[] {
  const d = p.data
  const base = { name: p.layer, ...frame(p) }
  const layer: RawLayer = {
    type: 'image',
    ...base,
    src: uriSource(str(d.uri) ?? '', ctx),
    fit: 'contain'
  }
  const tint = color(d.color_tint)
  if (tint && !isWhite(tint)) layer.tint = tint
  const out: RawLayer[] = []
  const bg = color(d.color_background)
  // un'icona con sfondo: un rettangolo sotto
  if (bg) out.push({ type: 'shape', ...base, name: `${p.layer}_bg`, shape: 'rect', fill: bg })
  out.push(layer)
  return out
}

function convertPanel(p: PanelInfo, ctx: Context, tn: TemplateNotes): RawLayer[] {
  let out: RawLayer[]
  switch (p.type) {
    case 'text':
      out = [textLayer(p, ctx, tn)]
      break
    case 'image':
      out = imageLayer(p, ctx, tn)
      break
    case 'icon':
      out = iconLayer(p, ctx)
      break
    default:
      note(tn, 'ttc.unsupported.panelType', `${p.layer} (${p.type})`)
      return []
  }
  if (!p.enabled) for (const l of out) l.visible = false
  return out
}

// ——— blueprint → template ———

interface ConvertedTemplate {
  raw: RawTemplate
  /** id del pannello → pannello convertito */
  panels: Map<string, PanelInfo>
}

/** Nome del livello quando il pannello non ne ha uno */
function defaultName(p: Panel): string {
  if (p.name) return cleanName(p.name)
  return p.type === 'text' ? 'text' : p.type === 'icon' ? 'icon' : 'image'
}

function convertBlueprint(
  bp: Json,
  overridden: Map<string, Set<string>>,
  ctx: Context,
  takenNames: Set<string>,
  takenFiles: Set<string>
): ConvertedTemplate {
  const ccName = str(bp.name)?.trim() || 'template'
  const base = isValidTemplateName(ccName) ? ccName : fileSafe(ccName)
  const name = unique(base, takenNames)
  const file = unique(fileSafe(name), takenFiles)
  const tn: TemplateNotes = { unsupported: new Map() }
  const [width, height] = pair(bp.layout_size) ?? [63, 88]
  const front = sides(bp, 'front', width, height)
  const back = sides(bp, 'back', width, height)

  // prima i nomi dei pannelli, che sono anche le colonne: i gruppi si adattano a loro
  const names = new Set<string>()
  const panels = new Map<string, PanelInfo>()
  for (const s of [...front, ...back])
    for (const p of s.panels) {
      const changes = overridden.get(p.id)
      // un'immagine vuota con una tinta è un rettangolo colorato, se nessuna carta le dà un'immagine
      const asShape =
        p.type === 'image' &&
        !str(p.data.uri)?.trim() &&
        !changes?.has('uri') &&
        !!color(p.data.tint)
      panels.set(p.id, { ...p, layer: unique(defaultName(p), names), asShape })
    }
  // in Card Creator il primo livello è quello in fondo, in Stella il primo dell'elenco è in cima:
  // si capovolgono sia i livelli sia i pannelli (il contorno di Border va sopra l'immagine)
  const convertSide = (list: Side[], prefix: string): RawLayer[] =>
    list
      .map((s, i): RawLayer => ({
        type: 'group',
        name: unique(cleanName(s.name || `${prefix}_${i + 1}`), names),
        children: s.panels.flatMap((p) => convertPanel(panels.get(p.id)!, ctx, tn)).reverse()
      }))
      .reverse()
  const main = panels.get(str(bp.main_panel_id) ?? '')
  const raw: RawTemplate = {
    name,
    ...(file !== name ? { file } : {}),
    width,
    height,
    bleed: 0,
    safeMargin: 3,
    cornerRadius: 3,
    ...(main ? { labelField: main.layer } : {}),
    front: convertSide(front, 'front'),
    back: convertSide(back, 'back')
  }
  for (const [what, layers] of tn.unsupported)
    ctx.notes.push(msg(what, { template: name, layers: [...layers].join(', ') }))
  return { raw, panels }
}

// ——— cardset → foglio ———

/** Pannelli cambiati dalle carte e quali proprietà, per blueprint: decidono i livelli */
function overriddenPanels(cardsets: Json[]): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>()
  for (const set of cardsets)
    for (const card of (set.cards as Json[] | undefined) ?? [])
      for (const side of ['front_layers', 'back_layers'])
        for (const l of (card[side] as Json[] | undefined) ?? [])
          for (const p of (l.panels as Json[] | undefined) ?? []) {
            const id = str(p.blueprint_panel_id)
            if (!id) continue
            if (!out.has(id)) out.set(id, new Set())
            for (const k of Object.keys((p.data as Json | undefined) ?? {})) out.get(id)!.add(k)
          }
  return out
}

function convertSet(set: Json, tpl: ConvertedTemplate, sheetName: string, ctx: Context): Sheet {
  const headers: string[] = [NEW_COPIES]
  const rows: Record<string, string>[] = []
  const unsupported = new Set<string>()
  const add = (row: Record<string, string>, header: string, value: string): void => {
    if (!headers.includes(header)) headers.push(header)
    row[header] = value
  }
  for (const card of (set.cards as Json[] | undefined) ?? []) {
    const row: Record<string, string> = { [NEW_COPIES]: String(num(card.amount) ?? 1) }
    for (const side of ['front_layers', 'back_layers'])
      for (const l of (card[side] as Json[] | undefined) ?? [])
        for (const cp of (l.panels as Json[] | undefined) ?? []) {
          const panel = tpl.panels.get(str(cp.blueprint_panel_id) ?? '')
          if (!panel) continue
          const L = panel.layer
          const enabled = bool(cp.enabled)
          if (enabled !== undefined && enabled !== panel.enabled)
            add(row, `${L}.visible`, enabled ? 'true' : 'false')
          const rotation = num(cp.rotation)
          if (rotation !== undefined && rotation !== panel.rotation) {
            if (Math.abs(rotation - panel.rotation) % 180 === 0) {
              add(row, `${L}.rotation`, String(rotation))
            } else unsupported.add(`${L}.rotation`)
          }
          const d = (cp.data as Json | undefined) ?? {}
          for (const [k, v] of Object.entries(d)) {
            // le carte ripetono spesso i valori del blueprint: servono solo le differenze
            if (JSON.stringify(v) === JSON.stringify(panel.data[k])) continue
            const cells = cellsFor(panel, k, v, ctx)
            if (cells === null) unsupported.add(`${L}.${k}`)
            else for (const [suffix, value] of cells) add(row, suffix ? `${L}.${suffix}` : L, value)
          }
        }
    rows.push(row)
  }
  if (unsupported.size)
    ctx.notes.push(
      msg('ttc.unsupportedCells', {
        set: str(set.name) ?? sheetName,
        fields: [...unsupported].join(', ')
      })
    )
  // ordine delle colonne: le copie, poi i livelli nell'ordine del template
  const order = [...tpl.panels.values()].map((p) => p.layer)
  const rank = (h: string): number => {
    const i = order.indexOf(h.split('.')[0])
    return i < 0 ? order.length : i
  }
  const sorted = [
    headers[0],
    ...headers.slice(1).sort((a, b) => rank(a) - rank(b) || a.length - b.length)
  ]
  return { name: sheetName, headers: sorted, rows: rows.map((r) => sorted.map((h) => r[h] ?? '')) }
}

/** Celle per una proprietà cambiata da una carta: [proprietà ('' = valore principale), valore] */
function cellsFor(p: PanelInfo, key: string, v: unknown, ctx: Context): [string, string][] | null {
  const s = str(v) ?? String(v)
  if (p.type === 'text')
    switch (key) {
      case 'text':
        return [['', convertText(s, ctx)]]
      case 'color': {
        const c = color(v)
        return [['color', c ?? '#00000000']]
      }
      case 'font_family': {
        const f = splitFont(s)
        return [
          ['font', f.font],
          ['weight', String(f.weight)]
        ]
      }
      case 'font_preferred_size':
        return num(v) !== undefined ? [['size', String(r3(num(v)! * TEXT_UNIT_PT))]] : null
      case 'text_anchor': {
        const a = anchor(v)
        return [
          ['align', a.align],
          ['valign', a.valign]
        ]
      }
      case 'line_spacing':
        return num(v) !== undefined ? [['lineHeight', String(num(v))]] : null
      // valori che nelle carte dell'esempio ripetono quelli del blueprint
      case 'image_scaling':
      case 'image_offset':
      case 'outline_length':
      case 'outline_color':
        return []
      default:
        return null
    }
  if (p.asShape)
    switch (key) {
      case 'tint':
        return [['', color(v) ?? 'none']]
      case 'zoom':
      case 'offset':
      case 'fit_mode':
        return []
      default:
        return null
    }
  switch (key) {
    case 'uri':
      return [['', uriSource(s, ctx)]]
    case 'tint':
    case 'color_tint': {
      const c = color(v)
      // del tutto trasparente: l'immagine non si vede
      if (c === null) return [['visible', 'false']]
      const cells: [string, string][] = [['tint', c && !isWhite(c) ? c : 'none']]
      // nel blueprint era trasparente, quindi nascosta: con una tinta si vede
      if (color(p.data[key]) === null) cells.push(['visible', 'true'])
      return cells
    }
    case 'zoom':
      return [['zoom', s]]
    case 'offset': {
      const o = offsets(v, p.box) ?? [0, 0]
      return [
        ['offsetX', String(o[0])],
        ['offsetY', String(o[1])]
      ]
    }
    case 'fit_mode':
      return [['fit', FIT[s.toLowerCase()] ?? 'cover']]
    case 'mask_uri':
      return s ? null : []
    case 'color_background':
      return null
    default:
      return null
  }
}

// ——— progetto ———

export function convertCardCreatorProject(
  files: CardCreatorFiles,
  assets: string[]
): CardCreatorImport {
  const notes: Message[] = []
  const byHint = (a: Json, b: Json): number =>
    (num(a.hint_order_index) ?? 0) - (num(b.hint_order_index) ?? 0)
  const blueprints = files.blueprints
    .filter((b): b is Json => !!b && typeof b === 'object' && !!str((b as Json).blueprint_id))
    .sort((a, b) => byHint(a, b) || (str(a.name) ?? '').localeCompare(str(b.name) ?? ''))
  const cardsets = files.cardsets
    .filter((s): s is Json => !!s && typeof s === 'object' && Array.isArray((s as Json).cards))
    .sort(byHint)

  // i nomi di livelli e attributi non possono essere nomi di variabile: {nome} sarebbe il campo
  const reserved = new Set<string>([...Object.keys(ATTRIBUTES), 'text', 'image', 'icon'])
  for (const bp of blueprints)
    for (const side of ['front_layers', 'back_layers'])
      for (const l of (bp[side] as Json[] | undefined) ?? []) {
        if (str(l.name)?.trim()) reserved.add(cleanName(str(l.name)!))
        for (const p of (l.panels as Json[] | undefined) ?? [])
          if (str(p.name)?.trim()) reserved.add(cleanName(str(p.name)!))
      }
  const ctx: Context = {
    notes,
    assets,
    rename: new Map(),
    variables: {},
    library: new Set(),
    unsupportedTags: new Set(),
    reserved
  }
  convertVariables(files.variables, ctx)

  const overridden = overriddenPanels(cardsets)
  const takenNames = new Set<string>()
  const takenFiles = new Set<string>()
  const templates = new Map<string, ConvertedTemplate>()
  for (const bp of blueprints)
    templates.set(
      str(bp.blueprint_id)!,
      convertBlueprint(bp, overridden, ctx, takenNames, takenFiles)
    )

  const sheets: Sheet[] = []
  const setDefs: ProjectFile['sets'] = []
  const sheetNames = new Set<string>()
  const setNames = new Set<string>()
  for (const set of cardsets) {
    const name = unique(str(set.name)?.trim() || 'set', setNames)
    const tpl = templates.get(str(set.blueprint_id) ?? '')
    if (!tpl) {
      notes.push(msg('ttc.missingBlueprint', { set: name, blueprint: str(set.blueprint_id) ?? '' }))
      continue
    }
    const sheetName = unique(sheetNameFor(name), sheetNames)
    sheets.push(convertSet(set, tpl, sheetName, ctx))
    setDefs.push({
      name,
      template: tpl.raw.name,
      ...(sheetName !== name ? { sheet: sheetName } : {}),
      copies: NEW_COPIES
    })
  }
  if (ctx.unsupportedTags.size)
    notes.push(
      msg('ttc.unsupportedTags', { tags: [...ctx.unsupportedTags].map((t) => `<${t}>`).join(' ') })
    )
  notes.push(msg('cardcreator.textSize'))

  const project = (files.project as Json | undefined) ?? {}
  const file: ProjectFile = {
    formatVersion: FORMAT_VERSION,
    name: str(project.name)?.trim() || 'Card Creator',
    dataFile: 'data/cards.xlsx',
    sets: setDefs,
    ...(Object.keys(ctx.variables).length ? { variables: ctx.variables } : {})
  }
  return {
    file,
    templates: [...templates.values()].map((t) => t.raw),
    sheets,
    libraryIcons: [...ctx.library].sort(),
    notes
  }
}
