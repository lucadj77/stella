import { useEffect, useState } from 'react'
import { messageFromError, type Message } from '../../../shared/messages'
import { useI18n } from '../i18n/context'
import { askConfirm } from './confirm'
import { changeSharedFolders, connectSharedFolder, useSharedFolders } from './sharedFolders'

/**
 * Le cartelle di immagini condivise del progetto (docs/specifica.md, 3.4): dove stanno su questo
 * computer, aggiungerne, ritrovarne una che manca, toglierla dal progetto
 */
export default function SharedFoldersPanel(): React.JSX.Element {
  const { t } = useI18n()
  const { names, missing } = useSharedFolders()
  const [paths, setPaths] = useState<Record<string, string>>({})
  const [error, setError] = useState<Message | null>(null)
  const desktop = !!window.api.chooseSharedFolder

  useEffect(() => {
    let alive = true
    window.api
      .sharedFolders?.()
      .then((p) => alive && setPaths(p))
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [names, missing])

  const run = async (fn: () => Promise<unknown>): Promise<void> => {
    setError(null)
    try {
      await fn()
      const p = await window.api.sharedFolders?.()
      if (p) setPaths(p)
    } catch (e) {
      setError(messageFromError(e))
    }
  }

  const remove = async (name: string): Promise<void> => {
    const ok = await askConfirm({
      title: t('shared.removeTitle', { name }),
      message: t('shared.removeMessage'),
      ok: t('shared.remove')
    })
    if (ok) await run(() => changeSharedFolders(names.filter((n) => n !== name)))
  }

  return (
    <div className="shared-folders">
      <h4>{t('shared.title')}</h4>
      <p className="muted small">{desktop ? t('shared.hint') : t('shared.webHint')}</p>
      {names.length === 0 ? (
        <p className="muted small">{t('shared.none')}</p>
      ) : (
        <ul>
          {names.map((name) => {
            const gone = missing.includes(name)
            const where = gone
              ? t('shared.notFound')
              : paths[name]
                ? paths[name]
                : t('shared.embedded')
            return (
              <li key={name} className={gone ? 'missing' : undefined}>
                <strong>@{name}</strong>
                <span className="muted small shared-path" title={where}>
                  {where}
                </span>
                <span className="shared-buttons">
                  {desktop && (
                    <button
                      className="small-btn"
                      onClick={() => void run(() => connectSharedFolder(name))}
                    >
                      {gone ? t('shared.locate') : t('shared.change')}
                    </button>
                  )}
                  <button className="small-btn" onClick={() => void remove(name)}>
                    {t('shared.remove')}
                  </button>
                </span>
              </li>
            )
          })}
        </ul>
      )}
      {desktop && (
        <button onClick={() => void run(() => connectSharedFolder())}>{t('shared.add')}</button>
      )}
      {error && <div className="banner error">{t(error)}</div>}
    </div>
  )
}
