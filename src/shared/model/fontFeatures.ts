/**
 * Caratteristiche OpenType dei caratteri: "lnum smcp" (cifre allineate, maiuscoletto), "-liga"
 * per spegnerne una, "ss01=2" per scegliere una variante. Separate da spazi, virgole o +.
 */
export const COMMON_FEATURES = [
  'lnum',
  'onum',
  'tnum',
  'pnum',
  'smcp',
  'c2sc',
  'swsh',
  'dlig',
  'frac',
  'ordn',
  'zero',
  '-liga',
  'ss01'
] as const

interface Feature {
  tag: string
  value: number
}

const TOKEN = /^(-)?([a-z0-9]{4})(?:=(\d+))?$/i

function parse(text: string): { features: Feature[]; bad: string[] } {
  const features: Feature[] = []
  const bad: string[] = []
  for (const token of text.split(/[\s,+]+/).filter(Boolean)) {
    const m = TOKEN.exec(token)
    if (!m) bad.push(token)
    else features.push({ tag: m[2], value: m[1] ? 0 : m[3] !== undefined ? Number(m[3]) : 1 })
  }
  return { features, bad }
}

/** Valore CSS font-feature-settings, o undefined se non c'è niente da accendere o spegnere */
export function featureSettings(text: string | undefined | null): string | undefined {
  if (!text) return undefined
  const { features } = parse(text)
  return features.length ? features.map((f) => `"${f.tag}" ${f.value}`).join(', ') : undefined
}

/**
 * Stile CSS delle caratteristiche. Il maiuscoletto (smcp, c2sc) passa da font-variant-caps: usa i
 * glifi del carattere se ci sono, altrimenti il browser lo simula con maiuscole rimpicciolite.
 * Serve perché molti file (quelli di Google Fonts per primi) non hanno smcp.
 */
export function featureStyle(text: string | undefined | null): {
  fontFeatureSettings?: string
  fontVariantCaps?: 'small-caps' | 'all-small-caps'
} {
  if (!text) return {}
  const { features } = parse(text)
  const on = (tag: string): boolean => features.some((f) => f.tag === tag && f.value > 0)
  const caps = on('smcp') ? (on('c2sc') ? 'all-small-caps' : 'small-caps') : undefined
  const rest = caps ? features.filter((f) => f.tag !== 'smcp' && f.tag !== 'c2sc') : features
  return {
    ...(rest.length
      ? { fontFeatureSettings: rest.map((f) => `"${f.tag}" ${f.value}`).join(', ') }
      : {}),
    ...(caps ? { fontVariantCaps: caps } : {})
  }
}

/** Parti che non sono caratteristiche (servono quattro lettere o cifre: lnum, ss01) */
export function badFeatures(text: string): string[] {
  return parse(text).bad
}
