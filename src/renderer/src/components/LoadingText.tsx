import { useEffect, useState } from 'react'
import { useI18n } from '../i18n/context'

/** «Caricamento…», o i file che l'app per tablet sta scaricando da iCloud prima di aprire */
export function LoadingText(): React.JSX.Element {
  const { t } = useI18n()
  const [p, setP] = useState<{ done: number; total: number } | null>(null)
  useEffect(() => window.api.onLoadProgress?.(setP), [])
  return (
    <span className="muted">
      {p && p.total ? t('app.loadingCloud', { done: p.done, total: p.total }) : t('app.loading')}
    </span>
  )
}
