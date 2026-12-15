// Icone composte: un'icona fatta di livelli, come un piccolo template (vedi ImageVariable.layers)
import { placeArguments } from './bind'
import { denormalizeLayer, normalizeLayer, walkLayers, type RawLayer } from './normalize'
import { translateLayer } from './edit'
import type { GroupLayer, Layer, Template, TextLayer } from './template'
import {
  argumentSegments,
  parameterDefaults,
  parameterNames,
  type IconLayers,
  type ImageVariable,
  type Variable
} from './variables'

/** Misura di partenza di un'icona composta nuova, in mm: un quadrato come una riga alta */
export const ICON_SIZE = 20

export function isLayeredIcon(
  v: Variable | undefined
): v is ImageVariable & { layers: IconLayers } {
  return v?.type === 'image' && !!v.layers
}

/**
 * Il piccolo template che disegna l'icona: senza abbondanza, margini né angoli. Con i parametri
 * (nell'editor), i livelli che leggerebbero una colonna che non è un parametro diventano fissi:
 * nell'icona non c'è altro da leggere
 */
export function iconTemplate(name: string, icon: IconLayers, params?: string[]): Template {
  const fix = (l: Layer): Layer => {
    if (l.type === 'group') return { ...l, children: l.children.map(fix) }
    if (!params || l.source.kind !== 'column') return l
    return params.includes(l.source.column ?? l.name) ? l : { ...l, source: { kind: 'fixed' } }
  }
  return {
    name,
    width: icon.width,
    height: icon.height,
    bleed: 0,
    safeMargin: 0,
    cornerRadius: 0,
    front: icon.layers.map((l, i) => fix(normalizeLayer(l, i))),
    back: []
  }
}

/** I livelli tornano nell'icona dopo una modifica nell'editor */
export function iconLayersOf(t: Template): IconLayers {
  return { width: t.width, height: t.height, layers: t.front.map(denormalizeLayer) }
}

/**
 * I valori dei parametri di un richiamo: {costo:3}, {costo:n=3} → { n: '3' }. Senza valore un
 * parametro vale `fallback` (nel pannello di scrittura una lettera, sulla carta niente)
 */
export function iconArguments(
  v: Variable,
  rest: string | undefined,
  fallback?: (param: string) => string
): Record<string, string> {
  const names = parameterNames(v)
  const args = placeArguments(rest ? argumentSegments(rest, names).map((a) => a.text) : [], names)
  const defaults = v.type === 'text' || v.type === 'image' ? parameterDefaults(v, names) : []
  return Object.fromEntries(
    names.map((p, i) => [p, args[i] ?? defaults[i] ?? (fallback ? fallback(p) : '')])
  )
}

/** Divide {costo:n=3} in nome e argomenti */
export function splitCall(ref: string): { name: string; rest?: string } {
  const colon = ref.indexOf(':')
  return colon < 0
    ? { name: ref.trim() }
    : { name: ref.slice(0, colon).trim(), rest: ref.slice(colon + 1) }
}

/**
 * Un'icona composta nuova: un cerchio colorato con il parametro n scritto sopra. Il livello di
 * testo si chiama n: legge il valore del parametro come una colonna legge la cella
 */
export function starterIcon(param = 'n'): IconLayers {
  const s = ICON_SIZE
  const text: RawLayer = {
    type: 'text',
    name: param,
    text: '3',
    x: 0,
    y: 0,
    w: s,
    h: s,
    align: 'center',
    valign: 'middle',
    color: '#FFFFFF',
    size: 36,
    weight: 800
  }
  const circle: RawLayer = {
    type: 'shape',
    shape: 'ellipse',
    name: 'sfondo',
    x: 0,
    y: 0,
    w: s,
    h: s,
    fill: '#B07A1E'
  }
  return { width: s, height: s, layers: [text, circle] }
}

/**
 * Un parametro cambia nome: lo seguono i livelli che si chiamano come lui, le colonne che lo
 * leggono e i {nome} scritti nei testi e nelle proprietà
 */
export function renameIconParameter(icon: IconLayers, from: string, to: string): IconLayers {
  const esc = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const ref = new RegExp(`\\{${esc}(?=[}|])`, 'g')
  const walk = (x: unknown, key?: string): unknown => {
    if (typeof x === 'string')
      return (key === 'name' || key === 'column') && x === from ? to : x.replace(ref, `{${to}`)
    if (Array.isArray(x)) return x.map((y) => walk(y))
    if (x && typeof x === 'object')
      return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, walk(y, k)]))
    return x
  }
  return { ...icon, layers: walk(icon.layers) as RawLayer[] }
}

/**
 * I testi del gruppo che possono diventare parametri: nome del livello e valore da passare
 * all'icona. Un testo che legge una colonna passa il campo ({forza}), così ogni carta mostra il
 * suo valore come prima; gli altri il testo di adesso
 */
export function groupTexts(group: GroupLayer): { name: string; text: string }[] {
  return walkLayers(group.children)
    .filter((l): l is TextLayer => l.type === 'text')
    .map((l) => ({
      name: l.name,
      text: l.source.kind === 'column' ? `{${l.source.column ?? l.name}}` : l.text
    }))
}

/**
 * Un gruppo del template diventa un'icona composta: il gruppo intero, spostato in alto a
 * sinistra, con la sua misura. I testi scelti come parametri leggono il loro valore dal
 * richiamo, come una colonna
 */
export function groupToIcon(group: GroupLayer, params: string[]): IconLayers {
  const moved = translateLayer({ ...group, rotation: 0 }, -group.x, -group.y)
  const asParam = (l: Layer): Layer => {
    if (l.type === 'group') return { ...l, children: l.children.map(asParam) }
    // gli altri livelli sono fissi: un'icona non ha colonne, solo i parametri
    return params.includes(l.name)
      ? { ...l, source: { kind: 'column', column: null } }
      : { ...l, source: { kind: 'fixed' } }
  }
  return {
    width: Math.max(1, group.w),
    height: Math.max(1, group.h),
    layers: [denormalizeLayer(asParam(moved))]
  }
}

/** Il richiamo dell'icona con i valori di adesso dei parametri: costo:n=3 */
export function iconCall(name: string, args: { name: string; value: string }[]): string {
  const quoted = (v: string): string => (/[:;\s"]/.test(v) ? `"${v.replace(/"/g, '\\"')}"` : v)
  return args.length ? `${name}:${args.map((a) => `${a.name}=${quoted(a.value)}`).join(':')}` : name
}

/** Il livello immagine che prende il posto del gruppo: stesso nome, posto, misura e rotazione */
export function iconImageLayer(group: GroupLayer, src: string): Layer {
  const raw: RawLayer = {
    type: 'image',
    name: group.name,
    x: group.x,
    y: group.y,
    w: group.w,
    h: group.h,
    src,
    fit: 'contain'
  }
  return {
    ...normalizeLayer(raw, 0),
    id: group.id,
    rotation: group.rotation,
    opacity: group.opacity,
    anchor: group.anchor,
    constraints: group.constraints,
    source: { kind: 'fixed' }
  } as Layer
}
