import { useContext } from 'react'
import { useI18n } from '../i18n/context'
import { VisibleSections } from '../shell/areas'
import { ChevronIcon, ExpandIcon } from './icons'

/** Sezione della barra laterale: il titolo apre e chiude l'elenco */
export default function SidebarSection({
  id,
  icon,
  title,
  open,
  count,
  onToggle,
  onManage,
  actions,
  hint,
  hidden,
  children
}: {
  id: string
  icon: React.ReactNode
  title: string
  open: boolean
  /** Numero di voci, mostrato accanto al titolo */
  count?: number
  onToggle(open: boolean): void
  /** Apre la scheda della sezione in «Gestisci il progetto» */
  onManage?(): void
  /** Pulsanti a destra del titolo, per esempio "+" */
  actions?: React.ReactNode
  /** Spiegazione della sezione, sul titolo */
  hint?: string
  /** Sezione nascosta, per esempio quando non ha voci da mostrare */
  hidden?: boolean
  children: React.ReactNode
}): React.JSX.Element | null {
  const { t } = useI18n()
  // ogni area della barra in alto mostra solo le sue sezioni
  const visible = useContext(VisibleSections)
  if (hidden || (visible && !visible.includes(id))) return null
  return (
    <section className={open ? 'sidebar-section' : 'sidebar-section closed'} id={`sidebar-${id}`}>
      <h2 className="with-action">
        <button
          className="section-toggle"
          aria-expanded={open}
          title={hint}
          onClick={() => onToggle(!open)}
        >
          <ChevronIcon open={open} />
          <span className="section-icon">{icon}</span>
          <span className="section-title">{title}</span>
          {count !== undefined && <span className="section-count">{count}</span>}
        </button>
        {actions}
        {onManage && (
          <button
            className="icon-btn section-manage"
            title={t('manage.sectionHint', { section: title })}
            aria-label={t('manage.sectionHint', { section: title })}
            onClick={onManage}
          >
            <ExpandIcon />
          </button>
        )}
      </h2>
      {open && children}
    </section>
  )
}
