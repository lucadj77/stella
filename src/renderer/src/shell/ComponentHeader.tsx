import { copiesColumn } from '../../../shared/model/copies'
import { countCards } from '../../../shared/model/overview'
import { kindOf, type Template } from '../../../shared/model/template'
import { toUnit, type LengthUnit } from '../../../shared/model/units'
import type { LoadedSet } from '../../../shared/project'
import Menu, { type MenuItem } from '../components/Menu'
import { KindIcon } from '../export/exportIcons'
import { useI18n } from '../i18n/context'
import { kindWords } from '../i18n/kinds'

/** La scheda aperta di un componente: i suoi elementi (carte, segnalini…) o il template */
export type ComponentTab = 'items' | 'template'

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)

interface Props {
  /** Il set del componente; null per un template aperto da solo (Gestisci, ricerca, barra laterale) */
  set: LoadedSet | null
  /** Il template del componente, o quello aperto da solo; manca se il set ne nomina uno che non c'è */
  template: Template | undefined
  /** Tutti i set del progetto, per dire chi usa il template */
  sets: LoadedSet[]
  tab: ComponentTab
  unit: LengthUnit
  onTab(tab: ComponentTab): void
  onOpenSet(index: number): void
  /** Menu ⋯ del set (rinomina, duplica, elimina…), accanto al nome */
  menu?: MenuItem[]
  /** Menu ▾ del nome: gli altri componenti, per passare dall'uno all'altro */
  switcher?: MenuItem[]
  /** Apre il pannello «Stili e variabili» */
  onStyles?(): void
  /** Esporta il documento avanzato (un set di pagine): PDF, PNG, HTML */
  onExportDocument?(): void
}

/**
 * Intestazione di un componente (un set con il suo template): nome, misura e numero di elementi,
 * e due schede, «Carte» e «Template». Nella scheda Template dice quali set usano quel template,
 * perché cambiarlo li cambia tutti. Un template aperto da solo mostra solo il suo nome e i set
 * che lo usano.
 */
export function ComponentHeader({
  set,
  template,
  sets,
  tab,
  unit,
  onTab,
  onOpenSet,
  menu,
  switcher,
  onStyles,
  onExportDocument
}: Props): React.JSX.Element {
  const { t } = useI18n()
  const words = kindWords(t, template)
  const users = template ? sets.filter((s) => s.template === template.name) : []
  const others = users.filter((s) => s !== set)
  const size = template
    ? `${toUnit(template.width, unit)} × ${toUnit(template.height, unit)} ${unit}`
    : ''

  const setLink = (s: LoadedSet): React.JSX.Element => (
    <button
      key={s.name}
      className="link"
      title={t('component.openSet')}
      onClick={() => onOpenSet(sets.indexOf(s))}
    >
      {s.name}
    </button>
  )
  const joined = (list: LoadedSet[]): React.JSX.Element[] =>
    list.flatMap((s, i) => (i ? [<span key={`sep${i}`}>, </span>, setLink(s)] : [setLink(s)]))

  /** «Template «x» usato da Personaggi · anche da Mostri», sotto le schede */
  const usage = template && (
    <div className={'component-usage' + (set && others.length ? ' shared' : '')}>
      <span>{t('component.templateOf', { name: template.name })}</span>
      {set ? (
        <>
          <span className="muted">{t('component.usedBy')}</span>
          <strong>{set.name}</strong>
          {others.length ? (
            <span title={t('component.sharedHint')}>
              · {t('component.alsoUsedBy')} {joined(others)}
            </span>
          ) : (
            <span className="muted">· {t('component.noOtherSet')}</span>
          )}
        </>
      ) : users.length ? (
        <>
          <span className="muted">{t('component.usedBy')}</span>
          {joined(users)}
        </>
      ) : (
        <span className="muted">· {t('component.noSet')}</span>
      )}
    </div>
  )

  if (!set)
    return (
      <header className="component-header alone">
        <div className="component-title">
          <KindIcon kind={kindOf(template)} size={22} />
          <h1>{template?.name}</h1>
          <span className="muted component-detail">
            {capital(t(`kind.${kindOf(template)}`))} · {size}
          </span>
        </div>
        {usage}
      </header>
    )

  const n = set.data ? countCards(set.data, copiesColumn(set)) : 0
  return (
    <header className="component-header">
      <div className="component-title">
        <KindIcon kind={kindOf(template)} size={22} />
        {switcher ? (
          <Menu
            className="component-switch"
            label={
              <span role="heading" aria-level={1}>
                {set.name} ▾
              </span>
            }
            title={t('component.switchHint')}
            items={switcher}
          />
        ) : (
          <h1>{set.name}</h1>
        )}
        {menu && <Menu className="more-button" label="⋯" title={t('app.more')} items={menu} />}
        {onStyles && (
          <button className="styles-open" title={t('styles.drawerHint')} onClick={onStyles}>
            {t('styles.drawer')}
          </button>
        )}
        {onExportDocument && kindOf(template) === 'page' && (
          <button title={t('documents.exportAdvancedHint')} onClick={onExportDocument}>
            {t('documents.exportAdvanced')}
          </button>
        )}
        <span className="muted component-detail">
          {[capital(words.many), size, words.count(n)].filter(Boolean).join(' · ')}
        </span>
        <span className="component-tabs" role="tablist">
          <button
            role="tab"
            aria-selected={tab === 'items'}
            className={tab === 'items' ? 'on' : ''}
            title={t('component.itemsHint', { what: words.many })}
            onClick={() => onTab('items')}
          >
            {capital(words.many)}
          </button>
          <button
            role="tab"
            aria-selected={tab === 'template'}
            className={tab === 'template' ? 'on' : ''}
            disabled={!template}
            title={template ? t('component.templateHint') : t('component.templateMissing')}
            onClick={() => onTab('template')}
          >
            {t('component.template')}
          </button>
        </span>
      </div>
      {tab === 'template' && usage}
    </header>
  )
}
