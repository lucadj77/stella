// Quali video tutorial riguardano la schermata aperta: ogni vista dichiara le sue schermate con
// useScreenVideos e l'icona play della barra in alto e l'Aiuto (F1) le leggono con
// useCurrentVideos. I pannelli dentro una schermata (le statistiche del set, il livello scelto
// nell'editor) vengono prima delle voci della schermata.

import { useEffect, useRef, useSyncExternalStore } from 'react'
import type { VideoSpot } from '../../shared/videoSpots'

type Entry = { id: number; level: number; spots: readonly VideoSpot[] }

let entries: Entry[] = []
let current: readonly VideoSpot[] = []
let nextId = 1
const listeners = new Set<() => void>()

function publish(): void {
  const seen = new Set<VideoSpot>()
  const out: VideoSpot[] = []
  for (const e of [...entries].sort((a, b) => b.level - a.level || b.id - a.id)) {
    for (const s of e.spots) {
      if (seen.has(s)) continue
      seen.add(s)
      out.push(s)
    }
  }
  current = out
  listeners.forEach((l) => l())
}

/** Dichiara le schermate di questa vista finché resta aperta (null: nessuna) */
export function useScreenVideos(
  spots: VideoSpot | readonly VideoSpot[] | null | undefined,
  /** 0 una schermata intera, 1 un pannello dentro una schermata: i pannelli vengono prima */
  level = 0
): void {
  const key = spots == null ? '' : typeof spots === 'string' ? spots : spots.join('|')
  const id = useRef(0)
  // la vista prende il suo posto nell'elenco quando si apre e lo tiene finché non si chiude
  useEffect(() => {
    const entry: Entry = { id: nextId++, level, spots: [] }
    id.current = entry.id
    entries = [...entries, entry]
    return () => {
      entries = entries.filter((e) => e.id !== entry.id)
      publish()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    entries = entries.map((e) =>
      e.id === id.current ? { ...e, spots: key ? (key.split('|') as VideoSpot[]) : [] } : e
    )
    publish()
  }, [key])
}

export function useCurrentVideos(): readonly VideoSpot[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current
  )
}
