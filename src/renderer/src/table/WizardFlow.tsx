// La parte 2 del percorso guidato: turni, fasi, passi, che cosa succede da solo in ogni momento e i
// punteggi. Ogni risposta diventa righe normali del tavolo (turns, round, phase, step, automation,
// score), che poi si vedono e si cambiano in Prepara il tavolo.
import { useI18n } from '../i18n/context'
import {
  wizardFlowDefaults,
  type WizardFlow,
  type WizardPhase,
  type WizardRecipe,
  type WizardScore
} from '../../../shared/tableWizard'

const clamp = (v: string, min: number, max: number): number => {
  const n = Math.round(Number(v))
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : min
}

/** Turni: ci sono? ordine, chi inizia, quanti round */
export function TurnsForm({
  flow,
  onChange
}: {
  flow: WizardFlow | null
  onChange(f: WizardFlow | null): void
}): React.JSX.Element {
  const { t } = useI18n()
  const put = (p: Partial<WizardFlow>): void => {
    if (flow) onChange({ ...flow, ...p })
  }
  return (
    <>
      <p className="muted">{t('table.wiz.turnsHelp')}</p>
      <label className="table-wiz-check">
        <input
          type="checkbox"
          checked={!!flow}
          onChange={(e) => onChange(e.target.checked ? wizardFlowDefaults() : null)}
        />
        {t('table.wiz.hasTurns')}
      </label>
      {flow && (
        <>
          <fieldset>
            <legend>{t('table.flow.first')}</legend>
            <div className="table-wiz-options" role="radiogroup">
              {(['first', 'random', 'choose'] as const).map((v) => (
                <label key={v}>
                  <input
                    type="radio"
                    name="first"
                    checked={flow.first === v}
                    onChange={() => put({ first: v })}
                  />
                  {v === 'first'
                    ? t('table.wiz.firstSeat')
                    : t(v === 'random' ? 'table.flow.firstRandom' : 'table.flow.firstChoose')}
                </label>
              ))}
            </div>
            <label className="table-wiz-check">
              <input
                type="checkbox"
                checked={flow.rotateFirst}
                onChange={(e) => put({ rotateFirst: e.target.checked })}
              />
              {t('table.flow.rotateFirst')}
            </label>
          </fieldset>
          <fieldset>
            <legend>{t('table.flow.order')}</legend>
            <div className="table-wiz-options" role="radiogroup">
              {(['clockwise', 'counterclockwise', 'choose', 'free'] as const).map((v) => (
                <label key={v}>
                  <input
                    type="radio"
                    name="order"
                    checked={flow.order === v}
                    onChange={() => put({ order: v })}
                  />
                  {t(
                    v === 'clockwise'
                      ? 'table.flow.clockwise'
                      : v === 'counterclockwise'
                        ? 'table.flow.counterclockwise'
                        : v === 'choose'
                          ? 'table.flow.orderChoose'
                          : 'table.flow.orderFree'
                  )}
                </label>
              ))}
            </div>
            <label className="table-wiz-check">
              <input
                type="checkbox"
                checked={flow.pass}
                onChange={(e) => put({ pass: e.target.checked })}
              />
              {t('table.flow.pass')}
            </label>
          </fieldset>
          <fieldset>
            <legend>{t('table.wiz.end')}</legend>
            <label className="table-wiz-inline">
              {t('table.wiz.rounds')}
              <input
                type="number"
                className="table-wiz-num"
                min={0}
                max={99}
                value={flow.rounds}
                onChange={(e) => put({ rounds: clamp(e.target.value, 0, 99) })}
              />
            </label>
            <p className="muted">{t('table.wiz.endHint')}</p>
          </fieldset>
        </>
      )}
    </>
  )
}

