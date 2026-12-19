// Il caricamento su Steam Cloud come lo usa l'esportazione (RunEnv.ttsCloud), con gli errori del
// gioco tradotti in messaggi per l'utente.

import { join } from 'path'
import { MessageError, messageFromError, msg, type Message } from '../../shared/messages'
import { Cancelled, type TtsCloudEnv } from '../export/run'
import { TtsClient, TtsError, ttsConfigFile } from './automation'
import { uploadToCloud } from './cloud'
import { addToTable, tableFiles, updateTable } from './table'

/** Messaggio per un errore del collegamento a Tabletop Simulator */
export function ttsErrorMessage(e: unknown, home: string): Message {
  if (e instanceof MessageError) return messageFromError(e)
  if (e instanceof TtsError) {
    switch (e.code) {
      case 'not_installed':
        return msg('export.cloud.notInstalled', { file: ttsConfigFile(home) })
      case 'not_running':
      case 'connection':
        return msg('export.cloud.notRunning')
      case 'unauthorized':
      case 'authentication_failed':
      case 'bad_config':
        return msg('export.cloud.unauthorized')
      case 'too_large':
        return msg('export.cloud.tooLarge', { file: e.message })
      default:
        return msg('export.cloud.failed', { error: `${e.code}: ${e.message}` })
    }
  }
  return msg('export.cloud.failed', { error: e instanceof Error ? e.message : String(e) })
}

/** Messaggio per un errore sul tavolo aperto (di solito: nessun tavolo ospitato) */
function tableErrorMessage(e: unknown, home: string): Message {
  if (e instanceof TtsError && e.code === 'not_ready') return msg('export.cloud.tableNotReady')
  if (e instanceof TtsError && !['not_installed', 'not_running', 'connection'].includes(e.code))
    return msg('export.cloud.tableFailed', { error: `${e.code}: ${e.message}` })
  return ttsErrorMessage(e, home)
}

export function ttsCloudEnv(home: string, projectFolder: string): TtsCloudEnv {
  return {
    async check() {
      try {
        await TtsClient.open(home)
      } catch (e) {
        throw new MessageError(ttsErrorMessage(e, home))
      }
    },
    async upload(o) {
      try {
        const r = await uploadToCloud({ ...o, home, projectFolder })
        const warnings = r.warnings.map((w) => msg('export.cloud.deleteFailed', { error: w }))
        const out = {
          uploaded: r.uploaded,
          reused: r.reused,
          deleted: r.deleted,
          warnings
        } as Awaited<ReturnType<TtsCloudEnv['upload']>>
        if (o.table === 'saved') return out
        try {
          const client = await TtsClient.open(home)
          if (o.table === 'add') out.added = await addToTable(client, tableFiles(o.jsonFiles))
          else
            out.table = await updateTable(
              client,
              tableFiles(o.jsonFiles),
              { newDeckName: o.newCards, sets: o.sets, partial: o.partial },
              join(projectFolder, 'export', 'tts-table-update.json')
            )
        } catch (e) {
          warnings.push(tableErrorMessage(e, home))
        }
        return out
      } catch (e) {
        // annullata dall'utente: la gestisce l'esportazione
        if (e instanceof Cancelled) throw e
        return {
          uploaded: 0,
          reused: 0,
          deleted: 0,
          warnings: [ttsErrorMessage(e, home)]
        }
      }
    }
  }
}
