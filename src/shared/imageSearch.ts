// Ricerca di immagini libere in archivi online: Openverse (immagini con licenza libera da molte
// fonti), Poly Haven (texture CC0) e il Metropolitan Museum (opere di pubblico dominio).
// Qui solo i dati e le funzioni pure; le richieste stanno in src/main/library/imageSearch.ts.
// Vedi docs/specifica.md, sezione 10.1.4.

import { isValidAssetName } from './library'

export const IMAGE_SOURCES = ['openverse', 'polyhaven', 'met'] as const
export type ImageSource = (typeof IMAGE_SOURCES)[number]

export const OPENVERSE_API = 'https://api.openverse.org'
export const POLYHAVEN_API = 'https://api.polyhaven.com'
export const MET_API = 'https://collectionapi.metmuseum.org/public/collection'

/** Risultati per pagina */
export const SEARCH_PAGE = 20

/** Un'immagine trovata */
export interface ImageHit {
  source: ImageSource
  /** Identificativo nella fonte */
  id: string
  title: string
  author?: string
  /** Fonte d'origine dentro l'archivio (Openverse: flickr, wikimedia…) */
  provider?: string
  /** Identificativo SPDX, o "PDM-1.0" per il pubblico dominio */
  license: string
  /** Pagina dell'immagine sul sito d'origine */
  page: string
  /** Anteprima piccola */
  thumb: string
  /** File da scaricare; per Poly Haven si chiede al momento, secondo la risoluzione */
  full?: string
  width?: number
  height?: number
}

export interface ImageSearchOptions {
  /** Pagina, da 1 */
  page?: number
  /** Openverse: tipo di immagine */
  kind?: 'all' | 'photo' | 'illustration'
  /** Openverse: senza le licenze con condizioni (condivisione allo stesso modo, non commerciale) */
  hideRestricted?: boolean
  /** Poly Haven: categoria */
  category?: string
}

export interface ImageSearchResult {
  hits: ImageHit[]
  /** Risultati in tutto, se la fonte lo dice */
  total: number
  /** C'è un'altra pagina */
  more: boolean
}

/** Risoluzioni delle texture di Poly Haven che si possono scaricare */
export const POLYHAVEN_SIZES = ['1k', '2k', '4k'] as const
export type PolyHavenSize = (typeof POLYHAVEN_SIZES)[number]

/** Stato della chiave di Openverse di questo computer */
export interface OpenverseKeyStatus {
  registered: boolean
  /** L'email è stata confermata (solo allora i limiti salgono) */
  verified?: boolean
  name?: string
  email?: string
}

// ---- Openverse ----

/** Licenza di Openverse ("by-sa", "4.0") come identificativo SPDX */
export function openverseLicense(license: unknown, version: unknown): string {
  const l = String(license ?? '').toLowerCase()
  const v = String(version ?? '').trim()
  if (l === 'cc0') return 'CC0-1.0'
  if (l === 'pdm') return 'PDM-1.0'
  if (!l) return ''
  const parts = l.split('-').map((p) => p.toUpperCase())
  return `CC-${parts.join('-')}${v ? '-' + v : ''}`
}

/** Valori del parametro license di Openverse senza le licenze con condizioni */
export const OPENVERSE_FREE_LICENSES = 'cc0,pdm,by'

/** Indirizzo della ricerca di Openverse */
export function openverseQuery(query: string, opts: ImageSearchOptions): string {
  const q = new URLSearchParams({
    q: query,
    page: String(opts.page ?? 1),
    page_size: String(SEARCH_PAGE),
    // solo licenze che permettono di modificare l'immagine e di vendere il gioco
    license_type: 'commercial,modification'
  })
  if (opts.kind === 'photo') q.set('category', 'photograph')
  if (opts.kind === 'illustration') q.set('category', 'illustration,digitized_artwork')
  if (opts.hideRestricted) q.set('license', OPENVERSE_FREE_LICENSES)
  return `${OPENVERSE_API}/v1/images/?${q}`
}

