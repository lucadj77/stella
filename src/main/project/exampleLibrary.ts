import { existsSync } from 'fs'
import { readdir, readFile, writeFile } from 'fs/promises'
import { join } from 'path'
import { libraryExample, libraryLanguage } from '../../shared/exampleLibrary'
import { MessageError, msg } from '../../shared/messages'
import { projectFolderName } from '../../shared/model/projectName'
import { PROJECT_FILE } from '../../shared/project'
import { copyTree } from './example'

// Un nuovo progetto da un esempio della libreria (src/shared/exampleLibrary.ts): la copia nella
// lingua dell'interfaccia, in <parent>/<nome>, con il nome scelto dall'utente.

/** Cartella degli esempi inclusi nell'app: il main sta in out/main, resources/ è due livelli sopra */
export function libraryRoot(): string {
  return join(__dirname, '..', '..', 'resources', 'library')
}

export async function createFromLibrary(
  id: string,
  lang: string,
  name: string,
  parent: string,
  root = libraryRoot()
): Promise<string> {
  const example = libraryExample(id)
  if (!example) throw new MessageError(msg('library.unknown', { id }))
  const folderName = projectFolderName(name)
  if (!folderName || !parent.trim()) throw new MessageError(msg('newProject.invalidName'))
  const from = join(root, libraryLanguage(lang), example.id)
  if (!existsSync(join(from, PROJECT_FILE))) throw new MessageError(msg('library.unknown', { id }))
  const folder = join(parent, folderName)
  try {
    const entries = (await readdir(folder)).filter((n) => !n.startsWith('.'))
    if (entries.length) throw new MessageError(msg('newProject.notEmpty', { folder }))
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e
  }
  await copyTree(from, folder)
  // il progetto prende il nome scritto dall'utente; le traduzioni del nome restano
  const file = join(folder, PROJECT_FILE)
  const project = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>
  project.name = name.trim()
  await writeFile(file, JSON.stringify(project, null, 1) + '\n', 'utf8')
  return folder
}
