// I video tutorial collegati alle schermate dell'app: l'icona play rossa nelle finestre e nelle
// barre, e la riga in cima all'Aiuto (F1). Ogni voce è [numero del video, indice del capitolo]:
// senza capitolo il video si apre dall'inizio. I minuti stanno in videos.json, riletti da YouTube
// con scripts/video/chapters.mjs, così un video rifatto non chiede di cambiare questo file.
// Un video nuovo: si carica con i capitoli nella descrizione, si lancia lo script e si aggiungono
// qui le schermate che spiega. Il test controlla che ogni voce punti a un capitolo che esiste.

import data from './videos.json'

export type VideoRef = readonly [n: number, chapter?: number]

// prettier-ignore
export const VIDEO_SPOTS = {
  // Ingresso e progetto
  'start': [[1], [2], [3], [29]],
  'newProject': [[4, 1], [3, 0]],
  'manage': [[27, 1], [27, 2], [27, 3], [27, 4]],
  'importPackage': [[27, 4]],
  'backup': [[27, 3], [29, 6]],
  'sync': [[29, 0], [29, 1], [29, 3], [29, 8]],
  'findAll': [[11, 4], [27, 1]],
  'languages': [[18, 1], [18, 2], [18, 3], [18, 4]],
  'ai': [[28, 0], [28, 1], [28, 3]],
  // Set
  'set': [[11, 1], [7, 0], [11, 4]],
  'newSet': [[11, 0], [12, 2]],
  'importSheet': [[11, 2], [11, 3]],
  'stats': [[16, 1], [16, 2]],
  'stats.values': [[16, 1]],
  'stats.pivot': [[16, 1]],
  'stats.scatter': [[16, 1]],
  'stats.draw': [[16, 1]],
  'stats.dice': [[16, 1]],
  'stats.texts': [[16, 2]],
  'stats.overview': [[16, 1]],
  'generate': [[14, 1], [14, 2], [14, 3]],
  'split': [[14, 3]],
  // Template
  'newTemplate': [[5, 0], [3, 1]],
  'editor': [[5, 0], [5, 1], [3, 2]],
  'layer.text': [[5, 3], [9, 0], [3, 2]],
  'format': [[9, 1], [9, 3]],
  'styles': [[4, 4], [9, 1]],
  'layer.image': [[5, 2], [4, 1], [3, 2]],
  'crop': [[5, 2]],
  'layer.shape': [[5, 1], [6, 0], [13, 2]],
  'layer.value': [[8, 0], [7, 1]],
  'layer.snap': [[20, 1]],
  'layer.grid': [[15, 5], [15, 6]],
  'cellRules': [[15, 5]],
  'layer.group': [[6, 1]],
  'multi': [[6, 1], [6, 0]],
  'resize': [[15, 3]],
  'back': [[9, 4], [14, 3]],
  'derived': [[12, 2], [12, 3]],
  'list': [[7, 1]],
  'variants': [[12, 1], [12, 3]],
  'kind.board': [[15, 2], [15, 3]],
  'kind.tile': [[13, 3], [14, 3]],
  'kind.die': [[13, 4], [14, 1]],
  // Formule, variabili, icone, immagini
  'formula': [[8, 0], [8, 1], [8, 2], [8, 3]],
  'variable': [[9, 2], [10, 0], [4, 2]],
  'icons': [[4, 3], [9, 1]],
  'fonts': [[4, 4]],
  'image': [[4, 1], [27, 2]],
  // Documenti
  'document': [[17, 1], [17, 2]],
  'insertCard': [[17, 3]],
  'box': [[17, 3]],
  'anatomy': [[17, 3]],
  'docSetup': [[17, 3]],
  'docExport': [[17, 4]],
  // Esportazione e playtest
  'export.pdf': [[19, 1], [19, 2], [3, 4]],
  'export.images': [[19, 1]],
  'export.tts': [[20, 2], [20, 3]],
  'credits': [[19, 4]],
  'pick': [[19, 1]],
  'playtest': [[20, 4]],
  // Tavolo di gioco
  'table': [[22, 1], [21, 1]],
  'table.game': [[22, 2], [22, 3], [22, 4], [22, 5]],
  'table.notes': [[24, 3]],
  'table.online': [[26, 2], [26, 3], [26, 5]],
  'prep.table': [[21, 1], [21, 2]],
  'prep.areas': [[21, 2], [21, 3]],
  'prep.summary': [[21, 2]],
  'prep.turns': [[23, 1]],
  'prep.autos': [[23, 2], [23, 3]],
  'prep.scores': [[23, 4]],
  'prep.variants': [[24, 1], [24, 2]],
  'prep.code': [[21, 4]],
} as const satisfies Record<string, readonly VideoRef[]>

export type VideoSpot = keyof typeof VIDEO_SPOTS

interface VideoData {
  n: number
  title: { it: string; en: string }
  id: { it: string; en: string }
  chapters: { it: [number, string][]; en: [number, string][] }
}

export const VIDEOS: readonly VideoData[] = (data as { videos: VideoData[] }).videos

/** Una voce del menu dei video, già nella lingua dell'interfaccia */
export interface VideoLink {
  n: number
  title: string
  /** Il titolo del capitolo, senza il numero che alcuni hanno davanti */
  chapter?: string
  seconds: number
  url: string
}

const langOf = (lang: string): 'it' | 'en' => (lang === 'it' ? 'it' : 'en')

/** «4:01», «1:02:03» */
export function clock(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = String(seconds % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}

export function videoLink(ref: VideoRef, lang: string): VideoLink | null {
  const l = langOf(lang)
  const [n, chapter] = ref
  const v = VIDEOS.find((x) => x.n === n)
  if (!v) return null
  const c = chapter === undefined ? undefined : v.chapters[l][chapter]
  const seconds = c ? c[0] : 0
  return {
    n,
    title: v.title[l],
    chapter: c ? c[1].replace(/^\d+ · /, '') : undefined,
    seconds,
    url: `https://www.youtube.com/watch?v=${v.id[l]}${seconds ? `&t=${seconds}s` : ''}`
  }
}

/** Le voci di una schermata (anche più schermate insieme, senza ripetere la stessa voce) */
export function videoLinks(spots: VideoSpot | readonly VideoSpot[], lang: string): VideoLink[] {
  const seen = new Set<string>()
  const out: VideoLink[] = []
  for (const spot of typeof spots === 'string' ? [spots] : spots) {
    for (const ref of VIDEO_SPOTS[spot]) {
      const link = videoLink(ref, lang)
      if (!link || seen.has(link.url)) continue
      seen.add(link.url)
      out.push(link)
    }
  }
  return out
}

/** Il link a un video dall'inizio, per i link fissi come quelli della schermata d'ingresso */
export const videoStartUrl = (n: number, lang: string): string => videoLink([n], lang)?.url ?? ''
