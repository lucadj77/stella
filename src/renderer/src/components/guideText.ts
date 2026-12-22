import { guideParts, type GuidePart } from '../../../shared/guideSearch'

/**
 * Gli altri documenti della guida, nella stessa cartella del README di ogni lingua: si leggono
 * dopo la guida, nella finestra Aiuto e nella ricerca. Le loro ancore cominciano con il nome del
 * file (tavolo-comandi.md#…), come i link relativi che li indicano dalla guida
 */
const EXTRA: Record<'it' | 'en', string[]> = {
  it: ['tavolo-comandi.md'],
  en: ['table-commands.md']
}

// i documenti che ci sono: un file che manca viene saltato
const files = import.meta.glob<string>(
  ['../../../../docs/guida/tavolo-comandi.md', '../../../../docs/guide/table-commands.md'],
  { query: '?raw', import: 'default' }
)

/** Le sezioni di un documento in più: il titolo (#) apre, le ancore portano il nome del file */
export function extraParts(file: string, md: string): GuidePart[] {
  const parts = guideParts(md, true)
  const title = parts.find((p) => p.level === 1)?.title
  return parts.map((p) => ({
    ...p,
    anchor: p.level === 1 ? file : `${file}#${p.anchor}`,
    // i capitoli del documento dicono di quale documento sono, nella ricerca
    ...(p.level === 2 && title ? { chapter: title } : {})
  }))
}

/** Il testo della guida nella lingua data, caricato la prima volta che si cerca */
const guideCache = new Map<string, Promise<GuidePart[]>>()
export function loadGuide(lang: string): Promise<GuidePart[]> {
  const key = lang === 'it' ? 'it' : 'en'
  let p = guideCache.get(key)
  if (!p) {
    const dir = key === 'it' ? 'guida' : 'guide'
    p = Promise.all([
      (key === 'it'
        ? import('../../../../docs/guida/README.md?raw')
        : import('../../../../docs/guide/README.md?raw')
      ).then((m) => guideParts(m.default)),
      ...EXTRA[key].map((file) => {
        const load = files[`../../../../docs/${dir}/${file}`]
        return load ? load().then((md) => extraParts(file, md)) : Promise.resolve([])
      })
    ]).then((all) => all.flat())
    guideCache.set(key, p)
  }
  return p
}
