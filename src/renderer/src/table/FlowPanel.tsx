import { useState } from 'react'
import { PIECE_TRIGGERS, PLACE_TRIGGERS, TRIGGERS, type AutoCond } from '../../../shared/tableAuto'
import {
  automationFrom,
  blankForm,
  COND_REF,
  formLine,
  LINE_KINDS,
  lineForm,
  type LineForm,
  type LineKind
} from '../../../shared/tableAutoForm'
import { newFlow, type TableSchema } from '../../../shared/tableSchema'
import type { FlowPhase, TableFlow } from '../../../shared/tableTurns'
import type { TableScore } from '../../../shared/tableScore'
import {
  cardScoreLine,
  parseCardScoreLine,
  type TableCardScore
} from '../../../shared/tableCardScore'
import { useI18n } from '../i18n/context'
import { draft } from './schemaEdit'
import { CardScoreAssistant, type PreviewPoint } from './CardScoreAssistant'

// L'editor guidato dei turni e delle automazioni, nel pannello dell'editor dello schema: menu e
// campi al posto delle righe da scrivere. Ogni modifica dà uno schema nuovo, che si salva come testo.

/** Un campo di testo che cambia lo schema quando si esce o si preme Invio */
export function Text({
  value,
  onCommit,
  placeholder,
  width,
  title,
  type = 'text'
}: {
  value: string
  onCommit(v: string): void
  placeholder?: string
  title?: string
  width?: number
  type?: 'text' | 'number'
}): React.JSX.Element {
  return (
    <input
      key={value}
      type={type}
      defaultValue={value}
      placeholder={placeholder}
      title={title}
      style={width ? { width, flex: 'none' } : undefined}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
        e.stopPropagation()
      }}
      onBlur={(e) => {
        if (e.currentTarget.value !== value) onCommit(e.currentTarget.value)
      }}
    />
  )
}

/** Un testo su più righe che cambia lo schema quando si esce o si preme Invio (Maiusc+Invio va a capo) */
export function Area({
  value,
  onCommit
}: {
  value: string
  onCommit(v: string): void
}): React.JSX.Element {
  return (
    <textarea
      key={value}
      className="table-code-line"
      defaultValue={value}
      rows={Math.min(6, Math.max(2, Math.ceil(value.length / 40)))}
      spellCheck={false}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault()
          e.currentTarget.blur()
        }
        e.stopPropagation()
      }}
      onBlur={(e) => {
        if (e.currentTarget.value !== value) onCommit(e.currentTarget.value)
      }}
    />
  )
}

