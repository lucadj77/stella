// Variabili del progetto: vedi docs/specifica.md, sezione 6.1.
import { translation } from './language'
import type { RawLayer } from './normalize'

/** Aspetto di un'immagine nel testo: valori della variabile o attributi in {nome tint=red} */
export interface ImageSettings {
  /** Ricolora l'immagine: pensato per le icone monocromatiche. null = colori originali */
  tint?: string | null
  /** Altezza rispetto alla riga di testo: 1 = altezza normale delle icone */
  scale?: number
  /** Spostamento verticale nel testo, in % dell'altezza della riga; positivo verso l'alto */
  raise?: number
  /** Rotazione in gradi, in senso orario */
  rotate?: number
  /** Ribaltamento orizzontale (h), verticale (v) o entrambi (hv) */
  flip?: Flip
  /** 0-1 */
  opacity?: number
  /**
   * Contorno che segue la sagoma dell'immagine: spessore in mm, oppure in % dell'altezza
   * dell'immagine se termina con %. null (stroke=none) toglie quello della variabile
   */
  stroke?: ImageStroke | null
}

export interface ImageStroke {
  color: string
  width: number | string
}

export type Flip = 'h' | 'v' | 'hv'

/** Icona o immagine richiamata con {nome} nei testi, come sorgente di un livello o con bg= */
export interface ImageVariable extends ImageSettings {
  type: 'image'
  /** File in assets/, risolto come le altre immagini (sezione 3.1) */
  src: string
  /**
   * Sfondo dietro l'immagine, ovunque la variabile si mostri: una forma predefinita (circle,
   * square, rounded, hexagon, diamond), un file di assets/ o un'altra variabile immagine
   */
  bg?: string
  /** Colore dello sfondo; senza, la forma prende il colore del testo e l'immagine i suoi */
  bgColor?: string
  /** Spazio tra l'immagine e il bordo dello sfondo, in frazione del lato per parte: 0.2 = 20% */
  bgPad?: number
  /**
   * Icona composta: più immagini e testi a livelli, come un piccolo template. Con i livelli `src`
   * non conta. La misura resta quella di un'icona: l'altezza è quella della riga
   */
  layers?: IconLayers
  /**
   * Parametri dell'icona composta, in ordine: nei livelli sono campi ({n} nei testi, o la sorgente
   * di un livello), e si richiama con {costo:3} o {costo:n=3}
   */
  params?: string[]
  /** Valore base di un parametro, usato quando il richiamo non lo dà: parametro → valore */
  defaults?: Record<string, string>
}

/** I livelli di un'icona composta, in mm, scritti come nei file dei template */
export interface IconLayers {
  width: number
  height: number
  layers: RawLayer[]
}

/** Testo con markup che prende il posto di {nome} */
export interface TextVariable {
  type: 'text'
  text: string
  /** Testo nelle altre lingue del progetto (lingua → testo); mancante o vuoto vale `text` */
  texts?: Record<string, string>
  /**
   * Nomi dei parametri, in ordine: con ["dai", "ricevi"] il testo scrive {dai} e {ricevi} (e
   * {dai|carta|carte}), e si richiama con {scambia:3:1} o {scambia:ricevi=1:dai=3}
   */
  params?: string[]
  /** Valore base di un parametro, usato quando il richiamo non lo dà: parametro → valore */
  defaults?: Record<string, string>
}

/** Colore con un nome, usabile in ogni proprietà colore */
export interface ColorVariable {
  type: 'color'
  color: string
}

/** Testo o numero costante, usabile nei testi e nelle formule */
export interface ValueVariable {
  type: 'value'
  value: string
  /** Valore nelle altre lingue, come `texts` delle variabili di testo */
  values?: Record<string, string>
}

export type Variable = ImageVariable | TextVariable | ColorVariable | ValueVariable
export type VariableType = Variable['type']
export type Variables = Record<string, Variable>

export const VARIABLE_TYPES: VariableType[] = ['image', 'text', 'color', 'value']