/** Le fasi del round e i passi del turno */
export function PhasesForm({
  flow,
  onChange
}: {
  flow: WizardFlow
  onChange(f: WizardFlow): void
}): React.JSX.Element {
  const { t } = useI18n()
  const setPhase = (i: number, p: Partial<WizardPhase>): void =>
    onChange({ ...flow, phases: flow.phases.map((x, k) => (k === i ? { ...x, ...p } : x)) })
  const many = flow.phases.length > 1
  return (
    <>
      <p className="muted">{t('table.wiz.phasesHelp')}</p>
      {flow.phases.map((p, i) => (
        <fieldset key={i} className="table-wiz-phase">
          <legend>{many ? t('table.wiz.phaseN', { n: i + 1 }) : t('table.wiz.turn')}</legend>
          {many && (
            <div className="table-wiz-piece">
              <input
                type="text"
                value={p.name}
                placeholder={t('table.wiz.phaseName')}
                aria-label={t('table.wiz.phaseName')}
                onChange={(e) => setPhase(i, { name: e.target.value })}
              />
              <select
                value={p.mode}
                aria-label={t('table.wiz.phaseMode')}
                onChange={(e) => setPhase(i, { mode: e.target.value as WizardPhase['mode'] })}
              >
                {(['turn', 'simultaneous', 'auto'] as const).map((m) => (
                  <option key={m} value={m}>
                    {t(
                      m === 'turn'
                        ? 'table.flow.modeTurn'
                        : m === 'simultaneous'
                          ? 'table.flow.modeSimultaneous'
                          : 'table.flow.modeAuto'
                    )}
                  </option>
                ))}
              </select>
              <button
                type="button"
                title={t('table.wiz.remove')}
                onClick={() => onChange({ ...flow, phases: flow.phases.filter((_, k) => k !== i) })}
              >
                ✕
              </button>
            </div>
          )}
          {p.mode !== 'auto' && (
            <div className="table-wiz-recipe">
              <label title={t('table.flow.lapsHint')}>
                {t('table.flow.laps')}
                <input
                  type="number"
                  className="table-wiz-num"
                  min={1}
                  max={20}
                  value={p.laps ?? 1}
                  onChange={(e) => setPhase(i, { laps: clamp(e.target.value, 1, 20) })}
                />
              </label>
              {p.mode === 'turn' && (
                <label>
                  {t('table.flow.order')}
                  <select
                    value={p.order ?? ''}
                    onChange={(e) =>
                      setPhase(i, {
                        order: (e.target.value || undefined) as WizardPhase['order']
                      })
                    }
                  >
                    <option value="">{t('table.flow.phaseOrderTurns')}</option>
                    <option value="reverse">{t('table.flow.phaseOrderReverse')}</option>
                    <option value="clockwise">{t('table.flow.clockwise')}</option>
                    <option value="counterclockwise">{t('table.flow.counterclockwise')}</option>
                  </select>
                </label>
              )}
            </div>
          )}
          {p.mode !== 'auto' && (
            <>
              <span className="muted">{t('table.wiz.steps')}</span>
              {p.steps.map((st, j) => (
                <div key={j} className="table-wiz-piece">
                  <input
                    type="text"
                    value={st.name}
                    placeholder={t('table.wiz.stepName')}
                    aria-label={t('table.wiz.stepName')}
                    onChange={(e) =>
                      setPhase(i, {
                        steps: p.steps.map((x, k) => (k === j ? { ...x, name: e.target.value } : x))
                      })
                    }
                  />
                  <button
                    type="button"
                    title={t('table.wiz.remove')}
                    onClick={() => setPhase(i, { steps: p.steps.filter((_, k) => k !== j) })}
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="table-wiz-add"
                onClick={() => setPhase(i, { steps: [...p.steps, { name: '', recipes: [] }] })}
              >
                + {t('table.wiz.addStep')}
              </button>
            </>
          )}
        </fieldset>
      ))}
      <button
        type="button"
        className="table-wiz-add"
        onClick={() =>
          onChange({
            ...flow,
            phases: [...flow.phases, { name: '', mode: 'turn', steps: [], recipes: [] }]
          })
        }
      >
        + {t('table.wiz.addPhase')}
      </button>
    </>
  )
}

/** Che cosa succede da solo: per ogni passo, o per ogni fase senza passi */
export function RecipesForm({
  flow,
  decks,
  grids,
  dice,
  counters,
  onChange
}: {
  flow: WizardFlow
  /** I mazzi da cui si pesca e quelli con una griglia da riempire (nomi dei set) */
  decks: string[]
  grids: string[]
  /** I set di dadi e i nomi dei contatori */
  dice: string[]
  counters: string[]
  onChange(f: WizardFlow): void
}): React.JSX.Element {
  const { t } = useI18n()
  const many = flow.phases.length > 1 || !!flow.phases[0]?.name.trim()
  const sections: {
    key: string
    title: string
    mode: WizardPhase['mode']
    /** La prima sezione della fase: lì va quello che succede all'inizio della fase */
    first: boolean
    /** Un passo, non il turno intero */
    step: boolean
    list: WizardRecipe[]
    set(list: WizardRecipe[]): void
  }[] = []
  flow.phases.forEach((p, i) => {
    const setPhase = (q: Partial<WizardPhase>): void =>
      onChange({ ...flow, phases: flow.phases.map((x, k) => (k === i ? { ...x, ...q } : x)) })
    const phaseName = p.name.trim() || (many ? t('table.wiz.phaseN', { n: i + 1 }) : '')
    const steps = p.mode === 'auto' ? [] : p.steps.filter((st) => st.name.trim())
    if (steps.length)
      p.steps.forEach((st, j) => {
        if (!st.name.trim()) return
        sections.push({
          key: `${i}-${j}`,
          title: phaseName ? `${phaseName} › ${st.name.trim()}` : st.name.trim(),
          mode: p.mode,
          first: p.steps.findIndex((x) => x.name.trim()) === j,
          step: true,
          list: st.recipes,
          set: (list) =>
            setPhase({ steps: p.steps.map((x, k) => (k === j ? { ...x, recipes: list } : x)) })
        })
      })
    else
      sections.push({
        key: `${i}`,
        title: phaseName || t('table.wiz.turn'),
        mode: p.mode,
        first: true,
        step: false,
        list: p.recipes,
        set: (list) => setPhase({ recipes: list })
      })
  })
  return (
    <>
      <p className="muted">{t('table.wiz.recipesHelp')}</p>
      {sections.map((sec) => {
        const has = <K extends WizardRecipe['kind']>(
          k: K
        ): Extract<WizardRecipe, { kind: K }> | undefined =>
          sec.list.find((r) => r.kind === k) as Extract<WizardRecipe, { kind: K }> | undefined
        const toggle = (r: WizardRecipe | null, k: WizardRecipe['kind']): void =>
          sec.set([...sec.list.filter((x) => x.kind !== k), ...(r ? [r] : [])])
        const draw = has('draw')
        const refill = has('refill')
        const dealAll = has('dealAll')
        const roll = has('roll')
        const reveal = has('reveal')
        const advance = has('advance')
        const endAt = has('endAt')
        const pick = (
          value: string,
          list: string[],
          set: (v: string) => void,
          label = t('table.wiz.recipe.deck')
        ): React.JSX.Element | null =>
          list.length > 1 ? (
            <select value={value} aria-label={label} onChange={(e) => set(e.target.value)}>
              {list.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          ) : null
        return (
          <fieldset key={sec.key}>
            <legend>{sec.title}</legend>
            {decks.length > 0 && (
              <div className="table-wiz-recipe">
                <label className="table-wiz-check">
                  <input
                    type="checkbox"
                    checked={!!draw}
                    onChange={(e) =>
                      toggle(
                        e.target.checked ? { kind: 'draw', count: 1, deck: decks[0] } : null,
                        'draw'
                      )
                    }
                  />
                  {t(sec.mode === 'turn' ? 'table.wiz.recipe.draw' : 'table.wiz.recipe.drawAll')}
                </label>
                {draw && (
                  <>
                    <input
                      type="number"
                      className="table-wiz-num"
                      min={1}
                      max={20}
                      value={draw.count}
                      aria-label={t('table.wiz.recipe.count')}
                      onChange={(e) =>
                        toggle({ ...draw, count: clamp(e.target.value, 1, 20) }, 'draw')
                      }
                    />
                    <select
                      value={draw.deck}
                      aria-label={t('table.wiz.recipe.deck')}
                      onChange={(e) => toggle({ ...draw, deck: e.target.value }, 'draw')}
                    >
                      {decks.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </div>
            )}
            {grids.length > 0 && (
              <div className="table-wiz-recipe">
                <label className="table-wiz-check">
                  <input
                    type="checkbox"
                    checked={!!refill}
                    onChange={(e) =>
                      toggle(e.target.checked ? { kind: 'refill', deck: grids[0] } : null, 'refill')
                    }
                  />
                  {t('table.wiz.recipe.refill')}
                </label>
                {refill && grids.length > 1 && (
                  <select
                    value={refill.deck}
                    aria-label={t('table.wiz.recipe.deck')}
                    onChange={(e) => toggle({ ...refill, deck: e.target.value }, 'refill')}
                  >
                    {grids.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
            {sec.first && sec.mode === 'turn' && decks.length > 0 && (
              <div className="table-wiz-recipe">
                <label className="table-wiz-check">
                  <input
                    type="checkbox"
                    checked={!!dealAll}
                    onChange={(e) =>
                      toggle(
                        e.target.checked ? { kind: 'dealAll', count: 1, deck: decks[0] } : null,
                        'dealAll'
                      )
                    }
                  />
                  {t('table.wiz.recipe.dealAll')}
                </label>
                {dealAll && (
                  <>
                    <input
                      type="number"
                      className="table-wiz-num"
                      min={1}
                      max={20}
                      value={dealAll.count}
                      aria-label={t('table.wiz.recipe.count')}
                      onChange={(e) =>
                        toggle({ ...dealAll, count: clamp(e.target.value, 1, 20) }, 'dealAll')
                      }
                    />
                    {pick(dealAll.deck, decks, (deck) => toggle({ ...dealAll, deck }, 'dealAll'))}
                  </>
                )}
              </div>
            )}
            {dice.length > 0 && (
              <div className="table-wiz-recipe">
                <label className="table-wiz-check">
                  <input
                    type="checkbox"
                    checked={!!roll}
                    onChange={(e) =>
                      toggle(e.target.checked ? { kind: 'roll', die: dice[0] } : null, 'roll')
                    }
                  />
                  {t('table.wiz.recipe.roll')}
                </label>
                {roll && pick(roll.die, dice, (die) => toggle({ ...roll, die }, 'roll'))}
              </div>
            )}
            {grids.length > 0 && (
              <div className="table-wiz-recipe">
                <label className="table-wiz-check">
                  <input
                    type="checkbox"
                    checked={!!reveal}
                    onChange={(e) =>
                      toggle(e.target.checked ? { kind: 'reveal', deck: grids[0] } : null, 'reveal')
                    }
                  />
                  {t('table.wiz.recipe.reveal')}
                </label>
                {reveal &&
                  pick(reveal.deck, grids, (deck) => toggle({ ...reveal, deck }, 'reveal'))}
              </div>
            )}
            {sec.mode === 'turn' && (
              <div className="table-wiz-recipe">
                <label className="table-wiz-check">
                  <input
                    type="checkbox"
                    checked={!!advance}
                    onChange={(e) =>
                      toggle(
                        e.target.checked ? { kind: 'advance', where: 'common' } : null,
                        'advance'
                      )
                    }
                  />
                  {t(sec.step ? 'table.wiz.recipe.advanceStep' : 'table.wiz.recipe.advanceTurn')}
                </label>
                {advance && (
                  <select
                    value={advance.where}
                    aria-label={t('table.wiz.recipe.where')}
                    onChange={(e) =>
                      toggle({ ...advance, where: e.target.value as 'common' | 'area' }, 'advance')
                    }
                  >
                    <option value="common">{t('table.wiz.whereCommon')}</option>
                    <option value="area">{t('table.wiz.recipe.ownArea')}</option>
                  </select>
                )}
              </div>
            )}
            {sec.key === sections[0]?.key && counters.length > 0 && (
              <div className="table-wiz-recipe">
                <label className="table-wiz-check">
                  <input
                    type="checkbox"
                    checked={!!endAt}
                    onChange={(e) =>
                      toggle(
                        e.target.checked
                          ? { kind: 'endAt', counter: counters[0], value: 10 }
                          : null,
                        'endAt'
                      )
                    }
                  />
                  {t('table.wiz.recipe.endAt')}
                </label>
                {endAt && (
                  <>
                    {pick(
                      endAt.counter,
                      counters,
                      (counter) => toggle({ ...endAt, counter }, 'endAt'),
                      t('table.wiz.counterName')
                    ) ?? <strong>{endAt.counter}</strong>}
                    <span>{t('table.wiz.recipe.reaches')}</span>
                    <input
                      type="number"
                      className="table-wiz-num"
                      value={endAt.value}
                      aria-label={t('table.wiz.recipe.value')}
                      onChange={(e) =>
                        toggle({ ...endAt, value: clamp(e.target.value, -999, 9999) }, 'endAt')
                      }
                    />
                  </>
                )}
              </div>
            )}
            {sec.mode === 'turn' && (
              <label className="table-wiz-check">
                <input
                  type="checkbox"
                  checked={!!has('mustPlay')}
                  onChange={(e) =>
                    toggle(e.target.checked ? { kind: 'mustPlay' } : null, 'mustPlay')
                  }
                />
                {t('table.wiz.recipe.mustPlay')}
              </label>
            )}
          </fieldset>
        )
      })}
    </>
  )
}

/** Le righe del foglio dei punteggi */
export function ScoresForm({
  scores,
  columns,
  sets,
  onChange
}: {
  scores: WizardScore[]
  /** Le colonne dei set di carte in gioco */
  columns: string[]
  sets: string[]
  onChange(s: WizardScore[]): void
}): React.JSX.Element {
  const { t } = useI18n()
  const put = (i: number, p: Partial<WizardScore>): void =>
    onChange(scores.map((x, k) => (k === i ? { ...x, ...p } : x)))
  return (
    <>
      <p className="muted">{t('table.wiz.scoresHelp')}</p>
      {scores.map((r, i) => (
        <div key={i} className="table-wiz-piece table-wiz-score">
          <input
            type="text"
            value={r.label}
            placeholder={t('table.wiz.scoreLabel')}
            aria-label={t('table.wiz.scoreLabel')}
            onChange={(e) => put(i, { label: e.target.value })}
          />
          <select
            value={r.kind}
            aria-label={t('table.wiz.scoreKind')}
            onChange={(e) => {
              const kind = e.target.value as WizardScore['kind']
              put(i, { kind, ...(kind === 'sum' ? { column: r.column ?? columns[0] } : {}) })
            }}
          >
            <option value="count">{t('table.wiz.score.count')}</option>
            {columns.length > 0 && <option value="sum">{t('table.wiz.score.sum')}</option>}
            <option value="manual">{t('table.wiz.score.manual')}</option>
          </select>
          {r.kind === 'sum' && (
            <select
              value={r.column ?? ''}
              aria-label={t('table.wiz.scoreColumn')}
              onChange={(e) => put(i, { column: e.target.value })}
            >
              {columns.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
          {r.kind !== 'manual' && sets.length > 1 && (
            <select
              value={r.set ?? ''}
              aria-label={t('table.wiz.scoreSet')}
              onChange={(e) => put(i, { set: e.target.value || undefined })}
            >
              <option value="">{t('table.wiz.scoreAllSets')}</option>
              {sets.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            title={t('table.wiz.remove')}
            onClick={() => onChange(scores.filter((_, k) => k !== i))}
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        className="table-wiz-add"
        onClick={() => onChange([...scores, { label: '', kind: 'count' }])}
      >
        + {t('table.wiz.addScore')}
      </button>
    </>
  )
}