/** Un menu con i valori possibili; quello attuale c'è sempre, anche se non è tra le scelte */
export function Pick({
  value,
  options,
  onChange,
  empty
}: {
  value: string
  options: { value: string; label: string }[]
  onChange(v: string): void
  /** L'etichetta della scelta vuota; senza, non c'è */
  empty?: string
}): React.JSX.Element {
  const known = options.some((o) => o.value === value) || (empty !== undefined && !value)
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {empty !== undefined && <option value="">{empty}</option>}
      {!known && <option value={value}>{value}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}

const CMPS: AutoCond['cmp'][] = ['>', '>=', '=', '!=', '<=', '<']
const SUBJECTS: AutoCond['subject'][] = [
  'round',
  'hand',
  'players',
  'count',
  'placed',
  'empty',
  'counter',
  'score',
  'calc',
  'variant'
]

export default function FlowPanel({
  schema,
  onChange,
  sets = [],
  part,
  preview
}: {
  schema: TableSchema
  onChange(s: TableSchema): void
  /** I set del progetto con le colonne dei loro fogli, per il costruttore delle formule */
  sets?: { name: string; columns: string[]; templates?: string[] }[]
  /** I punti che una riga `card score` darebbe adesso, per l'assistente */
  preview?(cs: TableCardScore): PreviewPoint[]
  /** Quale parte mostrare; senza, tutte */
  part?: 'turns' | 'autos' | 'scores' | 'summary'
}): React.JSX.Element {
  const { t } = useI18n()
  /** L'assistente dei punti per componente aperto: la riga che cambia, o null per una nuova */
  const [wizard, setWizard] = useState<{ index: number | null } | null>(null)
  /** I campi delle carte (colonne e livelli calcolati), per `counter @x -{card.costo}` */
  const cardFieldNames = [...new Set(sets.flatMap((x) => x.columns))]
  const edit = (f: (d: TableSchema) => void): void => {
    const d = draft(schema)
    f(d)
    onChange(d)
  }
  const flow = schema.flow
  const editFlow = (f: (x: TableFlow) => void): void =>
    edit((d) => {
      if (d.flow) f(d.flow)
    })

  // ——— i nomi che si scelgono nei menu ———
  /** I posti con un nome: griglie, zone e mazzi, pezzi con name= */
  const places = [
    ...new Set(
      schema.areas.flatMap((a) => [
        ...a.grids.map((g) => g.name),
        ...a.setup.items.map((it) => it.name ?? ''),
        ...a.tokens.map((x) => x.name ?? ''),
        ...a.supplies.map((x) => x.name ?? '')
      ])
    )
  ]
    .filter(Boolean)
    .map((n) => ({ value: `@${n}`, label: n }))
  /** I pezzi con un nome (name=), per il segnalino del primo giocatore */
  const pieceNames = [
    ...new Set(
      schema.areas.flatMap((a) => [
        ...a.setup.items.map((it) => it.name ?? ''),
        ...a.tokens.map((x) => x.name ?? '')
      ])
    )
  ].filter(Boolean)
  const hands = [...new Set(schema.areas.flatMap((a) => a.hands.map((h) => h.name)))].map((n) => ({
    value: n,
    label: n
  }))
  const phaseNames = (flow?.phases ?? []).map((p) => p.name).filter(Boolean)
  const stepNames = (flow?.phases ?? []).flatMap((p) => p.steps)
  const faces = [
    { value: 'up', label: t('table.flow.faceUp') },
    { value: 'down', label: t('table.flow.faceDown') }
  ]

  // ——— turni ———
  const turnsPart = (
    <section className="table-edit-section">
      <h4>{t('table.flow.turns')}</h4>
      <label className="table-edit-check">
        <input
          type="checkbox"
          checked={!!flow}
          onChange={(e) =>
            edit((d) => {
              if (e.target.checked) d.flow = newFlow()
              else delete d.flow
            })
          }
        />
        {t('table.flow.hasTurns')}
      </label>
      {flow && (
        <>
          <label>
            {t('table.flow.order')}
            <Pick
              value={flow.order}
              options={[
                { value: 'clockwise', label: t('table.flow.clockwise') },
                { value: 'counterclockwise', label: t('table.flow.counterclockwise') },
                { value: 'choose', label: t('table.flow.orderChoose') },
                { value: 'free', label: t('table.flow.orderFree') }
              ]}
              onChange={(v) => editFlow((f) => (f.order = v as TableFlow['order']))}
            />
          </label>
          <label>
            {t('table.flow.first')}
            <Pick
              value={String(flow.first)}
              options={[
                { value: 'random', label: t('table.flow.firstRandom') },
                { value: 'choose', label: t('table.flow.firstChoose') },
                ...Array.from({ length: schema.players.max }, (_, n) => ({
                  value: String(n + 1),
                  label: t('table.seat', { n: n + 1 })
                }))
              ]}
              onChange={(v) =>
                editFlow((f) => (f.first = v === 'random' || v === 'choose' ? v : Number(v)))
              }
            />
          </label>
          <label className="table-edit-check">
            <input
              type="checkbox"
              checked={flow.pass}
              onChange={(e) => editFlow((f) => (f.pass = e.target.checked))}
            />
            {t('table.flow.pass')}
          </label>
          <label className="table-edit-check">
            <input
              type="checkbox"
              checked={!!flow.rotateFirst}
              onChange={(e) =>
                editFlow((f) => {
                  if (e.target.checked) f.rotateFirst = true
                  else delete f.rotateFirst
                })
              }
            />
            {t('table.flow.rotateFirst')}
          </label>
          <label title={t('table.flow.markerTip')}>
            {t('table.flow.marker')}
            <Pick
              value={flow.firstMarker ?? ''}
              options={[
                { value: '', label: t('table.flow.markerNone') },
                ...pieceNames
                  .concat(
                    flow.firstMarker && !pieceNames.includes(flow.firstMarker)
                      ? [flow.firstMarker]
                      : []
                  )
                  .map((n) => ({ value: n, label: n }))
              ]}
              onChange={(v) =>
                editFlow((f) => {
                  if (v) f.firstMarker = v
                  else delete f.firstMarker
                })
              }
            />
          </label>
          <label>
            {t('table.flow.round')}
            <Text
              value={flow.roundLabel}
              placeholder={t('table.turn.round')}
              onCommit={(v) => editFlow((f) => (f.roundLabel = v.trim()))}
            />
          </label>
          <label>
            {t('table.flow.max')}
            <Text
              type="number"
              width={64}
              value={flow.maxRounds === null ? '' : String(flow.maxRounds)}
              onCommit={(v) =>
                editFlow((f) => {
                  const n = Math.floor(Number(v))
                  f.maxRounds = v.trim() && n > 0 ? n : null
                })
              }
            />
          </label>
          {flow.phases.map((p, pi) => (
            <div key={pi} className="table-flow-phase">
              <span className="muted">{t('table.flow.phaseHead', { n: pi + 1 })}</span>
              <div className="table-edit-row">
                <Text
                  value={p.name}
                  placeholder={t('table.flow.wholeTurn')}
                  onCommit={(v) => editFlow((f) => (f.phases[pi].name = v.trim()))}
                />
                <Pick
                  value={p.mode}
                  options={[
                    { value: 'turn', label: t('table.flow.modeTurn') },
                    { value: 'simultaneous', label: t('table.flow.modeSimultaneous') },
                    { value: 'auto', label: t('table.flow.modeAuto') }
                  ]}
                  onChange={(v) =>
                    editFlow((f) => {
                      f.phases[pi].mode = v as TableFlow['phases'][number]['mode']
                      if (v !== 'turn') {
                        f.phases[pi].steps = []
                        delete f.phases[pi].order
                      }
                      if (v === 'auto') delete f.phases[pi].laps
                      if (!f.phases[pi].name)
                        f.phases[pi].name = t('table.flow.phaseN', { n: pi + 1 })
                    })
                  }
                />
                <button
                  disabled={pi === 0}
                  title={t('table.flow.up')}
                  onClick={() =>
                    editFlow((f) => f.phases.splice(pi - 1, 0, ...f.phases.splice(pi, 1)))
                  }
                >
                  ↑
                </button>
                <button
                  title={t('table.flow.remove')}
                  onClick={() => editFlow((f) => f.phases.splice(pi, 1))}
                >
                  ✕
                </button>
              </div>
              {p.mode !== 'auto' && (
                <div className="table-flow-laps">
                  <label title={t('table.flow.lapsHint')}>
                    {t('table.flow.laps')}
                    <Text
                      type="number"
                      width={56}
                      value={String(p.laps ?? 1)}
                      onCommit={(v) =>
                        editFlow((f) => {
                          const n = Math.min(20, Math.floor(Number(v)))
                          if (n > 1) f.phases[pi].laps = n
                          else delete f.phases[pi].laps
                        })
                      }
                    />
                  </label>
                  {p.mode === 'turn' && (
                    <label>
                      {t('table.flow.order')}
                      <Pick
                        value={p.order ?? ''}
                        options={[
                          { value: '', label: t('table.flow.phaseOrderTurns') },
                          { value: 'reverse', label: t('table.flow.phaseOrderReverse') },
                          { value: 'clockwise', label: t('table.flow.clockwise') },
                          { value: 'counterclockwise', label: t('table.flow.counterclockwise') }
                        ]}
                        onChange={(v) =>
                          editFlow((f) => {
                            if (v) f.phases[pi].order = v as FlowPhase['order']
                            else delete f.phases[pi].order
                          })
                        }
                      />
                    </label>
                  )}
                </div>
              )}
              {p.mode === 'turn' && <span className="muted">{t('table.flow.stepsHead')}</span>}
              {p.mode === 'turn' && (
                <ol className="table-flow-steps">
                  {p.steps.map((st, si) => (
                    <li key={si} className="table-edit-row">
                      <Text
                        value={st}
                        onCommit={(v) =>
                          editFlow((f) => {
                            if (v.trim()) f.phases[pi].steps[si] = v.trim()
                          })
                        }
                      />
                      <button
                        disabled={si === 0}
                        title={t('table.flow.up')}
                        onClick={() =>
                          editFlow((f) =>
                            f.phases[pi].steps.splice(
                              si - 1,
                              0,
                              ...f.phases[pi].steps.splice(si, 1)
                            )
                          )
                        }
                      >
                        ↑
                      </button>
                      <button
                        title={t('table.flow.remove')}
                        onClick={() => editFlow((f) => f.phases[pi].steps.splice(si, 1))}
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                  <li>
                    <button
                      onClick={() =>
                        editFlow((f) =>
                          f.phases[pi].steps.push(t('table.flow.stepN', { n: p.steps.length + 1 }))
                        )
                      }
                    >
                      + {t('table.flow.step')}
                    </button>
                  </li>
                </ol>
              )}
            </div>
          ))}
          <div className="table-edit-row">
            {flow.phases.length === 0 && (
              <button
                onClick={() =>
                  editFlow((f) =>
                    f.phases.push({
                      name: '',
                      mode: 'turn',
                      steps: [t('table.flow.stepN', { n: 1 })]
                    })
                  )
                }
              >
                + {t('table.flow.steps')}
              </button>
            )}
            <button
              onClick={() =>
                editFlow((f) => {
                  // la fase implicita prende un nome quando ne arriva un'altra
                  if (f.phases.length === 1 && !f.phases[0].name)
                    f.phases[0].name = t('table.flow.phaseN', { n: 1 })
                  f.phases.push({
                    name: t('table.flow.phaseN', { n: f.phases.length + 1 }),
                    mode: 'turn',
                    steps: []
                  })
                })
              }
            >
              + {t('table.flow.phase')}
            </button>
          </div>
        </>
      )}
    </section>
  )

  // ——— automazioni ———
  const autos = schema.automations ?? []
  /** Cambia le righe dell'automazione i: si rilegge da capo */
  const editLines = (i: number, f: (lines: string[]) => void): void =>
    edit((d) => {
      const a = d.automations![i]
      const lines = [...a.lines]
      f(lines)
      d.automations![i] = automationFrom(a.name, lines)
    })
  const setLine = (i: number, k: number, form: LineForm): void =>
    editLines(i, (l) => (l[k] = formLine(form)))

  const lineEditor = (i: number, k: number, line: string): React.ReactNode => {
    const f = lineForm(line)
    const change = (patch: Partial<LineForm>): void => setLine(i, k, { ...f!, ...patch })
    const place = (
      key: 'ref' | 'from' | 'to' | 'reshuffle',
      empty?: string,
      wide = false
    ): React.ReactNode => (
      <Pick
        value={f?.[key] ?? ''}
        options={
          wide
            ? [
                { value: '@table', label: t('table.flow.place.table') },
                { value: '@common', label: t('table.flow.place.common') },
                { value: '@area', label: t('table.flow.place.area') },
                // nelle condizioni (if count) si contano anche le carte in mano
                ...(f?.kind === 'if'
                  ? [{ value: '@hand', label: t('table.flow.place.hand') }]
                  : []),
                ...places
              ]
            : key === 'reshuffle'
              ? places
              : [{ value: '@this', label: t('table.flow.place.this') }, ...places]
        }
        empty={empty ?? t('table.flow.choosePlace')}
        onChange={(v) => change({ [key]: v || undefined })}
      />
    )
    const face = (): React.ReactNode => (
      <Pick
        value={f?.face ?? ''}
        options={faces}
        empty={t('table.flow.faceAsIs')}
        onChange={(v) => change({ face: (v || undefined) as LineForm['face'] })}
      />
    )
    /** Con `each` l'azione vale per il posto di ogni giocatore */
    const eachSeat = (
      <label className="table-edit-check" title={t('table.flow.eachSeatHint')}>
        <input
          type="checkbox"
          checked={!!f?.each}
          onChange={(e) => change({ each: e.target.checked || undefined })}
        />
        {t('table.flow.eachSeat')}
      </label>
    )
    /** Solo i pezzi che passano dei filtri (set=, tag=, face=, colonna=valore) */
    const onlyPieces = (
      <span className="table-flow-opt" title={t('table.flow.onlyPiecesHint')}>
        {t('table.flow.onlyPieces')}
        <Text
          value={f?.filters ?? ''}
          placeholder='set="Sponsor" face=up'
          onCommit={(v) => change({ filters: v.trim() || undefined })}
        />
      </span>
    )
    let fields: React.ReactNode = null
    if (!f) fields = <Text value={line} onCommit={(v) => editLines(i, (l) => (l[k] = v.trim()))} />
    else
      switch (f.kind) {
        case 'on': {
          const named = f.trigger?.startsWith('phase.')
            ? phaseNames
            : f.trigger?.startsWith('step.')
              ? stepNames
              : null
          fields = (
            <>
              <Pick
                value={f.trigger ?? ''}
                options={TRIGGERS.filter((x) => x !== 'button').map((x) => ({
                  value: x,
                  label: t(`table.flow.trigger.${x}`)
                }))}
                onChange={(v) =>
                  change({
                    trigger: v as LineForm['trigger'],
                    name: undefined,
                    // un momento legato a un posto parte dal primo, così la riga resta valida
                    ref: PLACE_TRIGGERS.includes(v as never)
                      ? (f.ref ?? places[0]?.value)
                      : undefined
                  })
                }
              />
              {f.trigger && PLACE_TRIGGERS.includes(f.trigger) && place('ref')}
              {f.trigger && PIECE_TRIGGERS.includes(f.trigger) && (
                <>
                  {onlyPieces}
                  <Pick
                    value={f.name ?? ''}
                    options={stepNames.map((n) => ({ value: n, label: n }))}
                    empty={t('table.flow.anyStep')}
                    onChange={(v) => change({ name: v || undefined })}
                  />
                </>
              )}
              {named && (
                <Pick
                  value={f.name ?? ''}
                  options={named.map((n) => ({ value: n, label: n }))}
                  empty={t('table.flow.any')}
                  onChange={(v) => change({ name: v || undefined })}
                />
              )}
            </>
          )
          break
        }
        case 'if':
          fields = (
            <>
              <label className="table-edit-check" title={t('table.flow.elseIfHint')}>
                <input
                  type="checkbox"
                  checked={!!f.orElse}
                  onChange={(e) => change({ orElse: e.target.checked || undefined })}
                />
                {t('table.flow.elseIf')}
              </label>
              <Pick
                value={f.subject ?? 'round'}
                options={SUBJECTS.filter(
                  // senza varianti (o calcoli) nello schema la condizione non avrebbe un nome da scegliere
                  (x) =>
                    (x !== 'variant' || !!schema.variants?.length || f.subject === 'variant') &&
                    (x !== 'calc' || !!schema.calcs?.length || f.subject === 'calc')
                ).map((x) => ({ value: x, label: t(`table.flow.subject.${x}`) }))}
                onChange={(v) => {
                  const subject = v as NonNullable<LineForm['subject']>
                  // un soggetto che vuole un posto parte dal primo, così la riga resta valida
                  const ref = COND_REF.includes(subject) && !f.ref ? places[0]?.value : f.ref
                  // una variante vuole il suo nome (`if variant` da solo non è valido): parte dalla
                  // prima, attiva
                  if (subject === 'calc') {
                    const names = (schema.calcs ?? []).map((x) => x.name)
                    change({ subject, ref: f.ref && names.includes(f.ref) ? f.ref : names[0] })
                    return
                  }
                  if (subject === 'variant') {
                    const names = (schema.variants ?? []).flatMap((x) =>
                      x.options.length ? x.options : [x.name]
                    )
                    const name = f.name && names.includes(f.name) ? f.name : names[0]
                    change({ subject, ref, name, cmp: '>', value: 0, expr: undefined })
                  } else change({ subject, ref })
                }}
              />
              {f.subject &&
                COND_REF.includes(f.subject) &&
                place('ref', undefined, f.subject === 'count')}
              {(f.subject === 'count' || f.subject === 'empty' || f.subject === 'placed') &&
                onlyPieces}
              {f.subject === 'placed' && (
                <Pick
                  value={f.since ?? ''}
                  options={(['turn', 'phase', 'round', 'game'] as const).map((x) => ({
                    value: x,
                    label: t(`table.flow.since.${x}`)
                  }))}
                  empty={t('table.flow.since.step')}
                  onChange={(v) => change({ since: (v || undefined) as LineForm['since'] })}
                />
              )}
              {f.subject === 'score' && (
                <Pick
                  value={f.name ?? ''}
                  options={(schema.scores ?? []).map((x) => ({ value: x.label, label: x.label }))}
                  empty={t('table.score.total')}
                  onChange={(v) => change({ name: v || undefined })}
                />
              )}
              {f.subject === 'calc' && (
                <Pick
                  value={f.ref ?? ''}
                  options={(schema.calcs ?? []).map((x) => ({ value: x.name, label: x.name }))}
                  onChange={(v) => change({ ref: v || undefined })}
                />
              )}
              {f.subject === 'variant' && (
                <Pick
                  value={f.name ?? ''}
                  options={(schema.variants ?? []).flatMap((x) =>
                    (x.options.length ? x.options : [x.name]).map((o) => ({
                      value: o,
                      label: x.options.length ? `${x.name}: ${o}` : o
                    }))
                  )}
                  empty="—"
                  onChange={(v) => change({ name: v || undefined })}
                />
              )}
              {f.subject === 'variant' ? (
                <Pick
                  value={f.cmp === '=' && f.value === 0 ? 'off' : 'on'}
                  options={[
                    { value: 'on', label: t('table.flow.variantOn') },
                    { value: 'off', label: t('table.flow.variantOff') }
                  ]}
                  onChange={(v) =>
                    change(
                      v === 'off'
                        ? { cmp: '=', value: 0, expr: undefined }
                        : { cmp: '>', value: 0, expr: undefined }
                    )
                  }
                />
              ) : (
                <>
                  <Pick
                    value={f.cmp ?? '>'}
                    options={CMPS.map((x) => ({ value: x, label: x }))}
                    onChange={(v) => change({ cmp: v as LineForm['cmp'] })}
                  />
                  <Text
                    width={110}
                    value={f.expr ?? String(f.value ?? 0)}
                    title={t('table.flow.valueHint')}
                    onCommit={(v) => {
                      const n = Number(v.trim())
                      if (v.trim() && Number.isFinite(n)) change({ value: n, expr: undefined })
                      else if (v.trim()) change({ value: 0, expr: v.trim() })
                      else change({ value: 0, expr: undefined })
                    }}
                  />
                </>
              )}
            </>
          )
          break
        case 'refill':
          fields = (
            <>
              {place('ref')}
              {t('table.flow.from')} {place('from')}
              {face()}
              <span className="table-flow-opt">
                {t('table.flow.reshuffle')} {place('reshuffle', t('table.flow.none'))}
              </span>
            </>
          )
          break
        case 'deal':
          fields = (
            <>
              <Text
                type="number"
                width={48}
                value={String(f.n ?? 1)}
                onCommit={(v) => change({ n: Math.max(1, Math.floor(Number(v)) || 1) })}
              />
              {t('table.flow.from')} {place('from')}
              <Pick
                value={f.name ?? ''}
                options={hands}
                empty={t('table.flow.firstHand')}
                onChange={(v) => change({ name: v || undefined })}
              />
              <label className="table-edit-check">
                <input
                  type="checkbox"
                  checked={!!f.each}
                  onChange={(e) => change({ each: e.target.checked || undefined })}
                />
                {t('table.flow.each')}
              </label>
              <span className="table-flow-opt">
                {t('table.flow.reshuffle')} {place('reshuffle', t('table.flow.none'))}
              </span>
            </>
          )
          break
        case 'move':
          fields = (
            <>
              {place('ref')}
              {t('table.flow.to')} {place('to')}
              <Text
                type="number"
                width={48}
                placeholder={t('table.flow.all')}
                value={f.n ? String(f.n) : ''}
                onCommit={(v) => change({ n: Math.floor(Number(v)) || undefined })}
              />
              {face()}
              {onlyPieces}
            </>
          )
          break
        case 'flip':
          fields = (
            <>
              {place('ref')}
              {face()}
            </>
          )
          break
        case 'pick':
          fields = (
            <>
              {place('ref', undefined, true)}
              {onlyPieces}
              <Text
                value={f.name ?? ''}
                placeholder={t('table.flow.pickHint')}
                onCommit={(v) => change({ name: v.trim() || undefined })}
              />
            </>
          )
          break
        case 'shuffle':
          fields = (
            <>
              {place('ref')}
              <span className="table-flow-opt">
                {t('table.flow.reshuffle')} {place('reshuffle', t('table.flow.none'))}
              </span>
            </>
          )
          break
        case 'roll':
          fields = place('ref')
          break
        case 'lock':
        case 'unlock':
        case 'raise':
        case 'lower':
          fields = (
            <>
              {place('ref', undefined, true)}
              {eachSeat}
              {onlyPieces}
            </>
          )
          break
        case 'rotate':
          fields = (
            <>
              {place('ref', undefined, true)}
              {eachSeat}
              {onlyPieces}
              <Pick
                value={f.name ?? '90'}
                options={[
                  { value: '90', label: t('table.flow.rotateRight') },
                  { value: '-90', label: t('table.flow.rotateLeft') },
                  { value: '180', label: '180°' }
                ]}
                onChange={(v) => change({ name: v })}
              />
            </>
          )
          break
        case 'counter':
          fields = (
            <>
              {place('ref')}
              <Text
                width={110}
                placeholder="+1"
                value={f.delta ?? '+1'}
                onCommit={(v) => change({ delta: v.trim() })}
              />
              {cardFieldNames.length > 0 && (
                <Pick
                  value=""
                  empty={t('table.flow.cardField')}
                  options={cardFieldNames.map((c) => ({ value: c, label: c }))}
                  onChange={(v) => {
                    // il segno di prima (pagare = -), il campo della carta entrata o uscita
                    const sign = /^[+=-]/.exec(f.delta ?? '')?.[0] ?? '-'
                    if (v) change({ delta: `${sign}{card.${v}}` })
                  }}
                />
              )}
            </>
          )
          break
        case 'message':
        case 'block':
        case 'log':
          fields = (
            <Text
              value={f.name ?? ''}
              placeholder={t('table.flow.textHint')}
              onCommit={(v) => change({ name: v })}
            />
          )
          break
      }
    return (
      <li key={k} className={`table-flow-line${f ? '' : ' bad'}`}>
        <div className="table-edit-row">
          <Pick
            value={f?.kind ?? ''}
            options={LINE_KINDS.map((x) => ({ value: x, label: t(`table.flow.line.${x}`) }))}
            empty={f ? undefined : t('table.flow.notUnderstood')}
            onChange={(v) => {
              if (!v) return
              // i posti da scegliere partono dal primo, così la riga è subito valida
              const first = places[0]?.value
              setLine(i, k, { ...blankForm(v as LineKind), ref: first, from: first, to: first })
            }}
          />
          <button
            disabled={k === 0}
            title={t('table.flow.up')}
            onClick={() => editLines(i, (l) => l.splice(k - 1, 0, ...l.splice(k, 1)))}
          >
            ↑
          </button>
          <button
            title={t('table.flow.remove')}
            onClick={() => editLines(i, (l) => l.splice(k, 1))}
          >
            ✕
          </button>
        </div>
        {fields && <div className="table-flow-fields">{fields}</div>}
      </li>
    )
  }

  /** Un'automazione da modificare: nome, righe, + riga (anche nel riepilogo, dove serve) */
  const autoEditor = (a: (typeof autos)[number], i: number, key?: string): React.ReactNode => (
    <details key={key ?? i} className="table-flow-auto">
      <summary>
        {a.name}
        {key !== undefined && (
          <span className="muted table-flow-brief">
            {' '}
            {[
              ...a.lines.filter((l) => /^(if|ask)\b/.test(l.trim())),
              ...a.lines
                .filter((l) => !/^(on|if|ask)\b/.test(l.trim()))
                .map((l) => l.trim().split(/\s+/)[0])
            ].join(' · ')}
          </span>
        )}
      </summary>
      <div className="table-edit-row">
        <Text
          value={a.name}
          onCommit={(v) =>
            v.trim() &&
            edit((d) => {
              const old = d.automations![i].name
              d.automations![i].name = v.trim()
              // i pulsanti che la eseguono la seguono
              for (const x of d.areas)
                for (const b of x.buttons ?? []) if (b.run === old) b.run = v.trim()
            })
          }
        />
        <button
          className="danger"
          onClick={() => edit((d) => d.automations!.splice(i, 1))}
          title={t('table.flow.remove')}
        >
          ✕
        </button>
      </div>
      <ol className="table-flow-lines">{a.lines.map((l, k) => lineEditor(i, k, l))}</ol>
      <button
        onClick={() =>
          editLines(i, (l) => l.push(formLine({ ...blankForm('message'), name: '…' })))
        }
      >
        + {t('table.flow.line')}
      </button>
    </details>
  )

  const autosPart = (
    <section className="table-edit-section">
      <h4>{t('table.flow.automations')}</h4>
      {autos.map((a, i) => autoEditor(a, i))}
      <button
        onClick={() =>
          edit((d) => {
            const taken = (d.automations ?? []).map((x) => x.name)
            let n = taken.length + 1
            while (taken.includes(t('table.flow.autoN', { n }))) n++
            ;(d.automations ??= []).push(
              automationFrom(t('table.flow.autoN', { n }), ['on turn.start', 'message "…"'])
            )
          })
        }
      >
        + {t('table.flow.automation')}
      </button>
      <p className="muted table-help">{t('table.flow.help')}</p>
    </section>
  )

  // ——— riepilogo: cosa succede, dall'apertura del tavolo alla fine, con le automazioni ———
  /** Le automazioni che scattano in un momento (con quel nome di fase/passo, o con tutti) */
  const autosAt = (kind: string, name?: string): number[] =>
    autos
      .map((a, i) => ({ a, i }))
      .filter(({ a }) =>
        a.on.some(
          (o) => o.kind === kind && (o.name === undefined || name === undefined || o.name === name)
        )
      )
      .map(({ i }) => i)
  const moment = (label: string, kind: string, name?: string): React.ReactNode => {
    const list = autosAt(kind, name)
    return (
      <li
        key={`${kind}:${name ?? ''}`}
        className={`table-flow-moment${list.length ? '' : ' table-flow-none'}`}
      >
        <div className="table-flow-moment-label">
          {label}
          {!list.length && <span className="muted"> — {t('table.flow.sum.nothing')}</span>}
        </div>
        {list.map((i) => autoEditor(autos[i], i, `${kind}:${name ?? ''}:${i}`))}
      </li>
    )
  }
  // una sola fase senza nome: non è una fase da mostrare, solo i turni
  const phases =
    flow?.phases.length && (flow.phases.length > 1 || flow.phases[0].name) ? flow.phases : null
  const roundLabel = flow?.roundLabel || t('table.flow.sum.round')
  const placeAutos = autos
    .map((a, i) => ({ a, i }))
    .filter(({ a }) => a.on.some((o) => PLACE_TRIGGERS.includes(o.kind)))
  const buttonAutos = autos
    .map((a, i) => ({ a, i }))
    .filter(({ a }) => !a.on.length || a.on.some((o) => o.kind === 'button'))
  const prepLines = schema.areas.flatMap((a) => [
    ...a.setup.items
      .filter((it) => it.kind === 'deck')
      .map((it) =>
        t('table.flow.sum.deck', {
          name: it.label || it.name || decodeURIComponent(it.card.split(/[/?]/)[0]),
          area: a.label || a.kind
        })
      ),
    ...a.hands
      .filter((h) => h.deals?.length)
      .map((h) =>
        [
          t('table.flow.sum.hand', {
            name: h.name,
            cards: (h.deals ?? [])
              .map((d) => `${d.count} ${t('table.flow.from')} ${d.from}`)
              .join(', ')
          }),
          (h as { onlyIf?: string | null }).onlyIf
            ? ` (${t('table.variants.onlyIf')} ${(h as { onlyIf?: string | null }).onlyIf})`
            : ''
        ].join('')
      )
  ])
  const summaryPart = (
    <section className="table-edit-section table-flow-summary">
      <h4>{t('table.flow.sum.open')}</h4>
      <ul className="table-flow-prep">
        {prepLines.length ? (
          prepLines.map((l, k) => <li key={k}>{l}</li>)
        ) : (
          <li className="muted">{t('table.flow.sum.nothing')}</li>
        )}
      </ul>
      {!flow ? (
        <p className="muted">{t('table.flow.sum.noTurns')}</p>
      ) : (
        <ol className="table-flow-timeline">
          {moment(t('table.flow.sum.gameStart'), 'game.start')}
          <li className="table-flow-block">
            <div className="table-flow-block-label">
              {t('table.flow.sum.roundBlock', {
                label: roundLabel,
                max: flow.maxRounds ? String(flow.maxRounds) : '∞'
              })}
            </div>
            <ol>
              {moment(t('table.flow.sum.start', { what: roundLabel }), 'round.start')}
              {(
                phases ??
                flow.phases
                  .slice(0, 1)
                  .concat(
                    flow.phases.length ? [] : [{ name: '', mode: 'turn' as const, steps: [] }]
                  )
              ).map((ph, k) => {
                const named = ph.name || undefined
                const inner = (
                  <>
                    {ph.mode === 'turn' ? (
                      <li className="table-flow-block">
                        <div className="table-flow-block-label">
                          {t('table.flow.sum.turnBlock', {
                            order: t(`table.flow.sum.order.${flow.order}`)
                          })}
                        </div>
                        <ol>
                          {moment(t('table.flow.sum.turnStart'), 'turn.start')}
                          {ph.steps.map((st) => (
                            <li key={st} className="table-flow-block">
                              <div className="table-flow-block-label">
                                {t('table.flow.sum.step', { name: st })}
                              </div>
                              <ol>
                                {moment(t('table.flow.sum.stepStart'), 'step.start', st)}
                                {moment(t('table.flow.sum.stepEnd'), 'step.end', st)}
                              </ol>
                            </li>
                          ))}
                          {moment(t('table.flow.sum.turnEnd'), 'turn.end')}
                        </ol>
                      </li>
                    ) : (
                      <li className="muted">{t(`table.flow.sum.mode.${ph.mode}`)}</li>
                    )}
                  </>
                )
                return phases ? (
                  <li key={k} className="table-flow-block">
                    <div className="table-flow-block-label">
                      {t('table.flow.sum.phase', { name: ph.name || String(k + 1) })}
                    </div>
                    <ol>
                      {moment(t('table.flow.sum.phaseStart'), 'phase.start', named)}
                      {inner}
                      {moment(t('table.flow.sum.phaseEnd'), 'phase.end', named)}
                    </ol>
                  </li>
                ) : (
                  <span key={k}>{inner}</span>
                )
              })}
              {moment(t('table.flow.sum.end', { what: roundLabel }), 'round.end')}
            </ol>
          </li>
          {moment(
            flow.maxRounds
              ? t('table.flow.sum.gameEndMax', { n: String(flow.maxRounds), what: roundLabel })
              : t('table.flow.sum.gameEnd'),
            'game.end'
          )}
        </ol>
      )}
      <h4>{t('table.flow.sum.anytime')}</h4>
      {placeAutos.length ? (
        placeAutos.map(({ a, i }) => (
          <div key={i}>
            <div className="table-flow-moment-label">
              {a.on
                .filter((o) => PLACE_TRIGGERS.includes(o.kind))
                .map(
                  (o) =>
                    `${t(`table.flow.trigger.${o.kind as 'enter' | 'leave' | 'counter' | 'deck.empty'}`)} ${o.ref ?? ''}`
                )
                .join(' · ')}
            </div>
            {autoEditor(a, i, `place:${i}`)}
          </div>
        ))
      ) : (
        <p className="muted">{t('table.flow.sum.nothing')}</p>
      )}
      <h4>{t('table.flow.sum.buttons')}</h4>
      {buttonAutos.length ? (
        buttonAutos.map(({ a, i }) => {
          const by = schema.areas.flatMap((x) => (x.buttons ?? []).filter((b) => b.run === a.name))
          return (
            <div key={i}>
              <div className="table-flow-moment-label">
                {by.length
                  ? by.map((b) => `“${b.label}”`).join(', ')
                  : t('table.flow.sum.noButton')}
              </div>
              {autoEditor(a, i, `button:${i}`)}
            </div>
          )
        })
      ) : (
        <p className="muted">{t('table.flow.sum.nothing')}</p>
      )}
    </section>
  )

  // ——— punteggi ———
  const scores = schema.scores ?? []
  const editScore = (i: number, f: (x: TableScore) => void): void =>
    edit((d) => {
      if (d.scores?.[i]) f(d.scores[i])
    })
  const cardScores = schema.cardScores ?? []
  const editCard = (i: number, f: (x: TableCardScore) => void): void =>
    edit((d) => {
      if (d.cardScores?.[i]) f(d.cardScores[i])
    })
  const scoresPart = (
    <section className="table-edit-section">
      <h4>{t('table.score.title')}</h4>
      <ol className="table-flow-lines">
        {scores.map((sc, i) => (
          <li key={i} className="table-flow-line">
            <div className="table-edit-row">
              <Text
                value={sc.label}
                onCommit={(v) =>
                  v.trim() &&
                  edit((d) => {
                    const old = d.scores![i].label
                    d.scores![i].label = v.trim()
                    // le condizioni che la leggono la seguono
                    for (const a of d.automations ?? [])
                      a.lines = a.lines.map((l) => {
                        const f = lineForm(l)
                        return f?.kind === 'if' && f.subject === 'score' && f.name === old
                          ? formLine({ ...f, name: v.trim() })
                          : l
                      })
                  })
                }
              />
              <label className="table-edit-check">
                <input
                  type="checkbox"
                  checked={!!sc.manual}
                  onChange={(e) =>
                    editScore(i, (x) => {
                      if (e.target.checked) {
                        x.manual = true
                        delete x.formula
                      } else {
                        delete x.manual
                        x.formula = '=0'
                      }
                    })
                  }
                />
                {t('table.score.manual')}
              </label>
              <button
                disabled={i === 0}
                onClick={() =>
                  edit((d) => {
                    const [x] = d.scores!.splice(i, 1)
                    d.scores!.splice(i - 1, 0, x)
                  })
                }
                title={t('table.flow.up')}
              >
                ↑
              </button>
              <button
                className="danger"
                onClick={() =>
                  edit((d) => {
                    d.scores!.splice(i, 1)
                    if (!d.scores!.length) delete d.scores
                  })
                }
                title={t('table.flow.remove')}
              >
                ✕
              </button>
            </div>
            {!sc.manual && (
              <div className="table-flow-fields">
                <Text
                  value={sc.formula ?? '='}
                  onCommit={(v) =>
                    editScore(i, (x) => {
                      const f = v.trim()
                      x.formula = f.startsWith('=') ? f : `=${f}`
                    })
                  }
                />
                <ScoreTermBuilder
                  places={places.map((p) => p.label)}
                  rows={scores.slice(0, i).map((x) => x.label)}
                  sets={sets}
                  onAdd={(term, op) =>
                    editScore(i, (x) => {
                      const f = (x.formula ?? '=').trim()
                      x.formula = /^=\s*0?$/.test(f) ? `=${term}` : `${f} ${op} ${term}`
                    })
                  }
                />
              </div>
            )}
          </li>
        ))}
      </ol>
      <button
        onClick={() =>
          edit((d) => {
            const taken = (d.scores ?? []).map((x) => x.label)
            let n = taken.length + 1
            while (taken.includes(t('table.score.rowN', { n }))) n++
            ;(d.scores ??= []).push({
              label: t('table.score.rowN', { n }),
              formula: '=0'
            })
          })
        }
      >
        + {t('table.score.add')}
      </button>
      <p className="muted table-help">{t('table.score.help')}</p>
      <h4>{t('table.cardScore.title')}</h4>
      <div className="table-flow-lines">
        {cardScores.map((cs, i) => (
          <details key={i} className="table-flow-auto table-card-score">
            <summary>
              {cs.label}
              <span className="muted table-flow-brief">
                {' '}
                {[cs.set, cs.template, ...Object.entries(cs.filters).map(([k, v]) => `${k}=${v}`)]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </summary>
            <label className="table-card-score-field">
              {t('table.cardScore.code')}
              <Area
                value={cardScoreLine(cs)}
                onCommit={(v) => {
                  const next = parseCardScoreLine(v.replace(/\s*\n\s*/g, ' '))
                  if (next)
                    edit((d) => {
                      if (d.cardScores?.[i]) d.cardScores[i] = next
                    })
                }}
              />
            </label>
            <details className="table-card-score-menus">
              <summary>{t('table.cardScore.menus')}</summary>
              <div className="table-edit-row">
                <Text
                  value={cs.label}
                  title={t('table.cardScore.row')}
                  onCommit={(v) => v.trim() && editCard(i, (x) => (x.label = v.trim()))}
                />
                <select
                  value={cs.set ?? ''}
                  title={t('table.cardScore.set')}
                  onChange={(e) =>
                    editCard(i, (x) => {
                      if (e.target.value) x.set = e.target.value
                      else delete x.set
                    })
                  }
                >
                  <option value="">{t('table.score.anySet')}</option>
                  {sets.map((x) => (
                    <option key={x.name} value={x.name}>
                      {x.name}
                    </option>
                  ))}
                </select>
                <Text
                  value={cs.template ?? ''}
                  placeholder={t('table.cardScore.template')}
                  title={t('table.cardScore.template')}
                  onCommit={(v) =>
                    editCard(i, (x) => {
                      if (v.trim()) x.template = v.trim()
                      else delete x.template
                    })
                  }
                />
              </div>
              <label className="table-card-score-field">
                {t('table.cardScore.formula')}
                <Text
                  value={cs.formula}
                  onCommit={(v) =>
                    editCard(i, (x) => {
                      const f = v.trim()
                      x.formula = f.startsWith('=') ? f : `=${f}`
                    })
                  }
                />
              </label>
              <ScoreTermBuilder
                groups
                places={places.map((p) => p.label)}
                rows={[]}
                sets={sets}
                onAdd={(term, op) =>
                  editCard(i, (x) => {
                    const f = x.formula.trim()
                    x.formula = /^=\s*0?$/.test(f) ? `=${term}` : `${f} ${op} ${term}`
                  })
                }
              />
              <label className="table-card-score-field">
                {t('table.cardScore.filters')}
                <Text
                  value={Object.entries(cs.filters)
                    .map(([k, v]) => `${k}=${filterValue(v)}`)
                    .join(' ')}
                  onCommit={(v) =>
                    editCard(i, (x) => {
                      const out: Record<string, string> = {}
                      for (const m of v.matchAll(/([\p{L}\p{N}_-]+)=("[^"]*"|\S+)/gu))
                        out[m[1]] = m[2].replace(/^"(.*)"$/, '$1')
                      x.filters = out
                    })
                  }
                />
              </label>
              <label className="table-card-score-field">
                {t('table.cardScore.in')}
                <Text
                  value={(cs.in ?? []).join(', ')}
                  placeholder={t('table.cardScore.inDefault')}
                  onCommit={(v) =>
                    editCard(i, (x) => {
                      const list = v
                        .split(',')
                        .map((w) => w.trim().replace(/^@/, ''))
                        .filter(Boolean)
                      if (list.length) x.in = list
                      else delete x.in
                    })
                  }
                />
              </label>
              <div className="table-edit-row">
                <select
                  value={cs.line ?? ''}
                  title={t('table.cardScore.lineHint')}
                  onChange={(e) =>
                    editCard(i, (x) => {
                      if (e.target.value === 'row' || e.target.value === 'col')
                        x.line = e.target.value
                      else delete x.line
                    })
                  }
                >
                  <option value="">{t('table.cardScore.lineAuto')}</option>
                  <option value="row">{t('table.cardScore.lineRow')}</option>
                  <option value="col">{t('table.cardScore.lineCol')}</option>
                </select>
                <label className="table-edit-check" title={t('table.cardScore.selfHint')}>
                  <input
                    type="checkbox"
                    checked={!!cs.self}
                    onChange={(e) =>
                      editCard(i, (x) => {
                        if (e.target.checked) x.self = true
                        else delete x.self
                      })
                    }
                  />
                  {t('table.cardScore.self')}
                </label>
              </div>
            </details>
            <div className="table-edit-row">
              <button
                onClick={() => setWizard({ index: i })}
                title={t('table.cardWizard.openHint')}
              >
                {t('table.cardWizard.open')}
              </button>
              <button
                disabled={i === 0}
                onClick={() =>
                  edit((d) => {
                    const [x] = d.cardScores!.splice(i, 1)
                    d.cardScores!.splice(i - 1, 0, x)
                  })
                }
                title={t('table.flow.up')}
              >
                ↑
              </button>
              <button
                className="danger"
                onClick={() =>
                  edit((d) => {
                    d.cardScores!.splice(i, 1)
                    if (!d.cardScores!.length) delete d.cardScores
                  })
                }
              >
                ✕ {t('table.cardScore.remove')}
              </button>
            </div>
          </details>
        ))}
      </div>
      <button onClick={() => setWizard({ index: null })} title={t('table.cardWizard.openHint')}>
        + {t('table.cardScore.add')}
      </button>
      <p className="muted table-help">{t('table.cardScore.help')}</p>
      {wizard && (
        <CardScoreAssistant
          initial={wizard.index === null ? null : (cardScores[wizard.index] ?? null)}
          sets={sets.map((x) => ({
            name: x.name,
            columns: x.columns,
            templates: x.templates ?? []
          }))}
          rows={[...new Set([...scores.map((x) => x.label), ...cardScores.map((x) => x.label)])]}
          places={[
            ...new Set(
              schema.areas.flatMap((a) => [
                ...a.grids.map((g) => g.name),
                ...a.setup.items.filter((it) => it.kind === 'zone').map((it) => it.name ?? '')
              ])
            )
          ].filter(Boolean)}
          preview={preview}
          onClose={() => setWizard(null)}
          onSave={(cs) => {
            const at = wizard.index
            edit((d) => {
              const list = (d.cardScores ??= [])
              if (at !== null && list[at]) list[at] = cs
              else list.push(cs)
            })
            setWizard(null)
          }}
        />
      )}
    </section>
  )

  return (
    <>
      {(!part || part === 'turns') && turnsPart}
      {(!part || part === 'autos') && autosPart}
      {(!part || part === 'scores') && scoresPart}
      {part === 'summary' && summaryPart}
    </>
  )
}

/** I gruppi di un componente nelle righe `card score` */
const CARD_GROUPS = ['line', 'row', 'col', 'adjacent', 'around', 'on', 'grid'] as const

/** Un valore di filtro: tra virgolette se ha spazi o virgole */
const filterValue = (v: string): string => (/[\s,;"]/.test(v) ? `"${v.replace(/"/g, '')}"` : v)

/**
 * Il costruttore di un termine della formula: conta i pezzi, somma una colonna, legge un contatore o
 * una riga sopra, con il posto e i filtri scelti dai menu. Aggiunge il termine in fondo alla formula.
 */
function ScoreTermBuilder({
  places,
  rows,
  sets,
  onAdd,
  groups = false
}: {
  places: string[]
  rows: string[]
  sets: { name: string; columns: string[] }[]
  onAdd(term: string, op: string): void
  /** Punti di un componente: i gruppi intorno a lui (line, row…) come posti, e DISTINCT */
  groups?: boolean
}): React.JSX.Element {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState<'count' | 'sum' | 'distinct' | 'field' | 'counter' | 'row'>(
    groups ? 'field' : 'count'
  )
  const [place, setPlace] = useState(groups ? 'line' : 'area')
  const [column, setColumn] = useState('')
  const [face, setFace] = useState('')
  const [set, setSet] = useState('')
  const [tag, setTag] = useState('')
  const [where, setWhere] = useState('')
  const [whereValue, setWhereValue] = useState('')
  const [op, setOp] = useState('+')
  if (!open)
    return (
      <button className="table-score-build" onClick={() => setOpen(true)}>
        + {t('table.score.build')}
      </button>
    )
  const fixed = [
    { value: 'area', label: t('table.score.place.area') },
    { value: 'hand', label: t('table.score.place.hand') },
    { value: 'common', label: t('table.score.place.common') },
    { value: 'table', label: t('table.score.place.table') }
  ]
  const near = groups
    ? CARD_GROUPS.map((g) => ({ value: g, label: t(`table.cardScore.group.${g}`) }))
    : []
  const placeOptions = [...near, ...fixed, ...places.map((p) => ({ value: p, label: p }))]
  const columns = [
    ...new Set((set ? sets.filter((x) => x.name === set) : sets).flatMap((x) => x.columns))
  ]
  const filters = [
    face && `face=${face}`,
    set && `set=${filterValue(set)}`,
    tag.trim() && `tag=${filterValue(tag.trim())}`,
    where && whereValue.trim() && `${where}=${filterValue(whereValue.trim())}`
  ].filter(Boolean)
  const tail = filters.length ? `, ${filters.join(', ')}` : ''
  const term =
    kind === 'field'
      ? column
        ? `{card.${column}}`
        : ''
      : kind === 'count'
        ? `COUNT(${place}${tail})`
        : kind === 'sum' || kind === 'distinct'
          ? column
            ? `${kind === 'sum' ? 'SUM' : 'DISTINCT'}(${place}.${column}${tail})`
            : ''
          : kind === 'counter'
            ? place && !fixed.some((f) => f.value === place)
              ? `@${place}`
              : ''
            : rows.includes(place)
              ? `{${place}}`
              : ''
  const piecesKind = kind === 'count' || kind === 'sum' || kind === 'distinct'
  return (
    <div className="table-score-builder">
      <div className="table-edit-row">
        <select value={op} onChange={(e) => setOp(e.target.value)} title={t('table.score.op')}>
          <option value="+">+</option>
          <option value="-">−</option>
          <option value="*">×</option>
        </select>
        <select
          value={kind}
          onChange={(e) => {
            const k = e.target.value as typeof kind
            setKind(k)
            if (k === 'row') setPlace(rows[0] ?? '')
            else if (k === 'counter') setPlace(places[0] ?? '')
            else if (!placeOptions.some((o) => o.value === place))
              setPlace(groups ? 'line' : 'area')
          }}
        >
          {groups && <option value="field">{t('table.cardScore.field')}</option>}
          <option value="count">{t('table.score.kind.count')}</option>
          <option value="sum">{t('table.score.kind.sum')}</option>
          {groups && <option value="distinct">{t('table.cardScore.distinct')}</option>}
          <option value="counter">{t('table.score.kind.counter')}</option>
          {rows.length > 0 && <option value="row">{t('table.score.kind.row')}</option>}
        </select>
        {kind === 'field' ? (
          <select value={column} onChange={(e) => setColumn(e.target.value)}>
            <option value="">{t('table.score.column')}</option>
            {columns.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        ) : (
          <select value={place} onChange={(e) => setPlace(e.target.value)}>
            {(kind === 'row'
              ? rows.map((r) => ({ value: r, label: r }))
              : kind === 'counter'
                ? places.map((p) => ({ value: p, label: p }))
                : placeOptions
            ).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        )}
      </div>
      {piecesKind && (
        <div className="table-edit-row">
          <select value={set} onChange={(e) => setSet(e.target.value)}>
            <option value="">{t('table.score.anySet')}</option>
            {sets.map((x) => (
              <option key={x.name} value={x.name}>
                {x.name}
              </option>
            ))}
          </select>
          {(kind === 'sum' || kind === 'distinct') && (
            <select value={column} onChange={(e) => setColumn(e.target.value)}>
              <option value="">{t('table.score.column')}</option>
              <option value="value">{t('table.score.counterValue')}</option>
              {columns.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
          <select value={face} onChange={(e) => setFace(e.target.value)}>
            <option value="">{t('table.score.anyFace')}</option>
            <option value="up">{t('table.flow.faceUp')}</option>
            <option value="down">{t('table.flow.faceDown')}</option>
          </select>
        </div>
      )}
      {piecesKind && (
        <div className="table-edit-row">
          <input
            value={tag}
            placeholder={t('table.score.tag')}
            onChange={(e) => setTag(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
          />
          <select value={where} onChange={(e) => setWhere(e.target.value)}>
            <option value="">{t('table.score.where')}</option>
            {columns.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {where && (
            <input
              value={whereValue}
              placeholder={t('table.score.whereValue')}
              onChange={(e) => setWhereValue(e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
            />
          )}
        </div>
      )}
      <div className="table-edit-row">
        <code className="table-score-term">{term || '…'}</code>
        <button disabled={!term} onClick={() => onAdd(term, op)}>
          {t('table.score.addTerm')}
        </button>
        <button onClick={() => setOpen(false)}>{t('table.score.closeBuild')}</button>
      </div>
    </div>
  )
}
