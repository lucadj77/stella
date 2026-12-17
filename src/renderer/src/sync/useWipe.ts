import { useState } from 'react'
import { confirmKey } from '../components/confirm'
import { useI18n } from '../i18n/context'
import type { StellaSync } from './useStellaSync'

/**
 * «Esci e cancella tutto», solo nel browser: per chi usa Stella su un computer non suo. Prima
 * sincronizza il progetto aperto, se è collegato, poi scollega Google e cancella i dati del sito.
 * null dove non c'è (app per computer e per tablet).
 */
export function useWipe(
  sync: StellaSync,
  dirty: boolean,
  save: () => Promise<boolean>
): { wiping: boolean; wipe(): Promise<void> } | null {
  const { t } = useI18n()
  const [wiping, setWiping] = useState(false)
  const api = window.api.sync
  if (!api?.wipe) return null
  const wipe = async (): Promise<void> => {
    const lost = (await api.unsyncedInBrowser?.().catch(() => [])) ?? []
    const ok = await confirmKey(
      t,
      'sync.wipeConfirm',
      { lost: lost.length ? t('sync.wipeLost', { names: lost.join(', ') }) : '' },
      { danger: true }
    )
    if (!ok) return
    setWiping(true)
    try {
      if (sync.status?.signedIn && sync.status.project) {
        let synced = true
        try {
          if (dirty && !(await save())) synced = false
          else await api.run()
        } catch {
          synced = false
        }
        if (!synced && !(await confirmKey(t, 'sync.wipeSyncFailed', undefined, { danger: true })))
          return
      }
      await api.wipe!()
      // la pagina riparte vuota, senza ricreare nulla
      location.replace(location.pathname + '?wiped')
    } finally {
      setWiping(false)
    }
  }
  return { wiping, wipe }
}
