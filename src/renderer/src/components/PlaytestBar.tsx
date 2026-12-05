import { useEffect, useState } from 'react'
import type { PlaytestStatus } from '../../../shared/api'
import { useI18n } from '../i18n/context'

const pad = (n: number): string => String(n).padStart(2, '0')

/** Barra fissa in alto durante la registrazione di un playtest, con "Fine test" */
export default function PlaytestBar({
  status,
  stopping,
  onStop
}: {
  status: PlaytestStatus
  stopping: boolean
  onStop(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const secs = Math.max(0, Math.floor((now - Date.parse(status.started ?? '')) / 1000)) || 0
  const time = `${Math.floor(secs / 60)}:${pad(secs % 60)}`
  return (
    <div className="playtest-bar" role="status">
      <span className="playtest-dot">●</span>
      <strong>{t('playtest.recording')}</strong>
      <span>{t('playtest.moves', { n: status.moves ?? 0 })}</span>
      <span>{time}</span>
      <span className="spacer" />
      <button
        className="danger"
        title={t('playtest.stopHint')}
        disabled={stopping}
        onClick={onStop}
      >
        {stopping ? t('playtest.stopping') : t('playtest.stop')}
      </button>
    </div>
  )
}
