// Il percorso a domande per un tavolo vuoto: quali componenti entrano in gioco, poi per ognuno dove
// va, come si divide fra i giocatori e che cosa si distribuisce all'inizio. Alla fine scrive il file
// del tavolo, che si ritocca a mano in Prepara il tavolo.
import { useCallback, useMemo, useState } from 'react'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import type { LoadedSet } from '../../../shared/project'
import { kindOf, type ComponentKind, type Template } from '../../../shared/model/template'
import type { ProjectMeta } from '../../../shared/model/system'
import type { SetupItem } from '../../../shared/model/setup'
import { GENERIC_SHAPES, PIECE_COLORS, type GenericShape } from '../../../shared/table'
import {
  wizardDecks,
  wizardDefaults,
  wizardFlowDefaults,
  wizardGrids,
  wizardDice,
  wizardCounters,
  type WizardCounter,
  wizardTable,
  type WizardFlow,
  type WizardScore,
  type WizardComp,
  type WizardBoardGrid,
  type WizardPieces,
  type WizardSet
} from '../../../shared/tableWizard'
import { boardGridSpec, cardSize } from '../render/setupGeometry'
import { projectDieFaces, setCopies } from './start'
import { TableFace } from './GenericFace'
import { PhasesForm, RecipesForm, ScoresForm, TurnsForm } from './WizardFlow'

// i tabelloni prima: le griglie delle carte si possono posare sopra
const KIND_ORDER: ComponentKind[] = ['board', 'card', 'tile', 'token', 'standee', 'die']

/** Le colonne con soli numeri (almeno uno), da sommare nei punteggi */
function numberColumns(s: LoadedSet): string[] {
  const d = s.data
  if (!d) return []
  return d.headers.filter((_, i) => {
    const cells = d.rows.map((r) => (r[i] ?? '').trim()).filter(Boolean)
    return cells.length > 0 && cells.every((c) => /^-?\d+([.,]\d+)?$/.test(c))
  })
}

/** I set del progetto come li vede il percorso */
function wizardSets(sets: LoadedSet[], templates: Template[]): WizardSet[] {
  const copies = setCopies(sets)
  const out: WizardSet[] = []
  for (const s of sets) {
    const n = s.data?.rows.length ?? 0
    if (!n) continue
    const size = cardSize(`${s.name}/1`, sets, templates)
    if (!size) continue
    const rows = Array.from({ length: n }, () => 0)
    for (const c of copies(s.name)) if (c.row >= 1 && c.row <= n) rows[c.row - 1]++
    let dice = 0
    const kind = kindOf(templates.find((t) => t.name === s.template))
    // le pagine dei documenti avanzati non vanno sul tavolo
    if (!KIND_ORDER.includes(kind)) continue
    if (kind === 'die')
      while (dice < 50 && projectDieFaces(s.name, dice + 1, sets, templates).length) dice++
    out.push({
      name: s.name,
      kind,
      w: size.w,
      h: size.h,
      rows,
      dice,
      headers: s.data?.headers ?? [],
      numbers: numberColumns(s)
    })
  }
  return out.sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind))
}

