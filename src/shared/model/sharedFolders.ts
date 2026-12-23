// Cartelle di immagini condivise fra più progetti (docs/specifica.md, 3.4): nomi e percorsi.
// Un file di una cartella condivisa si scrive "@<nome>/<percorso nella cartella>", nello stesso
// elenco dei file di assets/.

/** Cartella del progetto con le copie delle cartelle condivise (ZIP, tavolo in rete) */
export const SHARED_DIR = 'shared'

export const sharedPrefix = (name: string): string => `@${name}/`

/** "@Base/images/spada.png" → { name: "Base", rest: "images/spada.png" } */
export function splitSharedPath(path: string): { name: string; rest: string } | null {
  const m = /^@([^/]+)\/(.+)$/.exec(path)
  return m ? { name: m[1], rest: m[2] } : null
}

export const isSharedPath = (path: string): boolean => splitSharedPath(path) !== null

/** Nome valido per una cartella condivisa: lettere, cifre, spazi, - e _, senza / */
export function isValidSharedName(name: string): boolean {
  return /^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u.test(name) && name.length <= 40
}

/** Nome libero e valido per una cartella condivisa, dal nome della cartella sul disco */
export function sharedNameFor(folderName: string, used: string[]): string {
  const clean =
    folderName
      .replace(/[^\p{L}\p{N} _-]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^[ _-]+/, '')
      .slice(0, 36) || 'Shared'
  const taken = new Set(used.map((u) => u.toLowerCase()))
  let name = clean
  for (let n = 2; taken.has(name.toLowerCase()); n++) name = `${clean} ${n}`
  return name
}
