import type { SearchEntry } from '../../../shared/commandSearch'
import type { GuidePart } from '../../../shared/guideSearch'
import { clock, VIDEOS } from '../../../shared/videoSpots'
import type { MenuEntry } from '../components/Menu'

/** Una voce della ricerca delle funzioni, con ciò che fa quando la si sceglie */
export interface CommandEntry extends SearchEntry {
  run(): void
  /** Scorciatoia da tastiera, solo da mostrare */
  shortcut?: string
  /** Per una funzione spenta: quando torna disponibile */
  why?: string
  /** Per una funzione spenta: che cosa fare al suo posto, con il nome del pulsante */
  instead?: { label: string; run(): void }
}

/** Senza i puntini e la freccia dei menu: «Esporta…» si legge «Esporta» */
const plain = (label: string): string => label.replace(/\s*[…▾]+$/, '').trim()

/**
 * Le voci di un menu come funzioni da cercare. `where` è il nome del menu; il titolo di un
 * gruppo si aggiunge al percorso («Progetto › Dati»). La descrizione al passaggio del mouse
 * diventa testo in cui cercare, insieme ai sinonimi dati per etichetta.
 */
export function menuEntries(
  prefix: string,
  where: string,
  items: readonly MenuEntry[],
  synonyms: (label: string) => string | undefined = () => undefined,
  /** Le voci hanno senso solo col nome del menu davanti: «Esporta: Componenti» */
  named = false
): CommandEntry[] {
  const out: CommandEntry[] = []
  let group = where
  items.forEach((item, i) => {
    if (item === 'sep') return
    if ('heading' in item) {
      group = `${where} › ${item.heading}`
      return
    }
    if (item.danger) return
    out.push({
      id: `${prefix}.${i}`,
      kind: 'function',
      title: named ? `${where}: ${plain(item.label)}` : plain(item.label),
      where: group,
      keywords: [item.title, synonyms(item.label)].filter(Boolean).join(' '),
      disabled: item.disabled,
      why: item.disabled ? item.disabledWhy : undefined,
      shortcut: item.shortcut,
      run: item.onClick
    })
  })
  return out
}

const langOf = (lang: string): 'it' | 'en' => (lang === 'it' ? 'it' : 'en')

/** I capitoli e le sezioni della guida: si cercano per titolo e si aprono nella guida completa */
export function guideEntries(
  parts: readonly GuidePart[],
  label: string,
  open: (anchor: string) => void
): CommandEntry[] {
  return parts.map((p) => ({
    id: `guide.${p.anchor}`,
    kind: 'guide' as const,
    title: p.title.replace(/^[\d.]+\s+/, ''),
    where: p.chapter ? `${label} · ${p.chapter}` : label,
    run: () => open(p.anchor)
  }))
}

/** I video e i loro capitoli: si cercano per titolo e si aprono al minuto giusto */
export function videoEntries(
  lang: string,
  label: (n: number) => string,
  open: (url: string) => void
): CommandEntry[] {
  const l = langOf(lang)
  const out: CommandEntry[] = []
  for (const v of VIDEOS) {
    const base = `https://www.youtube.com/watch?v=${v.id[l]}`
    out.push({
      id: `video.${v.n}`,
      kind: 'video',
      title: v.title[l],
      where: label(v.n),
      run: () => open(base)
    })
    v.chapters[l].forEach(([seconds, title], i) => {
      // l'introduzione è il video stesso
      if (!seconds) return
      out.push({
        id: `video.${v.n}.${i}`,
        kind: 'video',
        title: title.replace(/^\d+ · /, ''),
        where: `${label(v.n)} · ${v.title[l]} · ${clock(seconds)}`,
        run: () => open(`${base}&t=${seconds}s`)
      })
    })
  }
  return out
}