/** Risultati dalla risposta di /v1/images/ */
export function parseOpenverse(data: unknown, page = 1): ImageSearchResult {
  const d = (data ?? {}) as Record<string, unknown>
  const results = Array.isArray(d.results) ? (d.results as Record<string, unknown>[]) : []
  const hits: ImageHit[] = []
  for (const r of results) {
    const id = String(r.id ?? '')
    if (!id) continue
    hits.push({
      source: 'openverse',
      id,
      title: String(r.title ?? '').trim() || id,
      ...(r.creator ? { author: String(r.creator).trim() } : {}),
      ...(r.source ? { provider: String(r.source) } : {}),
      license: openverseLicense(r.license, r.license_version),
      page: String(r.foreign_landing_url ?? ''),
      thumb: String(r.thumbnail ?? `${OPENVERSE_API}/v1/images/${id}/thumb/`),
      ...(r.url ? { full: String(r.url) } : {}),
      ...(Number(r.width) > 0 ? { width: Number(r.width) } : {}),
      ...(Number(r.height) > 0 ? { height: Number(r.height) } : {})
    })
  }
  const total = Number(d.result_count) || hits.length
  const pages = Number(d.page_count) || 1
  return { hits, total, more: page < pages }
}

// ---- Poly Haven ----

export interface PolyHavenTexture {
  id: string
  name: string
  tags: string[]
  categories: string[]
  authors: string[]
}

/** Texture dalla risposta di /assets?t=textures */
export function parsePolyHavenList(data: unknown): PolyHavenTexture[] {
  if (!data || typeof data !== 'object') return []
  const out: PolyHavenTexture[] = []
  for (const [id, raw] of Object.entries(data as Record<string, unknown>)) {
    if (!raw || typeof raw !== 'object') continue
    const a = raw as Record<string, unknown>
    out.push({
      id,
      name: String(a.name ?? id),
      tags: Array.isArray(a.tags) ? a.tags.map(String) : [],
      categories: Array.isArray(a.categories) ? a.categories.map(String) : [],
      authors: a.authors && typeof a.authors === 'object' ? Object.keys(a.authors as object) : []
    })
  }
  return out.sort((x, y) => x.name.localeCompare(y.name))
}