export function emptyVariable(type: VariableType): Variable {
  switch (type) {
    case 'image':
      return { type, src: '' }
    case 'text':
      return { type, text: '' }
    case 'color':
      return { type, color: '#000000' }
    default:
      return { type: 'value', value: '' }
  }
}

/** Nome valido: lettere, cifre, _ e -, senza spazi né caratteri del markup */
/**
 * Nel testo della variabile, il parametro `from` diventa `to`: {dai} → {offri},
 * {dai|carta|carte} → {offri|carta|carte}, anche dentro le forme; `\{dai}` resta com'è
 */
export function renameParameter(text: string, from: string, to: string): string {
  if (!text.includes(from)) return text
  const inner = (s: string): string =>
    s.replace(/(?<!\\)\{\s*([^{}|]+?)\s*\}/g, (m, n: string) => (n === from ? `{${to}}` : m))
  return text.replace(
    /(?<!\\)\{([^{}|:*\s]+)(\|(?:[^{}]|\{[^{}]*\})*)?\}/g,
    (m, n: string, forms?: string) =>
      n === from ? `{${to}${forms === undefined ? '' : inner(forms)}}` : m
  )
}

/**
 * Parametri rinominati tra due versioni di una variabile: stessa posizione, nome nuovo, e il nome
 * vecchio non c'è più. Servono a cambiare i richiami {scambia:dai=3} nel resto del progetto.
 */
export function renamedParameters(
  before: Variable | undefined,
  after: Variable | undefined
): [string, string][] {
  const a = parameterNames(before)
  const b = parameterNames(after)
  if (!a.length || a.length !== b.length) return []
  return a.flatMap((x, i): [string, string][] =>
    x !== b[i] && !b.includes(x) && !a.includes(b[i]) ? [[x, b[i]]] : []
  )
}

/** Un argomento del richiamo come è scritto, con la sua posizione nel testo degli argomenti */
export interface ArgumentSegment {
  text: string
  from: number
}

const QUOTES: Record<string, string> = { '"': '"', '“': '”' }
const NAMED_START = /^[\p{L}\p{N}_-]+\s*=\s*$/u

/**
 * Divide gli argomenti di un richiamo, {scambia:dai=3:ricevi=1}: li separano i due punti o il punto
 * e virgola (come in Excel), e uno spazio prima di un argomento con il nome di un parametro
 * ({scambia:dai=3 ricevi=1}). Non dividono un \: o \; scritto, ciò che sta dentro graffe e ciò che
 * sta tra virgolette ("a:b", dai="a; b"). I pezzi restano come sono scritti.
 */
export function argumentSegments(s: string, names: string[] = []): ArgumentSegment[] {
  const out: ArgumentSegment[] = []
  let start = 0
  let depth = 0
  let quote: string | null = null
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (quote) {
      if (c === quote) quote = null
      continue
    }
    if (c === '\\' && (s[i + 1] === ':' || s[i + 1] === ';')) {
      i++
      continue
    }
    if (c === '{') depth++
    else if (c === '}') depth = Math.max(0, depth - 1)
    if (depth > 0) continue
    const so = s.slice(start, i)
    if (c === ':' || c === ';') {
      out.push({ text: so, from: start })
      start = i + 1
    } else if (c in QUOTES && (so.trim() === '' || NAMED_START.test(so.trimStart()))) {
      quote = QUOTES[c]
    } else if (/\s/.test(c) && so.trim() !== '' && names.length) {
      const m = s.slice(i).match(/^\s+([\p{L}\p{N}_-]+)\s*=/u)
      if (m && names.includes(m[1])) {
        out.push({ text: so, from: start })
        start = i
      }
    }
  }
  out.push({ text: s.slice(start), from: start })
  return out
}

/** Un argomento tra virgolette senza le virgolette: "a:b" → a:b */
export function unquote(s: string): { value: string; quoted: boolean } {
  const t = s.trim()
  const close = QUOTES[t[0]]
  return close && t.length >= 2 && t.endsWith(close)
    ? { value: t.slice(1, -1), quoted: true }
    : { value: t, quoted: false }
}

