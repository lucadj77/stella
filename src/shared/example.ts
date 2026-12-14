import { SITE_URL } from './donate'

// Il progetto d'esempio, Meraviglie (Marvels in inglese), in due versioni: quella semplice è
// inclusa nell'app (resources/examples/<lingua>), quella completa si scarica dal sito la prima
// volta che la si chiede. Tutte e due si copiano in Documenti/Stella, dove si modificano.

export type ExampleKind = 'simple' | 'full'

const italian = (lang: string): boolean => lang === 'it'

/** Il nome della cartella dell'esempio, che è anche il nome del progetto */
export function exampleFolderName(lang: string, kind: ExampleKind): string {
  if (kind === 'full') return italian(lang) ? 'Meraviglie' : 'Marvels'
  return italian(lang) ? 'Meraviglie semplice' : 'Marvels simple'
}

/** Dove si scarica l'esempio completo */
export function fullExampleUrl(lang: string): string {
  return `${SITE_URL}progetti/${italian(lang) ? 'meraviglie' : 'marvels'}.zip`
}
