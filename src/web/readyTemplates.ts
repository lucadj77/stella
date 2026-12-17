import { readyLanguage, readyTemplate } from '../shared/readyTemplates'
import { MessageError, msg } from '../shared/messages'

// I template pronti nella versione web (shared/readyTemplates.ts): gli stessi ZIP di
// resources/ready-templates, inclusi nella build e letti con fetch.

const ZIPS = import.meta.glob('../../resources/ready-templates/{en,it}/*.zip', {
  query: '?url',
  import: 'default',
  eager: true
}) as Record<string, string>

export async function readWebReadyTemplate(
  id: string,
  lang: string
): Promise<{ name: string; data: Uint8Array }> {
  const t = readyTemplate(id)
  const name = `${id}.zip`
  const url = t && ZIPS[`../../resources/ready-templates/${readyLanguage(lang)}/${name}`]
  if (!url) throw new MessageError(msg('ready.unknown', { id }))
  return { name, data: new Uint8Array(await (await fetch(url)).arrayBuffer()) }
}
