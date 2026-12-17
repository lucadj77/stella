import { READY_TEMPLATES, readyLanguage } from '../../../shared/readyTemplates'
import { KindIcon } from '../export/exportIcons'
import { useI18n } from '../i18n/context'

// I template pronti nella finestra «Nuovo template»: anteprima (fronte e retro), nome e due
// righe su cosa mostrano. Vedi shared/readyTemplates.ts.

const PREVIEWS = import.meta.glob('../../../../resources/ready-templates/previews/*.webp', {
  query: '?url',
  import: 'default',
  eager: true
}) as Record<string, string>

const preview = (id: string, lang: 'en' | 'it'): string | undefined =>
  PREVIEWS[`../../../../resources/ready-templates/previews/${id}-${lang}.webp`]

export default function ReadyTemplates({
  selected,
  onSelect,
  onPick
}: {
  selected: string | null
  onSelect(id: string): void
  /** Doppio clic: si aggiunge subito */
  onPick(id: string): void
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const l = readyLanguage(lang)
  const chosen = READY_TEMPLATES.find((x) => x.id === selected)
  return (
    <div className="ready-templates">
      <div className="ready-grid" role="radiogroup" aria-label={t('ready.title')}>
        {READY_TEMPLATES.map((x) => (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={selected === x.id}
            className={'ready-tile' + (selected === x.id ? ' active' : '')}
            title={x.text[l]}
            onClick={() => onSelect(x.id)}
            onDoubleClick={() => onPick(x.id)}
          >
            <span className="ready-preview">
              <img src={preview(x.id, l)} alt="" loading="lazy" draggable={false} />
            </span>
            <span className="ready-name">
              <KindIcon kind={x.kind} size={14} />
              {x.name[l].charAt(0).toUpperCase() + x.name[l].slice(1)}
            </span>
          </button>
        ))}
      </div>
      <p className="ready-text">{chosen ? chosen.text[l] : t('ready.hint')}</p>
    </div>
  )
}

/** «Da zero» o «Template pronti», in cima a Nuovo template e Nuovo componente */
export function ReadyModeTabs({
  ready,
  onChange
}: {
  ready: boolean
  onChange(ready: boolean): void
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <div className="segmented new-template-mode" role="tablist">
      <button
        type="button"
        role="tab"
        aria-selected={!ready}
        className={!ready ? 'active' : ''}
        onClick={() => onChange(false)}
      >
        {t('ready.own')}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={ready}
        className={ready ? 'active' : ''}
        onClick={() => onChange(true)}
      >
        {t('ready.title')}
      </button>
    </div>
  )
}
