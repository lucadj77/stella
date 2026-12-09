import { useMemo, useState } from 'react'
import {
  formulaRecipes,
  RECIPE_GROUPS,
  recipeFormula,
  type Recipe,
  type RecipeGroup
} from '../../../shared/tableCardRecipe'
import { cardScoreLine, type TableCardScore } from '../../../shared/tableCardScore'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'

// L'assistente dei punti per componente: quattro domande in parole semplici (quale componente,
// quando conta, come conta, riepilogo) che scrivono la riga `card score`.

export interface AssistantSet {
  name: string
  /** Colonne del foglio e campi calcolati del template */
  columns: string[]
  /** Il template del set e le sue varianti */
  templates: string[]
}

/** I punti che la riga darebbe adesso ai componenti sul tavolo */
export interface PreviewPoint {
  name: string
  who: string
  value: number
  error?: string
}

const WHERE = ['area', 'hand', 'table', 'common'] as const

export function CardScoreAssistant({
  initial,
  sets,
  rows,
  places,
  preview,
  onSave,
  onClose
}: {
  initial: TableCardScore | null
  sets: AssistantSet[]
  /** Le righe dei punteggi che esistono già */
  rows: string[]
  /** I posti nominati del tavolo (griglie, zone) */
  places: string[]
  preview?(cs: TableCardScore): PreviewPoint[]
  onSave(cs: TableCardScore): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [set, setSet] = useState(initial?.set ?? sets[0]?.name ?? '')
  const [template, setTemplate] = useState(initial?.template ?? '')
  const [label, setLabel] = useState(initial?.label ?? '')
  const [where, setWhere] = useState((initial?.in ?? ['area']).join(','))
  const [face, setFace] = useState(initial?.filters.face ?? '')
  const start = useMemo(
    () => (initial ? formulaRecipes(initial.formula) : { parts: [], minZero: false }),
    [initial]
  )
  const [parts, setParts] = useState<Recipe[]>(start.parts)
  const [minZero, setMinZero] = useState(start.minZero)
  const [self, setSelf] = useState(!!initial?.self)
  const [line, setLine] = useState(initial?.line ?? '')
  const columns = sets.find((x) => x.name === set)?.columns ?? []
  const allColumns = [...new Set(sets.flatMap((x) => x.columns))]
  const templates = sets.find((x) => x.name === set)?.templates ?? []

  const otherFilters = Object.fromEntries(
    Object.entries(initial?.filters ?? {}).filter(([k]) => k !== 'face')
  )
  const draft: TableCardScore = {
    label: label.trim() || set || t('table.score.rowN', { n: 1 }),
    ...(set ? { set } : {}),
    ...(template ? { template } : {}),
    ...(where && where !== 'area' ? { in: where.split(',') } : {}),
    ...(line === 'row' || line === 'col' ? { line } : {}),
    ...(self ? { self: true } : {}),
    filters: { ...otherFilters, ...(face ? { face } : {}) },
    formula: recipeFormula({ parts, minZero })
  }
  const points = preview && parts.length ? preview(draft) : []

  const setPart = (i: number, r: Recipe): void =>
    setParts((p) => p.map((x, k) => (k === i ? r : x)))
  const ptsText = (v: string): string =>
    /^\{card\.([^{}]+)\}$/.test(v)
      ? t('table.cardWizard.pointsField', { field: v.slice(6, -1) })
      : v.trim() || '1'

  /** La ricetta in parole */
  const words = (r: Recipe): string => {
    switch (r.kind) {
      case 'value':
        return t('table.cardWizard.say.value', { field: r.field || '…' })
      case 'each':
        return t('table.cardWizard.say.each', {
          n: ptsText(r.points),
          what: r.set || t('table.cardWizard.component'),
          where: t(`table.cardWizard.where.${r.group}`).toLowerCase(),
          cond:
            r.field && r.value
              ? t('table.cardWizard.say.cond', {
                  field: r.field,
                  value: /^\{card\./.test(r.value)
                    ? t('table.cardWizard.say.itsField', { field: r.value.slice(6, -1) })
                    : r.value
                })
              : ''
        })
      case 'same':
        return t('table.cardWizard.say.same', {
          where: t(`table.cardWizard.where.${r.group}`).toLowerCase(),
          field: r.field || '…',
          same: ptsText(r.same),
          different: ptsText(r.different),
          need: r.need > 0 ? t('table.cardWizard.say.need', { n: r.need }) : ''
        })
      case 'free':
        return t('table.cardWizard.say.free')
    }
  }

  /** Un numero di punti: un numero scritto, o un campo del componente */
  const pointsField = (value: string, onChange: (v: string) => void): React.JSX.Element => {
    const field = /^\{card\.([^{}]+)\}$/.exec(value)?.[1] ?? ''
    return (
      <span className="table-wizard-points">
        <input
          type="number"
          value={field ? '' : value}
          placeholder={field ? '—' : '1'}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.stopPropagation()}
        />
        <select
          value={field}
          onChange={(e) => onChange(e.target.value ? `{card.${e.target.value}}` : '1')}
          title={t('table.cardWizard.pointsFromCard')}
        >
          <option value="">{t('table.cardWizard.pointsNumber')}</option>
          {columns.map((c) => (
            <option key={c} value={c}>
              {t('table.cardWizard.pointsField', { field: c })}
            </option>
          ))}
        </select>
      </span>
    )
  }

  const groupPick = (value: RecipeGroup, onChange: (g: RecipeGroup) => void): React.JSX.Element => (
    <select value={value} onChange={(e) => onChange(e.target.value as RecipeGroup)}>
      {RECIPE_GROUPS.map((g) => (
        <option key={g} value={g}>
          {t(`table.cardWizard.where.${g}`)}
        </option>
      ))}
    </select>
  )

  const partEditor = (r: Recipe, i: number): React.ReactNode => (
    <div key={i} className="table-wizard-part">
      <div className="table-wizard-part-head">
        <strong>{t(`table.cardWizard.kind.${r.kind}`)}</strong>
        <button
          className="danger"
          onClick={() => setParts((p) => p.filter((_, k) => k !== i))}
          title={t('table.flow.remove')}
        >
          ✕
        </button>
      </div>
      {r.kind === 'value' && (
        <label>
          {t('table.cardWizard.whichField')}
          <select value={r.field} onChange={(e) => setPart(i, { ...r, field: e.target.value })}>
            <option value="">…</option>
            {columns.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      )}
      {r.kind === 'each' && (
        <>
          <label>
            {t('table.cardWizard.pointsEach')}
            {pointsField(r.points, (v) => setPart(i, { ...r, points: v }))}
          </label>
          <label>
            {t('table.cardWizard.lookWhere')}
            {groupPick(r.group, (g) => setPart(i, { ...r, group: g }))}
          </label>
          <label>
            {t('table.cardWizard.onlySet')}
            <select
              value={r.set ?? ''}
              onChange={(e) => setPart(i, { ...r, set: e.target.value || undefined })}
            >
              <option value="">{t('table.cardWizard.anyComponent')}</option>
              {sets.map((x) => (
                <option key={x.name} value={x.name}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('table.cardWizard.having')}
            <span className="table-wizard-cond">
              <select
                value={r.field ?? ''}
                onChange={(e) => setPart(i, { ...r, field: e.target.value || undefined })}
              >
                <option value="">{t('table.cardWizard.anyValue')}</option>
                {(r.set ? (sets.find((x) => x.name === r.set)?.columns ?? []) : allColumns).map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
              {r.field && (
                <>
                  <span>=</span>
                  {!/^\{card\./.test(r.value ?? '') && (
                    <input
                      value={/^\{card\./.test(r.value ?? '') ? '' : (r.value ?? '')}
                      placeholder={t('table.cardWizard.valuePlaceholder')}
                      onChange={(e) => setPart(i, { ...r, value: e.target.value })}
                      onKeyDown={(e) => e.stopPropagation()}
                    />
                  )}
                  <select
                    value={/^\{card\.([^{}]+)\}$/.exec(r.value ?? '')?.[1] ?? ''}
                    onChange={(e) =>
                      setPart(i, {
                        ...r,
                        value: e.target.value ? `{card.${e.target.value}}` : ''
                      })
                    }
                    title={t('table.cardWizard.sameAsField')}
                  >
                    <option value="">{t('table.cardWizard.typedValue')}</option>
                    {columns.map((c) => (
                      <option key={c} value={c}>
                        {t('table.cardWizard.itsField', { field: c })}
                      </option>
                    ))}
                  </select>
                </>
              )}
            </span>
          </label>
        </>
      )}
      {r.kind === 'same' && (
        <>
          <label>
            {t('table.cardWizard.lookWhere')}
            {groupPick(r.group, (g) => setPart(i, { ...r, group: g }))}
          </label>
          <label>
            {t('table.cardWizard.whichField')}
            <select value={r.field} onChange={(e) => setPart(i, { ...r, field: e.target.value })}>
              <option value="">…</option>
              {allColumns.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('table.cardWizard.need')}
            <input
              type="number"
              min={0}
              value={r.need}
              onChange={(e) => setPart(i, { ...r, need: Math.max(0, Number(e.target.value) || 0) })}
              onKeyDown={(e) => e.stopPropagation()}
            />
          </label>
          <label>
            {t('table.cardWizard.ifSame')}
            {pointsField(r.same, (v) => setPart(i, { ...r, same: v }))}
          </label>
          <label>
            {t('table.cardWizard.ifDifferent')}
            {pointsField(r.different, (v) => setPart(i, { ...r, different: v }))}
          </label>
        </>
      )}
      {r.kind === 'free' && (
        <textarea
          className="table-code-line"
          value={r.formula}
          rows={3}
          spellCheck={false}
          onChange={(e) => setPart(i, { ...r, formula: e.target.value })}
          onKeyDown={(e) => e.stopPropagation()}
        />
      )}
    </div>
  )

  const add = (kind: Recipe['kind']): void =>
    setParts((p) => [
      ...p,
      kind === 'value'
        ? { kind, field: columns[0] ?? '' }
        : kind === 'each'
          ? { kind, group: 'line', points: '1' }
          : kind === 'same'
            ? { kind, group: 'line', field: '', need: 3, same: '0', different: '0' }
            : { kind, formula: '' }
    ])

  return (
    <Dialog
      title={t('table.cardWizard.title')}
      onClose={onClose}
      className="table-wizard confirm-backdrop"
    >
      <ol className="table-wizard-steps">
        <li>
          <h3>{t('table.cardWizard.step1')}</h3>
          <label>
            {t('table.cardWizard.set')}
            <select
              value={set}
              onChange={(e) => {
                setSet(e.target.value)
                setTemplate('')
              }}
            >
              {sets.map((x) => (
                <option key={x.name} value={x.name}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          {templates.length > 1 && (
            <label>
              {t('table.cardWizard.template')}
              <select value={template} onChange={(e) => setTemplate(e.target.value)}>
                <option value="">{t('table.cardWizard.allTemplates')}</option>
                {templates.map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            {t('table.cardWizard.row')}
            <input
              list="table-wizard-rows"
              value={label}
              placeholder={set}
              onChange={(e) => setLabel(e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
            />
            <datalist id="table-wizard-rows">
              {rows.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
          </label>
        </li>
        <li>
          <h3>{t('table.cardWizard.step2')}</h3>
          <label>
            {t('table.cardWizard.whereLies')}
            <select value={where} onChange={(e) => setWhere(e.target.value)}>
              {!WHERE.includes(where as (typeof WHERE)[number]) && !places.includes(where) && (
                <option value={where}>{where}</option>
              )}
              {WHERE.map((w) => (
                <option key={w} value={w}>
                  {t(`table.cardWizard.in.${w}`)}
                </option>
              ))}
              {places.map((p) => (
                <option key={p} value={p}>
                  {t('table.cardWizard.inPlace', { place: p })}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('table.cardWizard.face')}
            <select value={face} onChange={(e) => setFace(e.target.value)}>
              <option value="">{t('table.cardWizard.faceAny')}</option>
              <option value="up">{t('table.cardWizard.faceUp')}</option>
              <option value="down">{t('table.cardWizard.faceDown')}</option>
            </select>
          </label>
        </li>
        <li>
          <h3>{t('table.cardWizard.step3')}</h3>
          {parts.map(partEditor)}
          <div className="table-wizard-add">
            <span>{parts.length ? t('table.cardWizard.addMore') : t('table.cardWizard.pick')}</span>
            {(['value', 'each', 'same', 'free'] as const).map((k) => (
              <button key={k} onClick={() => add(k)}>
                + {t(`table.cardWizard.kind.${k}`)}
              </button>
            ))}
          </div>
          {parts.length > 1 && (
            <label className="table-edit-check">
              <input
                type="checkbox"
                checked={minZero}
                onChange={(e) => setMinZero(e.target.checked)}
              />
              {t('table.cardWizard.minZero')}
            </label>
          )}
          <details>
            <summary>{t('table.cardWizard.more')}</summary>
            <label className="table-edit-check">
              <input type="checkbox" checked={self} onChange={(e) => setSelf(e.target.checked)} />
              {t('table.cardScore.selfHint')}
            </label>
            <label>
              {t('table.cardScore.lineHint')}
              <select value={line} onChange={(e) => setLine(e.target.value)}>
                <option value="">{t('table.cardScore.lineAuto')}</option>
                <option value="row">{t('table.cardScore.lineRow')}</option>
                <option value="col">{t('table.cardScore.lineCol')}</option>
              </select>
            </label>
          </details>
        </li>
        <li>
          <h3>{t('table.cardWizard.step4')}</h3>
          <p>
            {t('table.cardWizard.say.head', {
              what: template ? `${set} (${template})` : set,
              row: draft.label
            })}
          </p>
          <ul>
            {parts.map((r, i) => (
              <li key={i}>{words(r)}</li>
            ))}
            {parts.length > 1 && minZero && <li>{t('table.cardWizard.say.minZero')}</li>}
          </ul>
          <code className="table-wizard-line">{cardScoreLine(draft)}</code>
          {preview && (
            <div className="table-wizard-preview">
              <strong>{t('table.cardWizard.now')}</strong>
              {points.length ? (
                <ul>
                  {points.map((p, i) => (
                    <li key={i}>
                      {p.name} ({p.who}): {p.error ? `⚠ ${p.error}` : p.value}
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="muted"> {t('table.cardWizard.nowNone')}</span>
              )}
            </div>
          )}
        </li>
      </ol>
      <div className="dialog-buttons">
        <button onClick={onClose}>{t('table.cardWizard.cancel')}</button>
        <button className="primary" disabled={!parts.length || !set} onClick={() => onSave(draft)}>
          {t('table.cardWizard.save')}
        </button>
      </div>
    </Dialog>
  )
}
