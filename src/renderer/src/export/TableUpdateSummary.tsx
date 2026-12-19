import type { TableUpdateResult } from '../../../shared/export'
import { useI18n } from '../i18n/context'

/** Oltre questi nomi, «e altri N» */
const MAX_NAMES = 12

/** Il riepilogo di «Aggiorna gli oggetti di Stella» sul tavolo aperto di TTS2 */
export default function TableUpdateSummary({
  table,
  small
}: {
  table: TableUpdateResult
  small?: boolean
}): React.JSX.Element {
  const { t } = useI18n()
  const cls = small ? 'small' : undefined
  const nothing = !table.updated && !table.recreated && !table.added && !table.missing.length
  const names =
    table.missing.slice(0, MAX_NAMES).join(', ') +
    (table.missing.length > MAX_NAMES ? ` (+${table.missing.length - MAX_NAMES})` : '')
  return (
    <div className="table-update-summary">
      {nothing ? (
        <p className={cls}>{t('export.cloud.table.none')}</p>
      ) : (
        <>
          <p className={cls}>{t('export.cloud.table.updated', { n: table.updated })}</p>
          {!!table.recreated && (
            <p className={cls}>{t('export.cloud.table.recreated', { n: table.recreated })}</p>
          )}
          {!!table.added && (
            <p className={cls}>{t('export.cloud.table.added', { n: table.added })}</p>
          )}
          {!!table.missing.length && (
            <p className={cls}>{t('export.cloud.table.missing', { names })}</p>
          )}
          <p className={cls}>{t('export.cloud.table.save')}</p>
        </>
      )}
    </div>
  )
}
