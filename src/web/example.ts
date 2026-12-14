import { mkdir, readFile, writeFile } from './shims/fs'
import { dirname } from './shims/path'
import { DATA_ROOT } from './fs/roots'
import { exampleFolderName, fullExampleUrl, type ExampleKind } from '../shared/example'
import { MessageError, msg } from '../shared/messages'
import { extractProjectZip } from '../main/project/projectZip'

// Il progetto d'esempio nella versione web (src/shared/example.ts): quello semplice con gli stessi
// file di resources/examples/<lingua>, inclusi nella build; quello completo scaricato dal sito. Alla prima richiesta si copiano nello spazio privato del sito (DATA_ROOT),
// dove si modificano e si salvano come una cartella scelta, senza chiedere permessi.

const FILES = import.meta.glob('../../resources/examples/**/*', {
  query: '?url',
  import: 'default',
  eager: true
}) as Record<string, string>

/** Percorso dentro l'esempio, se il file è della lingua data */
function inLanguage(key: string, lang: string): string | null {
  const m = /\/examples\/([^/]+)\/(.+)$/.exec(key)
  return m && m[1] === lang ? m[2] : null
}

/** Prepara l'esempio nella lingua dell'interfaccia (inglese se manca) e ne dà la cartella */
export async function prepareWebExample(
  lang: string,
  kind: ExampleKind = 'simple'
): Promise<string> {
  const l = Object.keys(FILES).some((k) => inLanguage(k, lang)) ? lang : 'en'
  const name = exampleFolderName(l, kind)
  const dest = `${DATA_ROOT}/${name}`
  try {
    await readFile(`${dest}/stella.json`)
    return dest
  } catch {
    // non c'è ancora: si copia o si scarica
  }
  if (kind === 'full') {
    let data: Uint8Array
    try {
      const res = await fetch(fullExampleUrl(l))
      if (!res.ok) throw new Error(String(res.status))
      data = new Uint8Array(await res.arrayBuffer())
    } catch {
      throw new MessageError(msg('example.downloadFailed'))
    }
    return extractProjectZip(data, DATA_ROOT, name)
  }
  for (const [key, url] of Object.entries(FILES)) {
    const rel = inLanguage(key, l)
    if (!rel) continue
    const data = new Uint8Array(await (await fetch(url)).arrayBuffer())
    await mkdir(dirname(`${dest}/${rel}`), { recursive: true })
    await writeFile(`${dest}/${rel}`, data)
  }
  return dest
}
