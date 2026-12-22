import { useEffect, useState } from 'react'
import GuideReader from './GuideReader'
import { useI18n } from '../i18n/context'

// La guida in una finestra a parte (#guide o #guide=<ancora>): solo il lettore, a tutta pagina.
// Chiederla di nuovo dall'app cambia l'ancora: la pagina resta e va alla sezione nuova.

const anchorOf = (hash: string): string | undefined => {
  const m = /^#guide=(.+)$/.exec(hash)
  return m ? decodeURIComponent(m[1]) : undefined
}

export default function GuideWindow(): React.JSX.Element {
  const { t } = useI18n()
  const [anchor, setAnchor] = useState(() => anchorOf(location.hash))
  // ogni richiesta apre la sua sezione, anche se è la stessa di prima
  const [asked, setAsked] = useState(0)
  useEffect(() => {
    const f = (): void => {
      setAnchor(anchorOf(location.hash))
      setAsked((n) => n + 1)
    }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  useEffect(() => {
    document.title = t('guide.window.title')
  }, [t])
  return (
    <div className="guide-page help-dialog reading">
      <GuideReader key={asked} anchor={anchor} />
    </div>
  )
}
