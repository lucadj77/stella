import Segmented from '../components/Segmented'
import { useI18n } from '../i18n/context'
import { useLevelNotice, useUiLevel, type UiLevel } from './uiLevel'

/** L'interruttore Semplice / Completa, in fondo alla barra laterale */
export default function LevelSwitch(): React.JSX.Element {
  const { t } = useI18n()
  const [level, setLevel] = useUiLevel()
  return (
    <div className="level-switch tour-level" role="group" aria-label={t('level.label')}>
      <span className="muted small" title={t('level.hint')}>
        {t('level.label')}
      </span>
      <Segmented<UiLevel>
        value={level}
        options={[
          ['simple', t('level.simple'), t('level.simpleHint')],
          ['full', t('level.full'), t('level.fullHint')]
        ]}
        onChange={setLevel}
      />
    </div>
  )
}

/** Nella barra laterale compatta: un tasto solo, che passa all'altro livello */
export function LevelToggle(): React.JSX.Element {
  const { t } = useI18n()
  const [level, setLevel] = useUiLevel()
  const other: UiLevel = level === 'simple' ? 'full' : 'simple'
  return (
    <button
      className="sidebar-icon level-toggle"
      title={t('level.toggle', {
        level: t(`level.${level}`),
        other: t(`level.${other}`)
      })}
      onClick={() => setLevel(other)}
    >
      {t(`level.${level}`).charAt(0)}
    </button>
  )
}

/**
 * L'avviso per chi aggiorna da una versione senza livelli, alla prima apertura di un progetto:
 * spiega dove sono finiti gli strumenti e permette di tornare subito a Completa
 */
export function LevelNotice(): React.JSX.Element | null {
  const { t } = useI18n()
  const [shown, done] = useLevelNotice()
  const [, setLevel] = useUiLevel()
  if (!shown) return null
  return (
    <div className="tour-offer level-notice" role="region" aria-label={t('level.notice.title')}>
      <h3>{t('level.notice.title')}</h3>
      <p>{t('level.notice.text')}</p>
      <div className="tour-buttons">
        <button
          onClick={() => {
            setLevel('full')
            done()
          }}
        >
          {t('level.notice.full')}
        </button>
        <button className="primary" autoFocus onClick={done}>
          {t('level.notice.ok')}
        </button>
      </div>
    </div>
  )
}