/** Il testo di una variabile aspetta parametri: contiene {1}, {2}... (anche {1|carta|carte}) */
export const hasParameters = (text: string, params?: string[]): boolean =>
  (params?.length ?? 0) > 0 || /(?<!\\)\{\d+(\|(?:[^{}]|\{\d+\})*)?\}/.test(text)

/** Parametri con nome della variabile, senza vuoti né doppioni */
export function parameterNames(v: Variable | undefined): string[] {
  if ((v?.type !== 'text' && v?.type !== 'image') || !v.params) return []
  return [...new Set(v.params.map((p) => p.trim()).filter(Boolean))]
}

/**
 * Chiave nascosta tra i campi con i nomi dei parametri di una variabile, divisi da :. I campi
 * passano di mano in mano (anche copiati), e con loro i nomi che servono a {scambia:dai=3}.
 */
export const PARAMS_KEY = (name: string): string => `\u0001params:${name}`

/** Chiave nascosta tra i campi con i valori base dei parametri, in JSON, nell'ordine dei nomi */
export const DEFAULTS_KEY = (name: string): string => `\u0001defaults:${name}`

/** I valori base dei parametri nell'ordine dei nomi: null dove non c'è */
export function parameterDefaults(
  v: { defaults?: Record<string, string> },
  params: string[]
): (string | null)[] {
  return params.map((p) => {
    const d = v.defaults?.[p]
    return d !== undefined && d !== '' ? d : null
  })
}

/**
 * Nel testo di una variabile, i parametri con nome diventano numeri: {dai} → {1},
 * {dai|carta|carte} → {1|carta|carte}, anche dentro le forme. Il resto del testo non cambia.
 */
export function numberParameters(text: string, params: string[]): string {
  if (!params.length) return text
  const index = new Map(params.map((p, i) => [p, i + 1]))
  const inner = (s: string): string =>
    s.replace(/(?<!\\)\{([^{}|]+)\}/g, (m, n: string) =>
      index.has(n.trim()) ? `{${index.get(n.trim())}}` : m
    )
  return text.replace(
    /(?<!\\)\{([^{}|:*\s]+)(\|(?:[^{}]|\{[^{}]*\})*)?\}/g,
    (m, n: string, forms?: string) =>
      index.has(n) ? `{${index.get(n)}${forms === undefined ? '' : inner(forms)}}` : m
  )
}

/** Un nome di sole cifre si confonderebbe con i parametri {1}, {2} delle variabili di testo */
export const isValidVariableName = (name: string): boolean =>
  /^[\p{L}\p{N}_-]+$/u.test(name) && !/^\d+$/.test(name)

const MAX_DEPTH = 5

/**
 * Valori di testo e valore come campi di base della carta: i campi con lo stesso nome li
 * sostituiscono. I testi possono richiamare altre variabili di testo o valore.
 */
export function variableFields(
  vars: Variables | undefined,
  language?: string
): Record<string, string> {
  if (!vars) return {}
  // un documento lungo lo chiede per ogni blocco di ogni pagina: finché le variabili sono le
  // stesse (lo stesso oggetto) il risultato non cambia
  let byLanguage = fieldsCache.get(vars)
  if (!byLanguage) fieldsCache.set(vars, (byLanguage = new Map()))
  const key = language ?? ''
  let fields = byLanguage.get(key)
  if (!fields) byLanguage.set(key, (fields = Object.freeze(computeVariableFields(vars, language))))
  return fields
}

const fieldsCache = new WeakMap<Variables, Map<string, Readonly<Record<string, string>>>>()

