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
  'start': [[15], [1], [2], [14]],
  'newProject': [[44, 1]],
  'manage': [[33, 1], [33, 4], [33, 5], [33, 8]],
  'importPackage': [[33, 8]],
  'backup': [[17, 3], [17, 4], [17, 5], [17, 1]],
  'findAll': [[18, 0], [18, 5]],
  'languages': [[12, 1], [12, 2], [12, 5], [12, 6]],
  'ai': [[6, 1], [6, 2], [43, 1]],
  // Set
  'set': [[10, 1], [10, 2], [10, 3], [45, 2], [45, 3], [18, 4]],
  'newSet': [[45, 1], [32, 3]],
  'importSheet': [[10, 7], [10, 8], [45, 5]],
  'stats': [[28, 1], [10, 5]],
  'stats.values': [[28, 2]],
  'stats.pivot': [[28, 4]],
  'stats.scatter': [[28, 5]],
  'stats.draw': [[28, 6]],
  'stats.dice': [[28, 7]],
  'stats.texts': [[28, 8]],
  'stats.overview': [[28, 9]],
  'generate': [[29, 1], [29, 2], [29, 5], [29, 7], [29, 8], [16, 1], [16, 5], [25, 3], [22, 7]],
  'split': [[16, 6]],
  // Template
  'newTemplate': [[7, 0], [26, 1], [44, 4], [2, 0]],
  'editor': [[2, 0], [26, 1], [44, 5], [18, 1]],
  'layer.text': [[20, 1], [20, 2], [4, 1], [2, 3]],
  'format': [[20, 3], [20, 4], [4, 1]],
  'styles': [[20, 8], [4, 3]],
  'layer.image': [[27, 1], [27, 3], [27, 4], [2, 2], [11, 1]],
  'crop': [[27, 2]],
  'layer.shape': [[27, 5], [27, 6], [27, 7]],
  'layer.value': [[22, 2], [44, 5]],
  'layer.snap': [[19, 2], [19, 3], [19, 4], [19, 5]],
  'layer.grid': [[8, 1], [8, 3], [24, 4]],
  'cellRules': [[8, 5], [8, 6], [23, 9]],
  'layer.group': [[26, 4], [26, 5]],
  'multi': [[26, 2], [26, 3], [18, 2], [18, 3]],
  'resize': [[26, 6]],
  'back': [[26, 7], [44, 12]],
  'derived': [[26, 8], [7, 1], [32, 2], [46, 1]],
  'list': [[31, 2], [31, 4]],
  'variants': [[31, 6], [32, 5], [32, 6]],
  'kind.board': [[24, 2], [47, 1], [7, 3], [7, 4], [24, 8]],
  'kind.tile': [[7, 2], [46, 2], [46, 3]],
  'kind.die': [[7, 5], [46, 4], [47, 5]],
  // Formule, variabili, icone, immagini
  'formula': [[13, 2], [13, 1], [23, 1], [23, 2], [23, 10], [4, 4]],
  'variable': [[21, 2], [21, 3], [30, 2], [44, 2]],
  'icons': [[21, 1], [11, 2], [4, 2], [44, 3]],
  'fonts': [[11, 3]],
  'image': [[11, 1], [33, 6]],
  // Documenti
  'document': [[5, 1], [30, 6]],
  'insertCard': [[5, 2]],
  'box': [[5, 4]],
  'anatomy': [[5, 5]],
  'docSetup': [[5, 6]],
  'docExport': [[5, 7]],
  // Esportazione e playtest
  'export.pdf': [[9, 2], [9, 3], [9, 4], [9, 5], [47, 7], [24, 10]],
  'export.images': [[9, 1]],
  'export.tts': [[3, 1], [3, 2], [3, 3], [19, 6], [24, 11]],
  'credits': [[9, 6]],
  'pick': [[9, 0]],
  'playtest': [[34, 2], [34, 4]],
  // Tavolo di gioco
  'table': [[35], [36, 1], [36, 2], [36, 4], [36, 5]],
  'table.game': [[41, 1], [41, 3], [41, 5], [41, 6], [41, 7]],
  'table.notes': [[41, 2]],
  'table.online': [[42, 2], [42, 7]],
  'prep.table': [[37, 1], [42, 1]],
  'prep.areas': [[37, 3], [37, 5], [37, 9], [37, 10]],
  'prep.summary': [[43, 3]],
  'prep.turns': [[38, 1], [38, 3]],
  'prep.autos': [[38, 4], [38, 7]],
  'prep.scores': [[40, 2], [40, 5]],
  'prep.variants': [[39, 1], [39, 2]],
  'prep.code': [[37, 11], [40, 6]],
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
