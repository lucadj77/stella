import { guideParts, type GuidePart } from '../../../shared/guideSearch'

/** Il testo della guida nella lingua data, caricato la prima volta che si cerca */
const guideCache = new Map<string, Promise<GuidePart[]>>()
export function loadGuide(lang: string): Promise<GuidePart[]> {
  const key = lang === 'it' ? 'it' : 'en'
  let p = guideCache.get(key)
  if (!p) {
    p = (
      key === 'it'
        ? import('../../../../docs/guida/README.md?raw')
        : import('../../../../docs/guide/README.md?raw')
    ).then((m) => guideParts(m.default))
    guideCache.set(key, p)
  }
  return p
}