function computeVariableFields(vars: Variables, language?: string): Record<string, string> {
  const out: Record<string, string> = {}
  const names: Record<string, string> = {}
  // nella lingua chiesta, se la variabile ha la traduzione; altrimenti nella principale
  for (const [name, v] of Object.entries(vars)) {
    if (v.type === 'text') {
      const params = parameterNames(v)
      out[name] = numberParameters(translation(v.texts, language) ?? v.text, params)
      if (params.length) names[PARAMS_KEY(name)] = params.join(':')
      const defaults = parameterDefaults(v, params)
      if (defaults.some((d) => d !== null)) names[DEFAULTS_KEY(name)] = JSON.stringify(defaults)
    } else if (v.type === 'value') out[name] = translation(v.values, language) ?? v.value
  }
  for (let i = 0; i < MAX_DEPTH; i++) {
    let changed = false
    for (const name of Object.keys(out)) {
      const next = out[name].replace(/(?<!\\)\{([^{}*]+)\}/g, (m, ref: string) => {
        const r = ref.trim()
        // {1}, {2} nel testo di una variabile sono parametri, anche se c'è una variabile 1
        return r !== name && r in out && !/^\d+$/.test(r) ? out[r] : m
      })
      if (next !== out[name]) {
        out[name] = next
        changed = true
      }
    }
    if (!changed) break
  }
  return Object.keys(names).length ? { ...out, ...names } : out
}

/** Tavolozza del progetto: nome → colore. Un nome può ridefinire un colore predefinito (red) */
export function palette(vars: Variables | undefined): Record<string, string> {
  const out: Record<string, string> = {}
  if (vars)
    for (const [name, v] of Object.entries(vars)) if (v.type === 'color') out[name] = v.color
  return out
}

/**
 * Colore effettivo: "rosso" e "{rosso}" danno il colore della variabile, ogni altro valore
 * resta com'è (codice esadecimale o nome standard).
 */
export function resolveColor(color: string, pal: Record<string, string>): string
export function resolveColor(color: undefined, pal: Record<string, string>): undefined
export function resolveColor(
  color: string | undefined,
  pal: Record<string, string>
): string | undefined
export function resolveColor(
  color: string | undefined,
  pal: Record<string, string>
): string | undefined {
  if (!color) return color
  const name = color
    .trim()
    .replace(/^\{(.*)\}$/, '$1')
    .trim()
  return Object.prototype.hasOwnProperty.call(pal, name) ? pal[name] : color
}

/**
 * Font effettivo: "{titoli}" dà il testo della variabile titoli (anche se richiama altre
 * variabili); ogni altro valore è già il nome di una famiglia.
 */
export function resolveFont(font: string, vars: Variables | undefined): string {
  const m = font.trim().match(/^\{([^{}]+)\}$/)
  if (!m) return font
  const value = variableFields(vars)[m[1].trim()]
  return value === undefined ? font : value.trim()
}

/**
 * Un testo che è solo una porzione con uno sfondo, come `[{n}]{bg=oro color=white}`: un numero o
 * una parola sopra un'immagine. Nell'interfaccia si mostra tra le icone.
 */
export function isBadgeText(v: Variable | undefined): boolean {
  return v?.type === 'text' && /^\[[^[\]]*\]\{(?:[^{}]*\s)?bg=[^\s{}]+[^{}]*\}$/.test(v.text.trim())
}

/** Il tipo con cui una variabile si mostra: un testo con sfondo sta tra le icone */
export function variableKind(v: Variable): VariableType {
  return isBadgeText(v) ? 'image' : v.type
}

/** Variabile immagine con questo nome, se c'è */
export function imageVariable(
  name: string,
  vars: Variables | undefined
): ImageVariable | undefined {
  const v = vars?.[name.trim()]
  return v?.type === 'image' ? v : undefined
}

/** Attributi delle immagini nel testo, con il tipo di valore: per il parser e per l'aiuto */
export const IMAGE_ATTRIBUTES = {
  tint: 'color',
  size: 'size',
  raise: 'number',
  rotate: 'number',
  flip: 'flip',
  opacity: 'size',
  stroke: 'stroke'
} as const

const number = (s: string): number | null => {
  const n = Number(s.trim().replace(',', '.'))
  return s.trim() !== '' && Number.isFinite(n) ? n : null
}

/** "150%" o "1.5" → 1.5 */
const ratio = (s: string): number | null => {
  const n = number(s.replace(/%$/, ''))
  return n === null ? null : s.trim().endsWith('%') ? n / 100 : n
}

/**
 * Legge gli attributi dopo il nome in {spada tint=red size=150% rotate=90 flip=h}.
 * Restituisce null se il testo non è una lista di attributi; bad = attributi non validi.
 */
