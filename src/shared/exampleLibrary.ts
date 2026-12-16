import type { ComponentKind } from './model/template'

// La libreria di esempi: piccoli progetti pronti da cui partire, scelti in «Nuovo progetto». Ogni
// esempio è in resources/library/<lingua>/<id>, in due copie: in quella inglese l'inglese è la
// lingua principale e l'italiano la traduzione, in quella italiana il contrario. Si crea
// copiando la cartella con il nome scelto dall'utente. Le anteprime stanno in
// resources/library/previews/<id>.png e non finiscono nel progetto.

export interface LibraryExample {
  /** Nome della cartella in resources/library/<lingua>/ e argomento di `stella new --example` */
  id: string
  /** I tipi di componenti che contiene, per le etichette e il filtro */
  kinds: ComponentKind[]
}

/** Gli esempi, nell'ordine in cui si mostrano */
export const LIBRARY_EXAMPLES: LibraryExample[] = [{ id: 'poker-deck', kinds: ['card'] }]

/** Le lingue delle copie: le altre interfacce usano quella inglese */
export type LibraryLanguage = 'en' | 'it'

export function libraryLanguage(lang: string | undefined): LibraryLanguage {
  return lang === 'it' ? 'it' : 'en'
}

/** La nota che spiega come è fatto l'esempio, nella lingua dell'interfaccia */
export function libraryNote(lang: string | undefined): string {
  return libraryLanguage(lang) === 'it' ? 'Come è fatto' : "How it's made"
}

export function libraryExample(id: string): LibraryExample | undefined {
  return LIBRARY_EXAMPLES.find((e) => e.id === id.trim().toLowerCase())
}
