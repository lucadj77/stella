import type { AssetsUpdate, Sources } from '../../../shared/library'
import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { BindContext, ProjectCards } from '../../../shared/model/bind'
import type { Variables } from '../../../shared/model/variables'
import type { PageEntry } from '../../../shared/model/pageIndex'
import type { Localization } from '../../../shared/model/language'
import { numberFormatting, type NumberSettings } from '../../../shared/model/numberFormat'
import { useProjectFonts } from './fonts'
import { isRemoteImage } from '../../../shared/model/assets'
import { encodeRemotePath } from '../../../shared/model/remoteUrl'
import { isQrImage, qrDataUrl, qrText } from '../../../shared/model/qr'

/** Provenienza dei file importati o scaricati (assets/sources.json) */
export const SourcesContext = createContext<Sources>({})

/** File sotto assets/ del progetto aperto, per risolvere i nomi delle immagini */
export const AssetsContext = createContext<string[]>([])

/**
 * Nell'editor: riceve il riquadro disegnato dei livelli che seguono un testo (e dei testi
 * seguiti), che non è quello salvato; null quando torna quello salvato
 */
export const FittedBoxContext = createContext<
  ((id: string, box: { x: number; y: number; w: number; h: number } | null) => void) | null
>(null)

let remoteVersion = 0

/**
 * Le immagini collegate si rileggono da internet: si tolgono dalla cache, cambia il loro
 * indirizzo interno e il progetto si ridisegna
 */
export async function refreshRemoteImages(urls: string[]): Promise<void> {
  await window.api.forgetRemoteImages(urls)
  remoteVersion++
  publishAssetsUpdate({})
}

let sharedVersion = 0

/**
 * Le immagini delle cartelle condivise si possono cambiare in un altro programma mentre il
 * progetto è aperto: quando si rileggono cambia il loro indirizzo interno, e si ridisegnano
 */
export function bumpSharedVersion(): void {
  sharedVersion++
}

export function assetUrl(path: string): string {
  if (isQrImage(path)) return qrDataUrl(qrText(path))
  if (window.api.assetUrl) return window.api.assetUrl(path)
  if (isRemoteImage(path)) return `gc-asset://remote${encodeRemotePath(path, remoteVersion)}`
  const url = `gc-asset://project/${path.split('/').map(encodeURIComponent).join('/')}`
  return path.startsWith('@') && sharedVersion ? `${url}?v=${sharedVersion}` : url
}

/**
 * Il valore dei parametri di un'icona composta richiamata senza argomenti: nel pannello di
 * scrittura una lettera, così si vede dove andrà il valore; sulla carta niente
 */
export const IconPlaceholderContext = createContext<((param: string) => string) | null>(null)

/** Stili di testo del progetto (nome → attributi), usati con .nome nel markup */
export const StylesContext = createContext<Record<string, string>>({})

/** Salva uno stile del progetto (def null lo elimina); null se non c'è un progetto aperto */
export const SaveStyleContext = createContext<
  ((name: string, def: string | null, oldName?: string) => void) | null
>(null)

/** Nell'editor i livelli vuoti si mostrano comunque, per poterli vedere e prendere */
export const ShowEmptyContext = createContext(false)
/** Spento al tavolo: nessuno legge lì i testi che escono dal riquadro, e misurarli a ogni carta mostrata rallenta. */
export const OverflowCheckContext = createContext(true)

const assetListeners = new Set<(u: Partial<AssetsUpdate>) => void>()

/** Avvisa il progetto aperto che gli asset sono cambiati, per esempio dopo un'importazione */
export function publishAssetsUpdate(u: Partial<AssetsUpdate>): void {
  assetListeners.forEach((l) => l(u))
}

export function onAssetsUpdate(cb: (u: Partial<AssetsUpdate>) => void): () => void {
  assetListeners.add(cb)
  return () => assetListeners.delete(cb)
}

/** Variabili del progetto aperto (docs/specifica.md, 6.1) */
export const VariablesContext = createContext<Variables>({})

/** Colori scritti come codice nel progetto aperto, dal più usato: vedi usedColors */
export const ProjectColorsContext = createContext<string[]>([])

/** Lingua in cui si mostrano le carte, se non è quella principale del progetto */
export const LocalizationContext = createContext<Localization | undefined>(undefined)

/** Lingue del progetto, la principale per prima; vuoto se il progetto ha una sola lingua */
export const ProjectLanguagesContext = createContext<string[]>([])

/** Lingue e formati dei numeri del progetto aperto: vedi model/numberFormat.ts */
export const NumberSettingsContext = createContext<NumberSettings>({})

/** Nelle formule del progetto aperto 2,5 è un numero: la lingua principale usa la virgola */
export function useDecimalComma(): boolean {
  const settings = useContext(NumberSettingsContext)
  return useMemo(() => numberFormatting(settings)?.decimalComma ?? false, [settings])
}

/**
 * Set e template del progetto: i livelli immagine con sorgente card:… vi trovano il componente
 * da disegnare. Assente, quei livelli restano vuoti.
 */
export const ProjectCardsContext = createContext<ProjectCards | undefined>(undefined)

/**
 * Set e template del progetto aperto, sempre: per scegliere il componente da mostrare in un
 * livello immagine anche quando nessuno ancora lo fa
 */
export const AllCardsContext = createContext<ProjectCards | undefined>(undefined)

/** Ciò che serve per applicare una riga a un template: immagini, stili, variabili e lingua */
export function useBindContext(): BindContext {
  const assets = useContext(AssetsContext)
  const styles = useContext(StylesContext)
  const variables = useContext(VariablesContext)
  const localization = useContext(LocalizationContext)
  const settings = useContext(NumberSettingsContext)
  const cards = useContext(ProjectCardsContext)
  const { has: hasFont } = useProjectFonts()
  // a parte: resta lo stesso oggetto quando cambia solo `cards` (un template ritoccato), così chi
  // confronta i contesti di due disegni vede che i numeri non sono cambiati
  const language = localization?.language
  const numbers = useMemo(() => numberFormatting(settings, language), [settings, language])
  return useMemo(
    () => ({
      assets,
      styles,
      variables,
      hasFont,
      localization,
      numbers,
      ...(cards ? { cards } : {})
    }),
    [assets, styles, variables, hasFont, localization, numbers, cards]
  )
}

/**
 * Avvisa chi adatta il corpo del testo che un'icona colorata ha preso la sua larghezza: finché
 * non si conoscono le proporzioni dell'immagine l'icona è quadrata, e porta data-gc-pending.
 */
export const InlineImageReadyContext = createContext<() => void>(() => undefined)

/**
 * Chi disegna i {nomi} che il testo usa come segnaposto (le immagini in linea di un documento):
 * dà il disegno, o undefined per i nomi che non sono suoi
 */
export const InlineFigureContext = createContext<((name: string) => ReactNode | undefined) | null>(
  null
)

/**
 * Le voci dell'indice del documento avanzato e la pagina che si disegna: i blocchi ```index
 * dei testi con le funzioni avanzate le elencano. Assente fuori dalle pagine
 */
export const PageIndexContext = createContext<{ entries: PageEntry[]; page: number } | null>(null)
