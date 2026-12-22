import { useEffect, useState } from 'react'
import { messageFromError, type Message } from '../../../shared/messages'
import { useI18n } from '../i18n/context'
import { askConfirm } from './confirm'
import {
  changeSharedFolders,
  connectSharedFolder,
  useSharedFolders,
  watchSharedFolders
} from './sharedFolders'

/**
 * Avviso in cima al progetto per ogni cartella condivisa che su questo computer non si trova
 * (docs/specifica.md, 3.4): si sceglie dov'è, o la si toglie dal progetto. Finché il progetto è
 * aperto rilegge le cartelle condivise quando si torna alla finestra
 */
export default function SharedMissingBanner(): React.JSX.Element | null {
  const { t } = useI18n()
  const { names, missing } = useSharedFolders()
  const [closed, setClosed] = useState<string[]>([])
  const [error, setError] = useState<Message | null>(null)
  useEffect(() => watchSharedFolders(), [])
  const shown = missing.filter((m) => names.includes(m) && !closed.includes(m))
  if (!shown.length && !error) return null
  const run = async (fn: () => Promise<unknown>): Promise<void> => {
    setError(null)
    try {
      await fn()
    } catch (e) {
      setError(messageFromError(e))
    }
  }
  return (
    <>
      {shown.map((name) => (
        <div key={name} className="banner warning closable shared-missing">
          <span>{t('shared.missingBanner', { name })}</span>
          {window.api.chooseSharedFolder && (
            <button onClick={() => void run(() => connectSharedFolder(name))}>
              {t('shared.locate')}
            </button>
          )}
          <button
            onClick={() =>
              void run(async () => {
                const ok = await askConfirm({
                  title: t('shared.removeTitle', { name }),
                  message: t('shared.removeMessage'),
                  ok: t('shared.remove')
                })
                if (ok) await changeSharedFolders(names.filter((n) => n !== name))
              })
            }
          >
            {t('shared.remove')}
          </button>
          <button
            className="banner-close"
            title={t('dialog.close')}
            aria-label={t('dialog.close')}
            onClick={() => setClosed((c) => [...c, name])}
          >
            ×
          </button>
        </div>
      ))}
      {error && <div className="banner error">{t(error)}</div>}
    </>
  )
}
