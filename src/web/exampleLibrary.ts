import { mkdir, readdir, readFile, writeFile } from './shims/fs'
import { dirname } from './shims/path'
import { libraryExample, libraryLanguage } from '../shared/exampleLibrary'
import { MessageError, msg } from '../shared/messages'
import { projectFolderName } from '../shared/model/projectName'
import { PROJECT_FILE } from '../shared/project'

// La libreria di esempi nella versione web (src/shared/exampleLibrary.ts): gli stessi file di
// resources/library/<lingua>/<id>, inclusi nella build, copiati nella cartella scelta.

const FILES = import.meta.glob('../../resources/library/{en,it}/**/*', {
  query: '?url',
  import: 'default',
  eager: true
}) as Record<string, string>

/** Percorso dentro l'esempio, se il file è di quell'esempio in quella lingua */
function inExample(key: string, lang: string, id: string): string | null {
  const m = /\/library\/([^/]+)\/([^/]+)\/(.+)$/.exec(key)
  return m && m[1] === lang && m[2] === id ? m[3] : null
}

export async function createWebLibraryProject(
  id: string,
  lang: string,
  name: string,
  parent: string
): Promise<string> {
  const example = libraryExample(id)
  if (!example) throw new MessageError(msg('library.unknown', { id }))
  const folderName = projectFolderName(name)
  if (!folderName) throw new MessageError(msg('newProject.invalidName'))
  const l = libraryLanguage(lang)
  const dest = `${parent.replace(/\/+$/, '')}/${folderName}`
  let entries: string[] = []
  try {
    entries = ((await readdir(dest)) as string[]).filter((n) => !n.startsWith('.'))
  } catch {
    // la cartella non c'è ancora
  }
  if (entries.length) throw new MessageError(msg('newProject.notEmpty', { folder: dest }))
  for (const [key, url] of Object.entries(FILES)) {
    const rel = inExample(key, l, example.id)
    if (!rel) continue
    const data = new Uint8Array(await (await fetch(url)).arrayBuffer())
    await mkdir(dirname(`${dest}/${rel}`), { recursive: true })
    await writeFile(`${dest}/${rel}`, data)
  }
  const file = `${dest}/${PROJECT_FILE}`
  const project = JSON.parse((await readFile(file, 'utf8')) as string) as Record<string, unknown>
  project.name = name.trim()
  await writeFile(file, JSON.stringify(project, null, 1) + '\n', 'utf8')
  return dest
}
