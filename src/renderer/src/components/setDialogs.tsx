import { useState } from 'react'
import { GAME_KINDS } from '../../../shared/model/template'
import type { Sheet } from '../../../shared/project'
import { isValidSheetName, propertyColumns, templateColumns } from '../../../shared/model/sheet'
import { isValidTemplateName, walkLayers } from '../../../shared/model/normalize'
import type { Template } from '../../../shared/model/template'
import { Dialog, type NewTemplate } from '../editor/dialogs'
import { useTemplateFields } from '../editor/templateFields'
import { sheetColumns } from '../../../shared/model/columnTemplate'
import {
  AMOUNT,
  copiesCandidates,
  guessCopiesColumn,
  isCopiesName,
  NEW_COPIES
} from '../../../shared/model/copies'
import ReadyTemplates, { ReadyModeTabs } from '../editor/ReadyTemplates'
import { useI18n } from '../i18n/context'
import { freeTemplateName } from '../../../shared/model/names'

/**
 * Menu della colonna delle copie di un set: `amount` (di base, anche se il foglio non l'ha) o una
 * colonna del foglio. `value` è il nome della colonna
 */
export function CopiesSelect({
  headers,
  value,
  onChange
}: {
  headers: string[]
  value: string
  onChange(column: string): void
}): React.JSX.Element {
  const { t } = useI18n()
  const others = copiesCandidates(headers).filter((h) => h !== AMOUNT)
  return (
    <label>
      {t('copies.label')}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value={AMOUNT}>
          {headers.includes(AMOUNT) ? AMOUNT : t('copies.amountMissing')}
        </option>
        {others.map((h) => (
          <option key={h} value={h}>
            {h}
          </option>
        ))}
        {value !== AMOUNT && !others.includes(value) && (
          <option value={value}>{t('copies.missing', { column: value })}</option>
        )}
      </select>
    </label>
  )
}