export function parseImageAttrs(src: string): { settings: ImageSettings; bad: string[] } | null {
  const parts = src.trim().split(/\s+/).filter(Boolean)
  if (!parts.length || !parts.every((p) => p.includes('='))) return null
  const settings: ImageSettings = {}
  const bad: string[] = []
  for (const p of parts) {
    const eq = p.indexOf('=')
    const key = p.slice(0, eq).toLowerCase()
    const value = p.slice(eq + 1)
    let ok = !!value
    switch (key) {
      case 'tint':
      case 'color':
        settings.tint = value === 'none' ? null : value
        break
      case 'size': {
        const n = ratio(value)
        ok = n !== null && n > 0
        if (ok) settings.scale = n!
        break
      }
      case 'raise':
      case 'rotate': {
        const n = number(value.replace(/°$/, ''))
        ok = n !== null
        if (ok) settings[key] = n!
        break
      }
      case 'flip': {
        const f = value.toLowerCase()
        const flip =
          f === 'h' || f === 'v' ? f : f === 'hv' || f === 'vh' || f === 'both' ? 'hv' : null
        ok = !!flip || f === 'none'
        if (flip) settings.flip = flip
        else if (ok) settings.flip = undefined
        break
      }
      case 'opacity': {
        const n = ratio(value)
        ok = n !== null && n >= 0 && n <= 1
        if (ok) settings.opacity = n!
        break
      }
      case 'stroke': {
        // stroke=white/0.3 (mm), stroke=white/8% (dell'altezza), stroke=white, stroke=none
        if (value === 'none') {
          settings.stroke = null
          break
        }
        const stroke = parseImageStroke(value)
        ok = !!stroke
        if (stroke) settings.stroke = stroke
        break
      }
      default:
        ok = false
    }
    if (!ok) bad.push(p)
  }
  return { settings, bad }
}

/** "white/0.3", "white/8%" o "white" (0,3 mm): il contorno di un'immagine nel testo */
export function parseImageStroke(value: string): ImageStroke | null {
  const slash = value.lastIndexOf('/')
  const color = (slash < 0 ? value : value.slice(0, slash)).trim()
  const w =
    slash < 0
      ? ''
      : value
          .slice(slash + 1)
          .trim()
          .replace(',', '.')
  if (!color) return null
  if (!w) return { color, width: 0.3 }
  if (/^\d+(\.\d+)?%$/.test(w)) return parseFloat(w) > 0 ? { color, width: w } : null
  const n = number(w)
  return n !== null && n > 0 ? { color, width: n } : null
}

/** Spessore del contorno in mm, per un'immagine alta `height` mm */
export function imageStrokeWidth(s: ImageStroke, height: number): number {
  return typeof s.width === 'string' ? (parseFloat(s.width) / 100) * height : s.width
}

/** Le impostazioni scritte nel testo prevalgono su quelle della variabile */
export function mergeImageSettings(
  base: ImageSettings | undefined,
  over?: ImageSettings
): ImageSettings {
  // flip=none scrive flip: undefined, che deve annullare quello della variabile
  return { ...base, ...over }
}

/** Combina due ribaltamenti: h + h = nessuno */
export function combineFlip(a: Flip | undefined, h: boolean, v: boolean): [boolean, boolean] {
  return [h !== !!a?.includes('h'), v !== !!a?.includes('v')]
}

const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6})(?![0-9a-z])/gi

/**
 * Colori scritti come codice nel progetto (template, stili, variabili, celle dei fogli), dal più
 * usato, al massimo `limit`. Si mostrano nel selettore insieme ai colori del progetto.
 */
export function usedColors(sources: unknown[], limit = 24): string[] {
  const count = new Map<string, number>()
  for (const s of sources) {
    const text = typeof s === 'string' ? s : JSON.stringify(s ?? '')
    for (const m of text.matchAll(HEX)) {
      const c = m[0].toUpperCase()
      count.set(c, (count.get(c) ?? 0) + 1)
    }
  }
  return [...count]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([c]) => c)
}
