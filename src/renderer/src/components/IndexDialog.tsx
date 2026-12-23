import { useState } from 'react'
import { DEFAULT_INDEX, type IndexOptions } from '../../../shared/model/pageIndex'
import { Dialog } from '../editor/dialogs'
import { CheckField, NumberField } from '../editor/fields'
import { useI18n } from '../i18n/context'

/** Le opzioni dell'indice delle pagine: quanti livelli e quali pagine */
export default function IndexDialog({
  initial,
  onSave,
  onClose
}: {
  initial?: IndexOptions
  onSave(options: IndexOptions): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [o, setO] = useState<IndexOptions>(initial ?? DEFAULT_INDEX)
  const change = (c: Partial<IndexOptions>): void => setO((s) => ({ ...s, ...c }))
  return (
    <Dialog title={t('docIndex.title')} onClose={onClose}>
      <div className="dialog-form">
        <CheckField
          label={t('docIndex.pages')}
          hint={t('docIndex.pagesHint')}
          value={o.pages}
          onChange={(pages) => change({ pages })}
        />
        <label title={t('docIndex.headingsHint')}>
          {t('docIndex.headings')}
          <select value={o.headings} onChange={(e) => change({ headings: Number(e.target.value) })}>
            <option value={0}>{t('docIndex.headingsNone')}</option>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {t('docIndex.headingsUpTo', { marks: '#'.repeat(n), n })}
              </option>
            ))}
          </select>
        </label>
        <CheckField
          label={t('docIndex.fromNext')}
          value={!o.from}
          onChange={(v) => change({ from: v ? undefined : 1 })}
        />
        {!!o.from && (
          <NumberField
            label={t('docIndex.from')}
            value={o.from}
            min={1}
            step={1}
            onChange={(n) => change({ from: Math.max(1, Math.round(n)) })}
          />
        )}
        <CheckField
          label={t('docIndex.toEnd')}
          value={!o.to}
          onChange={(v) => change({ to: v ? undefined : Math.max(o.from ?? 1, 1) })}
        />
        {!!o.to && (
          <NumberField
            label={t('docIndex.to')}
            value={o.to}
            min={1}
            step={1}
            onChange={(n) => change({ to: Math.max(1, Math.round(n)) })}
          />
        )}
        <p className="muted small">{t('docIndex.dialogHint')}</p>
        <div className="dialog-buttons">
          <span className="spacer" />
          <button onClick={onClose}>{t('dialog.cancel')}</button>
          <button className="primary" onClick={() => onSave(o)}>
            {t('docImage.save')}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