/** Le domande di un componente, una sotto l'altra */
function CompForm({
  set,
  comp,
  boards,
  boardSpec,
  onChange
}: {
  set: WizardSet
  comp: WizardComp
  /** I tabelloni in gioco nella stessa area, per posarci sopra una griglia */
  boards: string[]
  /** La griglia disegnata sul template di un tabellone, se c'è */
  boardSpec(set: string): WizardBoardGrid | null
  onChange(c: WizardComp): void
}): React.JSX.Element {
  const { t } = useI18n()
  const put = (p: Partial<WizardComp>): void => onChange({ ...comp, ...p })
  const radio = <T extends string>(
    name: string,
    value: T | undefined,
    options: { v: T; label: string; disabled?: boolean }[],
    set: (v: T) => void
  ): React.JSX.Element => (
    <div className="table-wiz-options" role="radiogroup">
      {options.map((o) => (
        <label key={o.v} className={o.disabled ? 'muted' : undefined}>
          <input
            type="radio"
            name={name}
            checked={value === o.v}
            disabled={o.disabled}
            onChange={() => set(o.v)}
          />
          {o.label}
        </label>
      ))}
    </div>
  )
  const num = (value: number, set: (n: number) => void, min = 0, max = 99): React.JSX.Element => (
    <input
      type="number"
      className="table-wiz-num"
      min={min}
      max={max}
      value={value}
      onChange={(e) => {
        const n = Math.round(Number(e.target.value))
        if (Number.isFinite(n)) set(Math.max(min, Math.min(max, n)))
      }}
    />
  )
  const where = (
    <fieldset>
      <legend>{t('table.wiz.where')}</legend>
      {radio(
        'area',
        comp.area,
        [
          { v: 'common', label: t('table.wiz.whereCommon') },
          { v: 'player', label: t('table.wiz.wherePlayer') }
        ],
        (v) => put({ area: v, ...(v === 'common' ? { share: undefined } : {}) })
      )}
    </fieldset>
  )
  if (set.kind === 'board')
    return (
      <>
        {where}
        {comp.area === 'player' && (
          <label className="table-wiz-check">
            <input
              type="checkbox"
              checked={comp.perSeat !== false}
              onChange={(e) => put({ perSeat: e.target.checked })}
            />
            {t('table.wiz.perSeat')}
          </label>
        )}
      </>
    )
  if (set.kind === 'die') return where
  const isDeck = set.kind === 'card' || comp.form === 'deck'
  const total = set.rows.reduce((n, k) => n + k, 0)
  const divide = comp.area === 'player' && comp.share === 'divide'
  const grid = comp.grid
  const spec = grid?.on ? boardSpec(grid.on) : null
  const countMode = comp.count === undefined ? 'sheet' : comp.count === 0 ? 'endless' : 'n'
  return (
    <>
      {where}
      {set.kind !== 'card' && (
        <fieldset>
          <legend>{t('table.wiz.form')}</legend>
          {radio(
            'form',
            comp.form ?? 'supply',
            [
              { v: 'supply', label: t('table.wiz.formSupply') },
              { v: 'bag', label: t('table.wiz.formBag') },
              { v: 'deck', label: t('table.wiz.formDeck') }
            ],
            (v) => put({ form: v })
          )}
        </fieldset>
      )}
      {comp.form === 'supply' && set.kind !== 'card' && (
        <fieldset>
          <legend>{t('table.wiz.count')}</legend>
          {radio(
            'count',
            countMode,
            [
              { v: 'sheet', label: t('table.wiz.countSheet') },
              { v: 'endless', label: t('table.wiz.countEndless') },
              { v: 'n', label: t('table.wiz.countN') }
            ],
            (v) => put({ count: v === 'sheet' ? undefined : v === 'endless' ? 0 : 10 })
          )}
          {countMode === 'n' && num(comp.count ?? 10, (n) => put({ count: n }), 1, 999)}
        </fieldset>
      )}
      {isDeck && comp.area === 'player' && (
        <fieldset>
          <legend>{t('table.wiz.share')}</legend>
          {radio(
            'share',
            comp.share ?? 'copy',
            [
              { v: 'copy', label: t('table.wiz.shareCopy') },
              {
                v: 'column',
                label: t('table.wiz.shareColumn'),
                disabled: !set.headers.length
              },
              { v: 'divide', label: t('table.wiz.shareDivide', { n: total }) }
            ],
            (v) =>
              put({
                share: v,
                ...(v === 'column' ? { column: comp.column ?? set.headers[0] } : {})
              })
          )}
          {comp.share === 'column' && (
            <select value={comp.column ?? ''} onChange={(e) => put({ column: e.target.value })}>
              {set.headers.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          )}
        </fieldset>
      )}
      {isDeck && !divide && (
        <>
          <fieldset>
            <legend>{t('table.wiz.deal')}</legend>
            <label className="table-wiz-inline">
              {t('table.wiz.hand')} {num(comp.hand ?? 0, (n) => put({ hand: n }))}
            </label>
            <label className="table-wiz-check">
              <input
                type="checkbox"
                checked={!!grid}
                onChange={(e) =>
                  put({ grid: e.target.checked ? { rows: 1, cols: 4, face: 'up' } : undefined })
                }
              />
              {t('table.wiz.grid')}
            </label>
            {grid && (
              <div className="table-wiz-grid">
                {boards.length > 0 && (
                  <label className="table-wiz-inline">
                    {t('table.wiz.on')}
                    <select
                      value={grid.on ?? ''}
                      onChange={(e) => put({ grid: { ...grid, on: e.target.value || undefined } })}
                    >
                      <option value="">{t('table.wiz.onTable')}</option>
                      {boards.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {grid.on && (
                  <p className="muted table-wiz-note">
                    {spec
                      ? t('table.wiz.onFromBoard', {
                          board: grid.on,
                          rows: spec.rows,
                          cols: spec.cols
                        })
                      : t('table.wiz.onNoGrid', { board: grid.on })}
                  </p>
                )}
                {!spec && (
                  <>
                    <label className="table-wiz-inline">
                      {t('table.wiz.rows')}{' '}
                      {num(grid.rows, (n) => put({ grid: { ...grid, rows: n } }), 1, 20)}
                    </label>
                    <label className="table-wiz-inline">
                      {t('table.wiz.cols')}{' '}
                      {num(grid.cols, (n) => put({ grid: { ...grid, cols: n } }), 1, 20)}
                    </label>
                  </>
                )}
                {radio(
                  'face',
                  grid.face,
                  [
                    { v: 'up', label: t('table.wiz.faceUp') },
                    { v: 'down', label: t('table.wiz.faceDown') }
                  ],
                  (v) => put({ grid: { ...grid, face: v } })
                )}
              </div>
            )}
          </fieldset>
          <fieldset>
            <legend>{t('table.wiz.leftover')}</legend>
            {radio(
              'leftover',
              comp.leftover ?? 'deck',
              [
                { v: 'deck', label: t('table.wiz.leftoverDeck') },
                { v: 'box', label: t('table.wiz.leftoverBox') },
                { v: 'split', label: t('table.wiz.leftoverSplit') }
              ],
              (v) => put({ leftover: v, ...(v === 'split' ? { split: comp.split ?? 3 } : {}) })
            )}
            {comp.leftover === 'split' && num(comp.split ?? 3, (n) => put({ split: n }), 2, 12)}
          </fieldset>
          <label className="table-wiz-check">
            <input
              type="checkbox"
              checked={!!comp.ordered}
              onChange={(e) => put({ ordered: e.target.checked })}
            />
            {t('table.wiz.ordered')}
          </label>
          {comp.leftover !== 'box' && (
            <>
              <label className="table-wiz-check">
                <input
                  type="checkbox"
                  checked={!!comp.discard || comp.empty === 'reshuffle'}
                  disabled={comp.empty === 'reshuffle'}
                  onChange={(e) => put({ discard: e.target.checked })}
                />
                {t('table.wiz.discard')}
              </label>
              <fieldset>
                <legend>{t('table.wiz.empty')}</legend>
                {radio(
                  'empty',
                  comp.empty ?? 'nothing',
                  [
                    { v: 'nothing', label: t('table.wiz.emptyNothing') },
                    { v: 'reshuffle', label: t('table.wiz.emptyReshuffle') },
                    { v: 'end', label: t('table.wiz.emptyEnd') }
                  ],
                  (v) => put({ empty: v })
                )}
              </fieldset>
            </>
          )}
        </>
      )}
    </>
  )
}

export default function TableWizard({
  sets,
  templates,
  project,
  onDone,
  onClose
}: {
  sets: LoadedSet[]
  templates: Template[]
  project: ProjectMeta
  /** Il testo del tavolo, da salvare */
  onDone(text: string): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const all = useMemo(() => wizardSets(sets, templates), [sets, templates])
  const [players, setPlayers] = useState({ min: 2, max: 4 })
  const [comps, setComps] = useState<WizardComp[]>(() => all.map(wizardDefaults))
  const [pieces, setPieces] = useState<WizardPieces[]>([])
  const [counters, setCounters] = useState<WizardCounter[]>([])
  const [flow, setFlow] = useState<WizardFlow | null>(() => wizardFlowDefaults())
  const [scores, setScores] = useState<WizardScore[]>([])
  /** -1 l'inizio, 0 la scelta dei componenti, poi uno per componente, i pezzi generici, la fine */
  const [step, setStep] = useState(-1)
  const chosen = comps.filter((c) => c.use)
  /** Le griglie posate su un tabellone, da controllare dopo */
  const onBoards = chosen.filter((c) => c.grid?.on && chosen.some((b) => b.set === c.grid!.on))
  const pages = chosen.length
  const piecesStep = pages + 1
  // la parte 2: turni, poi (se ci sono) fasi e ricette, poi i punteggi
  const turnsStep = pages + 2
  const phasesStep = flow ? pages + 3 : -10
  const recipesStep = flow ? pages + 4 : -10
  const scoresStep = flow ? pages + 5 : pages + 3
  const endStep = scoresStep + 1
  const kindLabel = (k: ComponentKind): string => t(`kind.${k}`)
  const kindsLabel = (k: ComponentKind): string => {
    if (k === 'die') return t('table.wiz.dice')
    const many = t(`kind.${k}.many`)
    return many.charAt(0).toUpperCase() + many.slice(1)
  }
  /** La griglia disegnata sul template di un tabellone (la prima riga del set), se c'è */
  const boardSpec = useCallback(
    (s: string): WizardBoardGrid | null => {
      const board = { kind: 'card', card: `${s}/1`, x: 0, y: 0, rotate: 0, label: '' } as SetupItem
      const g = boardGridSpec(board, sets, templates)
      return g && { x: g.x, y: g.y, rows: g.rows, cols: g.cols, gap: g.gap }
    },
    [sets, templates]
  )
  const text = useMemo(
    () =>
      wizardTable(
        { players, comps, pieces, counters, ...(flow ? { flow } : {}), scores },
        all,
        {
          common: t('table.wiz.areaCommon'),
          player: t('table.wiz.areaPlayer'),
          hand: t('table.hand'),
          discardsId: t('table.wiz.discardsId'),
          tableId: t('table.wiz.tableId'),
          discards: (s) => t('table.wiz.discardsLabel', { name: s }),
          reshuffle: (s) => t('table.wiz.autoReshuffle', { name: s }),
          endGame: (s) => t('table.wiz.autoEnd', { name: s }),
          round: t('table.wiz.roundName'),
          draw: (n, s) => t('table.wiz.autoDraw', { n, name: s }),
          refill: (s) => t('table.wiz.autoRefill', { name: s }),
          mustPlay: t('table.wiz.autoMustPlay'),
          mustPlayMessage: t('table.wiz.autoMustPlayMessage'),
          dealAll: (n, s) => t('table.wiz.autoDealAll', { n, name: s }),
          roll: (s) => t('table.wiz.autoRoll', { name: s }),
          reveal: (s) => t('table.wiz.autoReveal', { name: s }),
          advance: (m) =>
            m ? t('table.wiz.autoAdvanceIn', { name: m }) : t('table.wiz.autoAdvance'),
          endAt: (c, v) => t('table.wiz.autoEndAt', { name: c, n: v }),
          phase: (n) => t('table.wiz.phaseN', { n })
        },
        boardSpec
      ),
    [players, comps, pieces, counters, flow, scores, all, boardSpec, t]
  )
  const change = (c: WizardComp): void =>
    setComps((list) => list.map((x) => (x.set === c.set ? c : x)))
  const thumb = (s: WizardSet): React.JSX.Element => {
    const card = { set: s.name, row: 1 }
    return (
      <svg
        className="table-wiz-thumb"
        viewBox={`0 0 ${s.w} ${s.h}`}
        style={{ aspectRatio: `${s.w} / ${s.h}` }}
      >
        <TableFace
          card={card}
          faceUp
          w={s.w}
          h={s.h}
          sets={sets}
          templates={templates}
          project={project}
        />
      </svg>
    )
  }
  let body: React.JSX.Element
  if (step === -1)
    body = (
      <>
        <p>{t('table.wiz.intro')}</p>
        <label className="table-wiz-inline">
          {t('table.wiz.players')}
          <input
            type="number"
            className="table-wiz-num"
            min={1}
            max={12}
            value={players.min}
            onChange={(e) => {
              const n = Math.max(1, Math.min(12, Math.round(Number(e.target.value)) || 1))
              setPlayers((p) => ({ min: n, max: Math.max(n, p.max) }))
            }}
          />
          –
          <input
            type="number"
            className="table-wiz-num"
            min={1}
            max={12}
            value={players.max}
            onChange={(e) => {
              const n = Math.max(1, Math.min(12, Math.round(Number(e.target.value)) || 1))
              setPlayers((p) => ({ min: Math.min(n, p.min), max: n }))
            }}
          />
        </label>
        {!all.length && <p className="muted">{t('table.wiz.noSets')}</p>}
      </>
    )
  else if (step === 0)
    body = (
      <>
        <p className="muted">{t('table.wiz.pickHelp')}</p>
        {KIND_ORDER.filter((k) => all.some((s) => s.kind === k)).map((k) => (
          <section key={k} className="table-wiz-kind">
            <h3>{kindsLabel(k)}</h3>
            <div className="table-wiz-sets">
              {all
                .filter((s) => s.kind === k)
                .map((s) => {
                  const c = comps.find((x) => x.set === s.name)!
                  return (
                    <button
                      key={s.name}
                      type="button"
                      className={`table-wiz-set${c.use ? ' on' : ''}`}
                      aria-pressed={c.use}
                      onClick={() => change({ ...c, use: !c.use })}
                    >
                      {thumb(s)}
                      <span>{s.name}</span>
                      <span className="muted">
                        {c.use ? t('table.wiz.inGame') : t('table.wiz.notInGame')}
                      </span>
                    </button>
                  )
                })}
            </div>
          </section>
        ))}
      </>
    )
  else if (step <= pages) {
    const c = chosen[step - 1]
    const s = all.find((x) => x.name === c.set)!
    const boards = chosen
      .filter((x) => x.area === c.area && all.find((y) => y.name === x.set)?.kind === 'board')
      .map((x) => x.set)
    body = (
      <>
        <div className="table-wiz-head">
          {thumb(s)}
          <div>
            <h3>{s.name}</h3>
            <span className="muted">
              {kindLabel(s.kind)}
              {s.kind !== 'die' &&
                s.kind !== 'board' &&
                ` · ${t('table.wiz.copies', { n: s.rows.reduce((n, k) => n + k, 0) })}`}
            </span>
          </div>
        </div>
        <CompForm set={s} comp={c} boards={boards} boardSpec={boardSpec} onChange={change} />
      </>
    )
  } else if (step === piecesStep)
    body = (
      <>
        <p className="muted">{t('table.wiz.piecesHelp')}</p>
        {GENERIC_SHAPES.map((shape: GenericShape) => {
          const p = pieces.find((x) => x.shape === shape)
          const set = (q: Partial<WizardPieces> | null): void =>
            setPieces((list) => {
              const rest = list.filter((x) => x.shape !== shape)
              if (!q) return rest
              return [
                ...rest,
                { shape, count: 10, area: 'player', color: PIECE_COLORS[0], ...p, ...q }
              ]
            })
          return (
            <div key={shape} className="table-wiz-piece">
              <label className="table-wiz-check">
                <input
                  type="checkbox"
                  checked={!!p}
                  onChange={(e) => set(e.target.checked ? {} : null)}
                />
                {t(`table.shape.${shape}`)}
              </label>
              {p && (
                <>
                  <input
                    type="number"
                    className="table-wiz-num"
                    min={1}
                    max={200}
                    value={p.count}
                    onChange={(e) =>
                      set({
                        count: Math.max(1, Math.min(200, Math.round(Number(e.target.value)) || 1))
                      })
                    }
                  />
                  <select
                    value={p.area}
                    onChange={(e) => set({ area: e.target.value as WizardPieces['area'] })}
                  >
                    <option value="player">{t('table.wiz.piecesPlayer')}</option>
                    <option value="common">{t('table.wiz.whereCommon')}</option>
                  </select>
                  {p.area === 'common' && (
                    <input
                      type="color"
                      value={p.color ?? PIECE_COLORS[0]}
                      onChange={(e) => set({ color: e.target.value })}
                    />
                  )}
                </>
              )}
            </div>
          )
        })}
        <p className="muted">{t('table.wiz.countersHelp')}</p>
        {counters.map((c, i) => {
          const put = (q: Partial<WizardCounter>): void =>
            setCounters((list) => list.map((x, k) => (k === i ? { ...x, ...q } : x)))
          return (
            <div key={i} className="table-wiz-piece">
              <input
                type="text"
                value={c.name}
                placeholder={t('table.wiz.counterName')}
                aria-label={t('table.wiz.counterName')}
                onChange={(e) => put({ name: e.target.value })}
              />
              <input
                type="number"
                className="table-wiz-num"
                value={c.value}
                title={t('table.wiz.counterValue')}
                aria-label={t('table.wiz.counterValue')}
                onChange={(e) => put({ value: Math.round(Number(e.target.value)) || 0 })}
              />
              <select
                value={c.area}
                onChange={(e) => put({ area: e.target.value as WizardCounter['area'] })}
              >
                <option value="player">{t('table.wiz.counterPlayer')}</option>
                <option value="common">{t('table.wiz.whereCommon')}</option>
              </select>
              <button
                type="button"
                title={t('table.wiz.remove')}
                onClick={() => setCounters((list) => list.filter((_, k) => k !== i))}
              >
                ✕
              </button>
            </div>
          )
        })}
        <button
          type="button"
          className="table-wiz-add"
          onClick={() =>
            setCounters((list) => [
              ...list,
              { name: list.length ? '' : t('table.wiz.counterDefault'), value: 0, area: 'player' }
            ])
          }
        >
          + {t('table.wiz.addCounter')}
        </button>
      </>
    )
  else if (step === turnsStep) body = <TurnsForm flow={flow} onChange={setFlow} />
  else if (step === phasesStep && flow) body = <PhasesForm flow={flow} onChange={setFlow} />
  else if (step === recipesStep && flow) {
    const a = { players, comps, pieces, counters }
    body = (
      <RecipesForm
        flow={flow}
        decks={wizardDecks(a, all)}
        grids={wizardGrids(a, all)}
        dice={wizardDice(a, all)}
        counters={wizardCounters(a)}
        onChange={setFlow}
      />
    )
  } else if (step === scoresStep) {
    const cards = chosen
      .map((c) => all.find((x) => x.name === c.set))
      .filter((x): x is WizardSet => !!x && x.kind !== 'board' && x.kind !== 'die')
    const columns = [...new Set(cards.flatMap((x) => x.numbers ?? []))].filter((h) =>
      /^[\p{L}\p{N}_-]+$/u.test(h)
    )
    body = (
      <ScoresForm
        scores={scores}
        columns={columns}
        sets={cards.map((x) => x.name)}
        onChange={setScores}
      />
    )
  } else
    body = (
      <>
        <p>{t('table.wiz.endHelp')}</p>
        {onBoards.length > 0 && (
          <div className="table-wiz-check-box">
            <strong>{t('table.wiz.checkTitle')}</strong>
            {onBoards.map((c) => (
              <p key={c.set}>{t('table.wiz.checkGrid', { name: c.set, board: c.grid!.on! })}</p>
            ))}
            <details>
              <summary>{t('table.wiz.howTitle')}</summary>
              <ol>
                <li>{t('table.wiz.how1')}</li>
                <li>{t('table.wiz.how2')}</li>
                <li>{t('table.wiz.how3')}</li>
                <li>{t('table.wiz.how4')}</li>
              </ol>
            </details>
          </div>
        )}
        <pre className="table-wiz-code">{text}</pre>
      </>
    )
  const title =
    step === -1
      ? t('table.wiz.title')
      : step === 0
        ? t('table.wiz.pickTitle')
        : step <= pages
          ? t('table.wiz.compTitle', { n: step, of: pages })
          : step === piecesStep
            ? t('table.wiz.piecesTitle')
            : step === turnsStep
              ? t('table.wiz.turnsTitle')
              : step === phasesStep
                ? t('table.wiz.phasesTitle')
                : step === recipesStep
                  ? t('table.wiz.recipesTitle')
                  : step === scoresStep
                    ? t('table.wiz.scoresTitle')
                    : t('table.wiz.endTitle')
  return (
    <Dialog title={title} onClose={onClose} className="table-sim-backdrop table-wiz-backdrop">
      <div className="table-wiz">
        <div className="table-wiz-body">{body}</div>
        <div className="dialog-buttons">
          <button type="button" onClick={onClose}>
            {t('dialog.cancel')}
          </button>
          {step > -1 && (
            <button type="button" onClick={() => setStep((s) => s - 1)}>
              {t('table.wiz.back')}
            </button>
          )}
          {step < endStep ? (
            <button type="button" className="primary" onClick={() => setStep((s) => s + 1)}>
              {t('table.wiz.next')}
            </button>
          ) : (
            <button type="button" className="primary" onClick={() => onDone(text)}>
              {t('table.wiz.create')}
            </button>
          )}
        </div>
      </div>
    </Dialog>
  )
}