/** «Colonna delle copie…» di un set: quale colonna del foglio dice quante copie fare */
export function CopiesDialog({
  set,
  headers,
  current,
  onChange,
  onClose
}: {
  set: string
  headers: string[]
  current: string
  onChange(column: string): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [value, setValue] = useState(current)
  return (
    <Dialog title={t('copies.title', { set })} onClose={onClose} guide="set">
      <form
        className="dialog-form"
        onSubmit={(e) => {
          e.preventDefault()
          onChange(value)
        }}
      >
        <CopiesSelect headers={headers} value={value} onChange={setValue} />
        <p className="muted small">{t('copies.hint')}</p>
        <div className="dialog-buttons">
          <button type="button" onClick={onClose}>
            {t('dialog.cancel')}
          </button>
          <button type="submit" className="primary">
            {t('dialog.ok')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

/** Template scelto per un componente nuovo: uno nuovo da creare o il nome di uno esistente */
export type ComponentTemplate = { fresh: NewTemplate } | { existing: string }

/**
 * «Nuovo componente»: un set con il suo template, in una finestra sola. Il template è nuovo (tipo,
 * misure, disposizione di partenza, già sulla classica) o uno che c'è già. Si può ripartire da
 * un foglio del file dei dati: con un template nuovo, il template nasce con un livello per ogni
 * colonna del foglio
 */
export function NewComponentDialog({
  templates,
  existing,
  unusedSheets,
  usedSheets = [],
  sheets = [],
  assets = [],
  onCreate,
  onReady,
  onClose
}: {
  templates: Template[]
  /** Nomi già usati da set e fogli */
  existing: string[]
  unusedSheets: string[]
  /** Fogli già usati da un set: il nuovo set ne condivide i dati */
  usedSheets?: { sheet: string; set: string }[]
  /** Intestazioni e righe dei fogli, per il template con un livello per colonna */
  sheets?: Pick<Sheet, 'name' | 'headers' | 'rows'>[]
  /** Immagini del progetto, per riconoscere le colonne di immagini */
  assets?: string[]
  /** `copies`: la colonna delle copie scelta, se il foglio c'è già e non è `amount` */
  onCreate(name: string, template: ComponentTemplate, sheet: string | null, copies?: string): void
  /** Aggiunge un template pronto con il suo set d'esempio (shared/readyTemplates.ts) */
  onReady?(id: string): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [name, setName] = useState('')
  const [ready, setReady] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const [fresh, setFresh] = useState(true)
  const [template, setTemplate] = useState(templates[0]?.name ?? '')
  // foglio esistente non collegato, oppure '' per crearne uno nuovo
  const [sheet, setSheet] = useState('')
  // un template nuovo da un foglio che c'è già: un livello per colonna, niente disposizione
  const fields = useTemplateFields(true, fresh && !!sheet, GAME_KINDS)
  const sheetChoice = fresh && fields.kind === 'die' ? '' : sheet
  const shared = usedSheets.some((x) => x.sheet === sheetChoice)
  const sheetData = sheets.find((x) => x.name === sheetChoice)
  // la colonna delle copie del foglio scelto: proposta quando lo si sceglie, poi a mano
  const [copies, setCopies] = useState(AMOUNT)
  const columns = fresh && sheetData ? sheetColumns(sheetData, assets, copies) : null
  const error = !name
    ? null
    : !isValidSheetName(name) || (fresh && !isValidTemplateName(name))
      ? t('newSet.invalidName')
      : existing.includes(name) && (name !== sheetChoice || shared)
        ? t('newSet.exists')
        : null
  const valid = !!name && !error && (fresh ? fields.valid : !!template)
  const tpl = templates.find((x) => x.name === template)
  const templateName = freeTemplateName(
    name,
    templates.map((x) => x.name)
  )

  const sheetSelect = (
    <>
      {(unusedSheets.length > 0 || usedSheets.length > 0) && (
        <label>
          {t('newSet.sheet')}
          <select
            value={sheet}
            onChange={(e) => {
              setSheet(e.target.value)
              const data = sheets.find((x) => x.name === e.target.value)
              setCopies((data && guessCopiesColumn(data.headers)) ?? AMOUNT)
              const used = usedSheets.some((x) => x.sheet === e.target.value)
              if (e.target.value && !name && !used) setName(e.target.value)
            }}
          >
            <option value="">{t('newSet.newSheet')}</option>
            {unusedSheets.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
            {usedSheets.length > 0 && (
              <optgroup label={t('newSet.sharedGroup')}>
                {usedSheets.map((x) => (
                  <option key={x.sheet} value={x.sheet}>
                    {t('newSet.sharedOption', { sheet: x.sheet, set: x.set })}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </label>
      )}
      {sheetData && (
        <CopiesSelect headers={sheetData.headers} value={copies} onChange={setCopies} />
      )}
      {shared && <p className="muted small">{t('newSet.sharedNote')}</p>}
    </>
  )

  return (
    <Dialog
      title={t('newComponent.title')}
      onClose={onClose}
      guide="set"
      videos="newSet"
      className={ready ? 'ready-dialog' : undefined}
    >
      <form
        className="dialog-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (ready) {
            if (picked) onReady?.(picked)
            return
          }
          if (!valid) return
          onCreate(
            name,
            fresh
              ? { fresh: { ...fields.value(templateName), ...(columns ? { columns } : {}) } }
              : { existing: template },
            sheetChoice || null,
            sheetData && copies !== AMOUNT ? copies : undefined
          )
        }}
      >
        {onReady && <ReadyModeTabs ready={ready} onChange={setReady} />}
        {ready && onReady ? (
          <ReadyTemplates selected={picked} onSelect={setPicked} onPick={onReady} />
        ) : (
          <>
            <label>
              {t('newComponent.name')}
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            {error && <p className="field-error">{error}</p>}
            <div className="kind-choice" role="radiogroup" aria-label={t('newSet.template')}>
              <span className="kind-choice-label">{t('newSet.template')}</span>
              <div className="segmented component-template-choice">
                <button
                  type="button"
                  role="radio"
                  aria-checked={fresh}
                  className={fresh ? 'active' : ''}
                  onClick={() => setFresh(true)}
                >
                  {t('newComponent.freshTemplate')}
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={!fresh}
                  className={!fresh ? 'active' : ''}
                  disabled={!templates.length}
                  title={templates.length ? undefined : t('newComponent.noTemplates')}
                  onClick={() => setFresh(false)}
                >
                  {t('newComponent.existingTemplate')}
                </button>
              </div>
            </div>
            {fresh ? (
              <>
                {name && templateName !== name && (
                  <p className="muted small">
                    {t('newComponent.templateName', { name: templateName })}
                  </p>
                )}
                {fields.kind !== 'die' && sheetSelect}
                {columns && (
                  <p className="muted small">
                    {columns.length
                      ? t('newComponent.fromSheet', {
                          columns: columns
                            .map((c) => `${c.column} (${t(`newComponent.kind.${c.kind}`)})`)
                            .join(', ')
                        })
                      : t('newComponent.fromSheetEmpty')}
                  </p>
                )}
                {fields.node}
              </>
            ) : (
              <>
                <label>
                  {t('newSet.template')}
                  <select value={template} onChange={(e) => setTemplate(e.target.value)}>
                    {templates.map((x) => (
                      <option key={x.name} value={x.name}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                </label>
                {sheetSelect}
                {!sheet && tpl && (
                  <p className="muted small">
                    {t('newSet.columns', { columns: templateColumns(tpl, NEW_COPIES).join(', ') })}
                  </p>
                )}
              </>
            )}
          </>
        )}
        <div className="dialog-buttons">
          <button type="button" onClick={onClose}>
            {t('dialog.cancel')}
          </button>
          <button type="submit" className="primary" disabled={ready ? !picked : !valid}>
            {ready ? t('ready.add') : t('newSet.create')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

/** Aggiunge una colonna: quelle che il template legge e mancano, le proprietà dei livelli, o libera */
export function AddColumnDialog({
  sheet,
  template,
  onAdd,
  onClose
}: {
  sheet: Sheet
  template: Template | null
  onAdd(header: string): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [name, setName] = useState('')
  const [layer, setLayer] = useState('')
  const missing = template
    ? templateColumns(template).filter(
        // la colonna delle copie si propone solo se il foglio non ne ha una (amount o copies)
        (c) => !sheet.headers.includes(c) && !(isCopiesName(c) && sheet.headers.some(isCopiesName))
      )
    : []
  const layers = template
    ? walkLayers([...template.front, ...template.back]).map((l) => l.name)
    : []
  const propCols = layer
    ? propertyColumns(template!, layer).filter((c) => !sheet.headers.includes(c))
    : []
  const clean = name.trim()
  const error =
    clean && sheet.headers.includes(clean)
      ? t('addColumn.exists')
      : clean && /[{}]/.test(clean)
        ? t('addColumn.invalid')
        : null

  return (
    <Dialog title={t('addColumn.title')} onClose={onClose} videos="importSheet">
      <div className="dialog-form">
        {missing.length > 0 && (
          <>
            <p className="muted small">{t('addColumn.missing')}</p>
            <div className="chips">
              {missing.map((c) => (
                <button
                  key={c}
                  onClick={() => onAdd(c)}
                  title={t('tip.addThisColumn', { column: c })}
                >
                  {c}
                </button>
              ))}
            </div>
          </>
        )}
        {layers.length > 0 && (
          <>
            <label>
              {t('addColumn.property')}
              <select value={layer} onChange={(e) => setLayer(e.target.value)}>
                <option value="">{t('addColumn.chooseLayer')}</option>
                {layers.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            {propCols.length > 0 && (
              <div className="chips">
                {propCols.map((c) => (
                  <button
                    key={c}
                    onClick={() => onAdd(c)}
                    title={t('tip.addThisColumn', { column: c })}
                  >
                    {c.slice(c.indexOf('.') + 1)}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        <form
          className="dialog-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (clean && !error) onAdd(clean)
          }}
        >
          <label>
            {t('addColumn.custom')}
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          {error && <p className="field-error">{error}</p>}
          <div className="dialog-buttons">
            <button type="button" onClick={onClose}>
              {t('dialog.cancel')}
            </button>
            <button type="submit" className="primary" disabled={!clean || !!error}>
              {t('addColumn.add')}
            </button>
          </div>
        </form>
      </div>
    </Dialog>
  )
}

/** Chiede il nome della copia di un set o di un template */
export function DuplicateDialog({
  title,
  initial,
  validate,
  onDuplicate,
  onClose,
  okLabel
}: {
  title: string
  /** Testo del pulsante di conferma; di base "Duplica" */
  okLabel?: string
  initial: string
  /** Messaggio di errore, oppure null se il nome va bene */
  validate(name: string): string | null
  onDuplicate(name: string): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [name, setName] = useState(initial)
  const error = validate(name)
  return (
    <Dialog title={title} onClose={onClose}>
      <form
        className="dialog-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (!error) onDuplicate(name)
        }}
      >
        <label>
          {t('prop.name')}
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        {error && <p className="field-error">{error}</p>}
        <div className="dialog-buttons">
          <button type="button" onClick={onClose}>
            {t('dialog.cancel')}
          </button>
          <button type="submit" className="primary" disabled={!!error}>
            {okLabel ?? t('duplicate.ok')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

/**
 * «Cambia foglio dati…» di un set: lo collega a un foglio non collegato o a quello di un altro set.
 * Il foglio di prima resta nel file dati, tra quelli non collegati, se nessun altro set lo usa
 */
export function ChangeSheetDialog({
  set,
  current,
  template,
  unused,
  used,
  sheets,
  onChange,
  onClose
}: {
  set: string
  /** Foglio collegato ora, null se manca nel file dati */
  current: string | null
  template: Template | null
  unused: string[]
  used: { sheet: string; set: string }[]
  /** Intestazioni dei fogli che si possono scegliere, per avvisare delle colonne che mancano */
  sheets: Pick<Sheet, 'name' | 'headers'>[]
  onChange(sheet: string): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [sheet, setSheet] = useState(unused[0] ?? used[0]?.sheet ?? '')
  const columns = template ? templateColumns(template).filter((c) => !isCopiesName(c)) : []
  const headers = sheets.find((x) => x.name === sheet)
  const missing = sheet && headers ? columns.filter((c) => !headers.headers.includes(c)) : []
  const shared = used.some((x) => x.sheet === sheet)
  const none = unused.length === 0 && used.length === 0

  return (
    <Dialog title={t('changeSheet.title', { set })} onClose={onClose} guide="set">
      <form
        className="dialog-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (sheet) onChange(sheet)
        }}
      >
        <p className="muted small">
          {current ? t('changeSheet.current', { sheet: current }) : t('changeSheet.currentMissing')}
        </p>
        {none ? (
          <p>{t('changeSheet.none')}</p>
        ) : (
          <label>
            {t('changeSheet.sheet')}
            <select value={sheet} onChange={(e) => setSheet(e.target.value)} autoFocus>
              {unused.length > 0 && (
                <optgroup label={t('changeSheet.unusedGroup')}>
                  {unused.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </optgroup>
              )}
              {used.length > 0 && (
                <optgroup label={t('newSet.sharedGroup')}>
                  {used.map((x) => (
                    <option key={x.sheet} value={x.sheet}>
                      {t('newSet.sharedOption', { sheet: x.sheet, set: x.set })}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </label>
        )}
        {shared && <p className="muted small">{t('newSet.sharedNote')}</p>}
        {missing.length > 0 && (
          <p className="field-warning">
            {t('changeSheet.missing', { columns: missing.join(', ') })}
          </p>
        )}
        {current && <p className="muted small">{t('changeSheet.keep', { sheet: current })}</p>}
        <div className="dialog-buttons">
          <button type="button" onClick={onClose}>
            {t('dialog.cancel')}
          </button>
          <button type="submit" className="primary" disabled={!sheet}>
            {t('changeSheet.ok')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