/** Categorie delle texture con il loro numero, dalla più usata; senza le "collection: …" */
export function polyHavenCategories(list: PolyHavenTexture[]): [string, number][] {
  const count = new Map<string, number>()
  for (const t of list)
    for (const c of t.categories)
      if (!c.startsWith('collection')) count.set(c, (count.get(c) ?? 0) + 1)
  return [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}

/**
 * Texture che corrispondono alla ricerca: ogni parola deve comparire nel nome, nei tag, nelle
 * categorie o nell'id. Il nome pesa più dei tag.
 */
export function filterPolyHaven(
  list: PolyHavenTexture[],
  query: string,
  category?: string
): PolyHavenTexture[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const scored: [PolyHavenTexture, number][] = []
  for (const t of list) {
    if (category && !t.categories.includes(category)) continue
    const name = `${t.name} ${t.id.replace(/_/g, ' ')}`.toLowerCase()
    const rest = [...t.tags, ...t.categories].join(' ').toLowerCase()
    let score = 0
    let ok = true
    for (const w of words) {
      if (name.includes(w)) score += 2
      else if (rest.includes(w)) score += 1
      else ok = false
    }
    if (ok) scored.push([t, score])
  }
  return scored.sort((a, b) => b[1] - a[1]).map(([t]) => t)
}

export const polyHavenThumb = (id: string): string =>
  `https://cdn.polyhaven.com/asset_img/thumbs/${encodeURIComponent(id)}.png?width=256&height=256&format=webp`

export const polyHavenPage = (id: string): string =>
  `https://polyhaven.com/a/${encodeURIComponent(id)}`

export function polyHavenHit(t: PolyHavenTexture): ImageHit {
  return {
    source: 'polyhaven',
    id: t.id,
    title: t.name,
    ...(t.authors.length ? { author: t.authors.join(', ') } : {}),
    license: 'CC0-1.0',
    page: polyHavenPage(t.id),
    thumb: polyHavenThumb(t.id)
  }
}

/**
 * Indirizzo del file del colore (Diffuse) di una texture, dalla risposta di /files/<id>: la
 * risoluzione chiesta in JPG, o la più vicina che c'è. I nomi dei file non sono uniformi, per
 * questo si legge l'elenco invece di comporre l'indirizzo.
 */
export function polyHavenDiffuse(
  data: unknown,
  size: PolyHavenSize
): { url: string; size: string } | null {
  const d = (data ?? {}) as Record<string, Record<string, Record<string, { url?: string }>>>
  const maps = d.Diffuse ?? d.diffuse ?? d.Color ?? d.color
  if (!maps || typeof maps !== 'object') return null
  const order = ['1k', '2k', '4k', '8k', '16k']
  const want = order.indexOf(size)
  const sizes = Object.keys(maps).sort(
    (a, b) =>
      Math.abs(order.indexOf(a) - want) - Math.abs(order.indexOf(b) - want) ||
      order.indexOf(a) - order.indexOf(b)
  )
  for (const s of sizes) {
    const files = maps[s]
    const file = files?.jpg ?? files?.png
    if (file?.url) return { url: file.url, size: s }
  }
  return null
}

// ---- Metropolitan Museum ----

/** Indirizzo della ricerca (v1.1, a pagine: la v1 è stata chiusa il 1/10/2026) */
export function metQuery(query: string, page: number, limit = SEARCH_PAGE * 2): string {
  const q = new URLSearchParams({
    q: query,
    hasImages: 'true',
    offset: String((page - 1) * limit),
    limit: String(limit)
  })
  return `${MET_API}/v1.1/search?${q}`
}

export function parseMetSearch(data: unknown): { total: number; ids: number[] } {
  const d = (data ?? {}) as Record<string, unknown>
  const ids = Array.isArray(d.objectIDs) ? d.objectIDs.map(Number).filter((n) => n > 0) : []
  return { total: Number(d.total) || 0, ids }
}

/** Un'opera di /v1/objects/<id>: solo se è di pubblico dominio e ha un'immagine */
export function parseMetObject(data: unknown): ImageHit | null {
  const o = (data ?? {}) as Record<string, unknown>
  if (o.isPublicDomain !== true) return null
  const small = String(o.primaryImageSmall ?? '')
  const full = String(o.primaryImage ?? '')
  if (!small && !full) return null
  const id = String(o.objectID ?? '')
  const date = String(o.objectDate ?? '').trim()
  const artist = String(o.artistDisplayName ?? '').trim()
  return {
    source: 'met',
    id,
    title: String(o.title ?? '').trim() || id,
    ...(artist ? { author: artist } : {}),
    ...(date ? { provider: date } : {}),
    license: 'CC0-1.0',
    page: String(o.objectURL ?? `https://www.metmuseum.org/art/collection/search/${id}`),
    thumb: small || full,
    full: full || small
  }
}

// ---- comuni ----

/** Nome della fonte in sources.json e nei crediti */
export function sourceLabel(hit: Pick<ImageHit, 'source' | 'provider'>): string {
  if (hit.source === 'openverse') return hit.provider ? `Openverse (${hit.provider})` : 'Openverse'
  if (hit.source === 'polyhaven') return 'Poly Haven'
  return 'The Metropolitan Museum of Art'
}

/** Lato in centimetri stampando a 300 dpi, con un decimale */
export function printCm(px: number, dpi = 300): number {
  return Math.round((px / dpi) * 25.4) / 10
}

/** Nome di file proposto dal titolo: minuscole, trattini, al massimo 40 caratteri */
export function suggestImageName(title: string, fallback = 'image'): string {
  const base = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\.(jpe?g|png|webp|svg|gif|tiff?)$/i, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '')
  return isValidAssetName(base) ? base : fallback
}
