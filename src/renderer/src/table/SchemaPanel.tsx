import { copiesColumn, isCopiesName } from '../../../shared/model/copies'
import { useState } from 'react'
import { useScreenVideos } from '../videoScreen'
import type { VideoSpot } from '../../../shared/videoSpots'
import type { LoadedSet } from '../../../shared/project'
import { setupLine } from '../../../shared/model/setup'
import {
  anyRule,
  genericRef,
  parseTableSchema,
  withRow,
  type CellFace,
  type CellRule,
  type HandOthers,
  type ItemExtra,
  type TableArea,
  type ElementKind,
  type TableQuestion,
  type TableSchema,
  type WhereOp
} from '../../../shared/tableSchema'
import { useI18n } from '../i18n/context'
import { NOTE_MIN, PIECE_COLOR_NAMES, PIECE_COLORS } from '../../../shared/table'
import { hexHeight, newSnapGrid, type SnapGrid } from '../../../shared/tableGrid'
import { draft, elementObject, emptyArea, removeElement, type ElementRef } from './schemaEdit'
import { parseWhenLine, validCondition, type TableVariant } from '../../../shared/tableVariants'
import { useOpenArea } from '../shell/openAreas'
import BotPanel from './BotPanel'
import FlowPanel from './FlowPanel'
import type { TableCardScore } from '../../../shared/tableCardScore'
import type { PreviewPoint } from './CardScoreAssistant'

/** Il colore del piano quando lo schema non ne dà uno */
export const DEFAULT_TABLE_COLOR = '#cbd9d1'

/** Le schede del pannello Modifica schema */
type PanelTab =
  'element' | 'areas' | 'summary' | 'turns' | 'autos' | 'scores' | 'questions' | 'bots' | 'table'

/**
 * Le schede in tre gruppi: il tavolo com'è fatto, le regole, i bot. Prima si sceglie il gruppo,
 * poi la scheda dentro il gruppo (i bot sono un gruppo da soli)
 */
const TAB_GROUPS = [
  { id: 'setup', tabs: ['element', 'areas', 'table'] },
  { id: 'rules', tabs: ['summary', 'turns', 'autos', 'scores', 'questions'] },
  { id: 'bots', tabs: ['bots'] }
] as const satisfies readonly { id: string; tabs: readonly PanelTab[] }[]
const groupOf = (tab: PanelTab): (typeof TAB_GROUPS)[number] =>
  TAB_GROUPS.find((g) => (g.tabs as readonly PanelTab[]).includes(tab))!

/** I video tutorial di ogni scheda del pannello (i bot non hanno ancora un video) */
const TAB_VIDEOS: Record<PanelTab, VideoSpot | null> = {
  element: 'prep.areas',
  areas: 'prep.areas',
  summary: 'prep.summary',
  turns: 'prep.turns',
  autos: 'prep.autos',
  scores: 'prep.scores',
  questions: null,
  bots: null,
  table: 'prep.table'
}

// Il pannello dell'editor dello schema del tavolo: il tavolo (giocatori, colore), le aree con le
// loro aree nascoste, e le proprietà dell'elemento scelto. Ogni modifica dà uno schema nuovo.

/** Come si scrive un pezzo nei campi: `cube:red` o `Set/2` */
const pieceText = (card: string): string => (card.startsWith('@') ? card.slice(1) : card)
/** Il pezzo scritto in un campo, come lo tiene lo schema */
const pieceRef = (text: string): string => genericRef(text.trim()) ?? withRow(text.trim())

/** Un campo di testo che cambia lo schema quando si esce o si preme Invio */
/** Le opzioni di un elemento che servono di rado: chiuse di base, aperte se le si è aperte l'ultima volta */
function More({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { t } = useI18n()
  const [open, setOpen] = useState(() => localStorage.getItem('stella.tableEditMore') === '1')
  return (
    <details
      className="table-edit-more"
      open={open}
      onToggle={(e) => {
        const now = (e.currentTarget as HTMLDetailsElement).open
        setOpen(now)
        localStorage.setItem('stella.tableEditMore', now ? '1' : '0')
      }}
    >
      <summary>{t('table.edit.more')}</summary>
      {children}
    </details>
  )
}

function Field({
  value,
  onCommit,
  placeholder,
  type = 'text',
  width
}: {
  value: string
  onCommit(v: string): void
  placeholder?: string
  type?: 'text' | 'number'
  width?: number
}): React.JSX.Element {
  return (
    <input
      key={value}
      type={type}
      defaultValue={value}
      placeholder={placeholder}
      style={width ? { width } : undefined}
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

/**
 * Un colore di zone e testi: il selettore e, se il colore è scelto, il pulsante che torna a quello
 * predefinito
 */
function PaintColor({
  label,
  value,
  fallback,
  onChange
}: {
  label: string
  value: string | undefined
  fallback: string
  onChange(v: string | undefined): void
}): React.JSX.Element {
  const { t } = useI18n()
  const hex = value && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback
  return (
    <label className="table-color">
      {label}
      <input type="color" value={hex} onChange={(e) => onChange(e.target.value)} />
      {value && <button onClick={() => onChange(undefined)}>{t('table.colorDefault')}</button>}
    </label>
  )
}

const SHAPES = ['pawn', 'meeple', 'cube', 'disc'] as const
const DICE = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'] as const
/** Il colore del giocatore dell'area, sostituito per ogni posto */
const SEAT_COLOR = '{color}'
/** La riga del set con il numero del posto */
const SEAT_ROW = '{seat}'

/**
 * La scelta di un colore: la tavolozza dei pezzi, il colore del giocatore (solo nelle aree dei
 * giocatori) e, se c'è, il colore scritto a mano; vuoto = quello predefinito
 */
function ColorChoice({
  value,
  seat,
  empty,
  onChange
}: {
  value: string
  /** L'elemento è in un'area di un giocatore: si può scegliere il suo colore */
  seat: boolean
  /** Il testo della scelta vuota; senza, il colore va sempre scelto */
  empty?: string
  onChange(v: string): void
}): React.JSX.Element {
  const { t } = useI18n()
  const known = PIECE_COLORS.includes(value) || value === SEAT_COLOR || (!value && empty)
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {empty !== undefined && <option value="">{empty}</option>}
      {(seat || value === SEAT_COLOR) && (
        <option value={SEAT_COLOR}>{t('table.edit.seatColor')}</option>
      )}
      {PIECE_COLORS.map((c) => (
        <option key={c} value={c}>
          {t(`table.color.${PIECE_COLOR_NAMES[c]}` as 'table.color.red')}
        </option>
      ))}
      {!known && <option value={value}>{value || '—'}</option>}
    </select>
  )
}

/**
 * La scelta di un pezzo: un pezzo generico con il suo colore o una carta di un set; il campo di
 * testo accetta anche un riferimento scritto a mano (`biglietti/valore=2`). In un'area di un
 * giocatore si possono scegliere il suo colore e la riga con il suo numero.
 */
function PiecePicker({
  value,
  names,
  seat = false,
  only,
  onChange
}: {
  /** Come lo tiene lo schema: `@cube:red` o `Set/2` */
  value: string
  /** Le carte di ogni set, per riga (da 1) */
  names: Record<string, string[]>
  seat?: boolean
  /** Solo pezzi generici o solo carte */
  only?: 'shapes' | 'cards'
  onChange(v: string): void
}): React.JSX.Element {
  const { t } = useI18n()
  const g = value.startsWith('@') ? value.slice(1).split(':') : null
  const m = !g ? /^(.+?)\/(\d+|\{seat\})$/.exec(value) : null
  const set = g ? '' : decodeURIComponent((m?.[1] ?? value.split('/')[0]) || '')
  const row = m ? m[2] : ''
  const source = g ? `@${g[0]}` : set
  const color = g?.slice(1).join(':') ?? ''
  const enc = (x: string): string => x.replace(/%/g, '%25').replace(/ /g, '%20')
  const shapes = only !== 'cards'
  const cards = only !== 'shapes'
  return (
    <div className="table-edit-picker">
      <select
        value={source}
        onChange={(e) => {
          const v = e.target.value
          if (v.startsWith('@')) onChange(`${v}:${color || (seat ? SEAT_COLOR : PIECE_COLORS[0])}`)
          else onChange(`${enc(v)}/1`)
        }}
      >
        {!SHAPES.some((x) => `@${x}` === source) && !names[source] && (
          <option value={source}>{source || '—'}</option>
        )}
        {shapes &&
          SHAPES.map((x) => (
            <option key={x} value={`@${x}`}>
              {t(`table.shape.${x}`)}
            </option>
          ))}
        {cards &&
          Object.keys(names).map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
      </select>
      {g && <ColorChoice value={color} seat={seat} onChange={(c) => onChange(`@${g[0]}:${c}`)} />}
      {!g && names[set] && (
        <select value={row} onChange={(e) => onChange(`${enc(set)}/${e.target.value}`)}>
          {!row && <option value="">{value.split('/').slice(1).join('/') || '—'}</option>}
          {(seat || row === SEAT_ROW) && (
            <option value={SEAT_ROW}>{t('table.edit.seatRow')}</option>
          )}
          {names[set].map((n, k) => (
            <option key={k} value={String(k + 1)}>
              {k + 1} · {n}
            </option>
          ))}
        </select>
      )}
    </div>
  )
}

/** La griglia dell'area scelta (●): quadrati o esagoni, misure, aggancio, linee */
function GridEditor({
  grid,
  seat,
  onChange
}: {
  grid: SnapGrid | undefined
  seat: boolean
  onChange(g: SnapGrid | null): void
}): React.JSX.Element {
  const { t } = useI18n()
  const set = (f: (g: SnapGrid) => void): void => {
    if (!grid) return
    const g = { ...grid }
    f(g)
    onChange(g)
  }
  const shape = !grid?.hex ? 'square' : grid.flat ? 'flat' : 'hex'
  return (
    <>
      <h5>{t('table.grid.title')}</h5>
      <label className="table-edit-check">
        <input
          type="checkbox"
          checked={!!grid}
          onChange={(e) => onChange(e.target.checked ? newSnapGrid() : null)}
        />
        {t('table.grid.on')}
      </label>
      {grid && (
        <>
          <label>
            {t('table.grid.shape')}
            <select
              value={shape}
              onChange={(e) =>
                set((g) => {
                  const v = e.target.value
                  const was = g.hex
                  g.hex = v !== 'square'
                  g.flat = v === 'flat'
                  // da quadrati a esagoni e viceversa la casella resta regolare
                  if (g.hex !== was) g.h = g.hex ? hexHeight(g.w) : g.w
                })
              }
            >
              <option value="square">{t('table.grid.square')}</option>
              <option value="hex">{t('table.grid.hex')}</option>
              <option value="flat">{t('table.grid.hexFlat')}</option>
            </select>
          </label>
          <label>
            {t('table.grid.size')}
            <Field
              type="number"
              width={64}
              value={String(grid.w)}
              onCommit={(v) =>
                Number(v) >= 2 &&
                set((g) => {
                  const regular = g.hex ? g.h === hexHeight(g.w) : g.h === g.w
                  g.w = Number(v)
                  if (regular) g.h = g.hex ? hexHeight(g.w) : g.w
                })
              }
            />
            <Field
              type="number"
              width={64}
              value={String(grid.h)}
              onCommit={(v) => Number(v) >= 2 && set((g) => (g.h = Number(v)))}
            />
          </label>
          <label>
            {t('table.grid.offset')}
            <Field
              type="number"
              width={64}
              value={String(grid.ox)}
              onCommit={(v) => !isNaN(Number(v)) && set((g) => (g.ox = Number(v)))}
            />
            <Field
              type="number"
              width={64}
              value={String(grid.oy)}
              onCommit={(v) => !isNaN(Number(v)) && set((g) => (g.oy = Number(v)))}
            />
          </label>
          <label>
            {t('table.grid.snap')}
            <select
              value={grid.snap}
              onChange={(e) => set((g) => (g.snap = e.target.value as SnapGrid['snap']))}
            >
              <option value="center">{t('table.grid.center')}</option>
              <option value="lines">{t('table.grid.lines')}</option>
              <option value="both">{t('table.grid.both')}</option>
            </select>
          </label>
          <label className="table-edit-check">
            <input
              type="checkbox"
              checked={grid.show}
              onChange={(e) => set((g) => (g.show = e.target.checked))}
            />
            {t('table.grid.show')}
          </label>
          {grid.show && (
            <label>
              {t('table.edit.color')}
              <ColorChoice
                value={grid.color ?? ''}
                seat={seat}
                empty={t('table.edit.defaultColor')}
                onChange={(c) =>
                  set((g) => {
                    if (c) g.color = c
                    else delete g.color
                  })
                }
              />
            </label>
          )}
          <p className="muted table-help">{t('table.grid.help')}</p>
        </>
      )}
    </>
  )
}

type CondTerm =
  | { kind: 'players'; cmp: string; value: number }
  | { kind: 'switch'; name: string; on: boolean }
  | { kind: 'option'; variant: string; option: string; on: boolean }
const CMP_SHOWN: [string, string][] = [
  ['=', '='],
  ['!=', '≠'],
  ['<', '<'],
  ['>', '>'],
  ['<=', '≤'],
  ['>=', '≥']
]

/** Le parti di una condizione «Solo se…», lette secondo le varianti del tavolo */
function condTerms(cond: string, variants: TableVariant[]): CondTerm[] | null {
  if (!cond.trim()) return []
  const w = parseWhenLine(`when ${cond.trim()}`)
  if (!w) return null
  const named = (name: string, on: boolean): CondTerm => {
    const v = variants.find((x) => x.options.includes(name))
    return v ? { kind: 'option', variant: v.name, option: name, on } : { kind: 'switch', name, on }
  }
  return [
    ...(w.players ?? []).map((p): CondTerm => ({ kind: 'players', cmp: p.cmp, value: p.value })),
    ...w.on.map((n) => named(n, true)),
    ...w.off.map((n) => named(n, false))
  ]
}

const termText = (x: CondTerm): string =>
  x.kind === 'players'
    ? `players ${x.cmp} ${x.value}`
    : `${x.on ? '' : 'not '}${JSON.stringify(x.kind === 'switch' ? x.name : x.option)}`

/**
 * «Solo se…» a voci: si aggiunge una condizione scegliendo «Giocatori ?» o una variante («Scopone
 * ?»), poi la si imposta; più condizioni valgono tutte insieme
 */
function ConditionEditor({
  value,
  variants,
  players,
  onChange
}: {
  value: string
  variants: TableVariant[]
  players: { min: number; max: number }
  onChange(v: string): void
}): React.JSX.Element {
  const { t } = useI18n()
  const terms = condTerms(value, variants)
  const write = (next: CondTerm[]): void => onChange(next.map(termText).join(' '))
  const change = (i: number, x: CondTerm): void =>
    write((terms ?? []).map((y, k) => (k === i ? x : y)))
  const add = (what: string): void => {
    if (!terms) return
    if (what === 'players')
      return write([...terms, { kind: 'players', cmp: '=', value: players.min }])
    const v = variants.find((x) => x.name === what)
    if (!v) return
    write([
      ...terms,
      v.options.length
        ? { kind: 'option', variant: v.name, option: v.options[0], on: true }
        : { kind: 'switch', name: v.name, on: true }
    ])
  }
  return (
    <div className="table-cond">
      {terms === null && <span className="table-score-error">{value}</span>}
      {terms?.length === 0 && <span className="muted">{t('table.variants.always')}</span>}
      {terms?.map((x, i) => (
        <div key={i} className="table-cond-row">
          {x.kind === 'players' ? (
            <>
              <span>{t('table.variants.players')}</span>
              <select value={x.cmp} onChange={(e) => change(i, { ...x, cmp: e.target.value })}>
                {CMP_SHOWN.map(([c, shown]) => (
                  <option key={c} value={c}>
                    {shown}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={12}
                value={x.value}
                style={{ width: 52 }}
                onKeyDown={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const n = Math.floor(Number(e.target.value))
                  if (n >= 1 && n <= 12) change(i, { ...x, value: n })
                }}
              />
            </>
          ) : x.kind === 'switch' ? (
            <>
              <span>{x.name}</span>
              <select
                value={x.on ? 'on' : 'off'}
                onChange={(e) => change(i, { ...x, on: e.target.value === 'on' })}
              >
                <option value="on">{t('table.variants.isOn')}</option>
                <option value="off">{t('table.variants.isOff')}</option>
              </select>
            </>
          ) : (
            <>
              <span>{x.variant}</span>
              <select
                value={x.on ? 'on' : 'off'}
                onChange={(e) => change(i, { ...x, on: e.target.value === 'on' })}
              >
                <option value="on">{t('table.variants.is')}</option>
                <option value="off">{t('table.variants.isNot')}</option>
              </select>
              <select
                value={x.option}
                onChange={(e) => change(i, { ...x, option: e.target.value })}
              >
                {(variants.find((v) => v.name === x.variant)?.options ?? [x.option]).map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </>
          )}
          <button
            className="table-cond-remove"
            title={t('table.variants.removeCond')}
            onClick={() => write((terms ?? []).filter((_, k) => k !== i))}
          >
            ✕
          </button>
        </div>
      ))}
      {terms !== null && (
        <select
          className="table-cond-add"
          value=""
          onChange={(e) => e.target.value && add(e.target.value)}
        >
          <option value="">{t('table.variants.addCond')}</option>
          {players.max > players.min && (
            <option value="players">{t('table.variants.players')} ?</option>
          )}
          {variants.map((v) => (
            <option key={v.name} value={v.name}>
              {v.name} ?
            </option>
          ))}
        </select>
      )}
    </div>
  )
}

/** Le regole di una casella o di un punto di aggancio */
function RuleEditor({
  rule,
  sets,
  cells = false,
  onChange
}: {
  rule: CellRule
  sets: string[]
  /** Caselle di una griglia: si può renderle scrivibili */
  cells?: boolean
  onChange(r: CellRule): void
}): React.JSX.Element {
  const { t } = useI18n()
  const mode = typeof rule.accepts === 'string' ? rule.accepts : 'sets'
  return (
    <div className="table-edit-rule">
      <label>
        {t('table.edit.accepts')}
        <select
          value={mode}
          onChange={(e) =>
            onChange({
              ...rule,
              accepts:
                e.target.value === 'sets' ? sets.slice(0, 1) : (e.target.value as 'any' | 'none')
            })
          }
        >
          <option value="any">{t('table.edit.acceptsAny')}</option>
          <option value="none">{t('table.edit.acceptsNone')}</option>
          <option value="sets">{t('table.edit.acceptsSets')}</option>
        </select>
      </label>
      {typeof rule.accepts !== 'string' && (
        <div className="table-edit-sets">
          {sets.map((s) => {
            const list = rule.accepts as string[]
            return (
              <label key={s} className="table-edit-check">
                <input
                  type="checkbox"
                  checked={list.includes(s)}
                  onChange={(e) => {
                    const next = e.target.checked ? [...list, s] : list.filter((x) => x !== s)
                    onChange({ ...rule, accepts: next.length ? next : 'any' })
                  }}
                />
                {s}
              </label>
            )
          })}
        </div>
      )}
      <label>
        {t('table.edit.face')}
        <select
          value={rule.face}
          onChange={(e) => onChange({ ...rule, face: e.target.value as CellFace })}
        >
          <option value="any">{t('table.edit.faceAny')}</option>
          <option value="up">{t('table.edit.faceUp')}</option>
          <option value="down">{t('table.edit.faceDown')}</option>
        </select>
      </label>
      <label className="table-edit-check">
        <input
          type="checkbox"
          checked={rule.locked}
          onChange={(e) => onChange({ ...rule, locked: e.target.checked })}
        />
        {t('table.edit.locked')}
      </label>
      {cells && (
        <label className="table-edit-check" title={t('table.edit.writeHint')}>
          <input
            type="checkbox"
            checked={!!rule.write}
            onChange={(e) => {
              const next = { ...rule }
              if (e.target.checked) next.write = true
              else delete next.write
              onChange(next)
            }}
          />
          {t('table.edit.write')}
        </label>
      )}
      <label>
        {t('table.edit.tags')}
        <Field
          value={rule.tags.join(', ')}
          onCommit={(v) =>
            onChange({
              ...rule,
              tags: v
                .split(',')
                .map((x) => x.trim())
                .filter(Boolean)
            })
          }
        />
      </label>
    </div>
  )
}

export default function SchemaPanel({
  schema,
  area,
  selected,
  cells,
  sets,
  fields = {},
  setTemplates = {},
  cardPreview,
  names,
  onChange,
  onArea,
  onSelect,
  onCells,
  bots,
  boardGrid
}: {
  schema: TableSchema
  /** L'area dove vanno gli elementi nuovi */
  area: number
  selected: ElementRef | null
  /** Le caselle scelte della griglia scelta, da 0 */
  cells: { row: number; col: number }[]
  sets: LoadedSet[]
  /** I campi calcolati (livelli del template) di ogni set, per `where=` */
  fields?: Record<string, string[]>
  /** I template di ogni set (il suo e i derivati scelti dalle righe), per l'assistente dei punti */
  setTemplates?: Record<string, string[]>
  /** I punti che una riga `card score` darebbe adesso */
  cardPreview?(cs: TableCardScore): PreviewPoint[]
  /** Le carte di ogni set, per riga, per scegliere i pezzi */
  names: Record<string, string[]>
  onChange(s: TableSchema): void
  onArea(i: number): void
  onSelect(r: ElementRef | null): void
  onCells(c: { row: number; col: number }[]): void
  /**
   * La griglia disegnata sul componente con quel nome nell'area, come griglia del tavolo (per
   * `grid … on=@nome`), o null se non ne ha una regolare
   */
  boardGrid?(
    area: number,
    item: string
  ): { x: number; y: number; rows: number; cols: number; w: number; h: number; gap: number } | null
  /** I profili dei bot del progetto, per la scheda Bot */
  bots?: {
    table: string
    list: { name: string; text: string }[]
    onSave(name: string, text: string, oldName?: string): Promise<void>
    onDelete(name: string): Promise<void>
    /** Il profilo da mostrare all'apertura (da Gestisci il progetto) */
    initial?: string
  }
}): React.JSX.Element {
  const { t } = useI18n()
  const setNames = sets.map((s) => s.name)
  const [lineError, setLineError] = useState(false)
  /** La scheda del pannello: una parte alla volta */
  const [tab, setTab] = useState<PanelTab>(() => (bots?.initial ? 'bots' : 'element'))
  const [moreGroups, setMoreGroups] = useOpenArea('tableRules')
  /** L'ultima scheda aperta di ogni gruppo */
  const [lastInGroup, setLastInGroup] = useState<Record<string, PanelTab>>({})
  if (lastInGroup[groupOf(tab).id] !== tab)
    setLastInGroup((m) => ({ ...m, [groupOf(tab).id]: tab }))
  useScreenVideos(TAB_VIDEOS[tab], 1)
  // un elemento scelto sul tavolo porta alla sua scheda
  const [seenSel, setSeenSel] = useState(selected)
  if (seenSel !== selected) {
    setSeenSel(selected)
    if (selected) setTab('element')
  }
  /** Cambia una copia dello schema */
  const edit = (f: (d: TableSchema) => void): void => {
    const d = draft(schema)
    f(d)
    onChange(d)
  }
  const el = selected && schema.areas[selected.area]
  // tutti i mazzi con nome, per i fill
  const deckNames = [
    ...new Set(schema.areas.flatMap((x) => x.setup.items.map((it) => it.name ?? '')))
  ].filter(
    (n) =>
      n && schema.areas.some((x) => x.setup.items.some((it) => it.kind === 'deck' && it.name === n))
  )

  /** Nel menu un mazzo si riconosce dall'etichetta e dal set, oltre che dal nome */
  const deckLabel = (n: string): string => {
    for (const x of schema.areas)
      for (const it of x.setup.items)
        if (it.kind === 'deck' && it.name === n) {
          const set = setOf(it.card)
          return [n, it.label, set !== n ? set : ''].filter(Boolean).join(' · ')
        }
    return n
  }
  /** Il set di un riferimento a una carta (`Set/2?side=back`) */
  const setOf = (card: string): string => decodeURIComponent(card.split(/[/?]/)[0])
  /** C'è già un mazzo dello stesso set prima di questo: prende lui tutte le carte */
  const sharedDeck = (card: string, ai: number, i: number): boolean =>
    schema.areas.some((x, k) =>
      x.setup.items.some(
        (it, j) =>
          it.kind === 'deck' &&
          (k < ai || (k === ai && j < i)) &&
          setOf(it.card) === setOf(card) &&
          !x.extras[j]?.where &&
          !x.extras[j]?.each
      )
    )
  /** Le colonne del foglio e i campi calcolati di un set, per `where=` */
  const columnsOf = (set: string): string[] => {
    const cols = (sets.find((x) => x.name === set)?.data?.headers ?? []).filter((h) => h.trim())
    const low = new Set(cols.map((c) => c.toLowerCase()))
    return [...cols, ...(fields[set] ?? []).filter((f) => !low.has(f.toLowerCase()))]
  }
  /**
   * Come un mazzo in un'area del giocatore dà le carte a ogni posto: tutto al primo (come prima),
   * una copia intera a testa (`each`), un set per posto (`{seat:A|B}`) o le righe col suo numero
   * (`where=colonna={seat}`)
   */
  const perPlayer = (card: string, extra: ItemExtra, ai: number, i: number): React.ReactNode => {
    const side = /[?&]side=back/.test(card) ? '?side=back' : ''
    const path = card.replace(/[?&]side=(back|front)/, '')
    const list = /^\{seat:([^{}]*)\}(?:\/(\d+))?$/.exec(path)
    const mode = list
      ? 'list'
      : extra.each
        ? 'each'
        : extra.where?.value === '{seat}'
          ? 'rows'
          : 'first'
    const entries = list ? list[1].split('|').map((x) => decodeURIComponent(x.trim())) : []
    const base = list ? entries.find(Boolean) || setNames[0] || '' : setOf(card)
    const enc = (x: string): string => x.replace(/%/g, '%25').replace(/ /g, '%20')
    const listCard = (names: string[]): string =>
      `{seat:${names.map(enc).join('|')}}/${list?.[2] ?? '1'}${side}`
    const setDeck = (f: (target: { card: string }, x: ItemExtra) => void): void =>
      edit((d) => {
        const target = d.areas[ai].setup.items[i]
        if (target.kind !== 'deck') return
        const x = { ...(d.areas[ai].extras[i] ?? {}) }
        f(target, x)
        d.areas[ai].extras[i] = x
      })
    const choose = (m: string): void =>
      setDeck((target, x) => {
        // si parte sempre da un mazzo del solo set, senza le altre scelte per giocatore
        target.card = `${enc(base)}/1${side}`
        delete x.each
        if (x.where?.value === '{seat}') delete x.where
        if (m === 'each') x.each = true
        if (m === 'list')
          target.card = listCard(Array.from({ length: schema.players.max }, () => base))
        if (m === 'rows') {
          const cols = columnsOf(base)
          const col =
            cols.find((c) => /^(giocatore|player|seat|posto)$/i.test(c)) ?? cols[0] ?? 'Player'
          x.where = { column: col, value: '{seat}' }
        }
      })
    const seats = Math.max(schema.players.max, entries.length)
    return (
      <div className="table-edit-perplayer">
        <label>
          {t('table.edit.perPlayer')}
          <select value={mode} onChange={(e) => choose(e.target.value)}>
            {(['first', 'each', 'list', 'rows'] as const).map((m) => (
              <option key={m} value={m}>
                {t(`table.edit.perPlayer.${m}`)}
              </option>
            ))}
          </select>
        </label>
        {mode === 'list' &&
          Array.from({ length: seats }, (_, k) => (
            <label key={k}>
              {t('table.seat', { n: k + 1 })}
              <select
                value={entries[k] ?? ''}
                onChange={(e) =>
                  setDeck((target) => {
                    const now = Array.from({ length: seats }, (_, j) => entries[j] ?? '')
                    now[k] = e.target.value
                    target.card = listCard(now)
                  })
                }
              >
                <option value="">{t('table.edit.perPlayer.nothing')}</option>
                {[...new Set([...setNames, ...entries.filter(Boolean)])].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          ))}
        {mode === 'rows' && (
          <label>
            {t('table.edit.perPlayer.column')}
            <select
              value={extra.where?.column ?? ''}
              onChange={(e) =>
                setDeck((_, x) => (x.where = { column: e.target.value, value: '{seat}' }))
              }
            >
              {[...new Set([...columnsOf(base), extra.where?.column ?? ''])]
                .filter(Boolean)
                .map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
            </select>
          </label>
        )}
        <p className="muted table-help">
          {mode === 'first' && sharedDeck(card, ai, i)
            ? t('table.edit.sharedDeck')
            : t(`table.edit.perPlayer.${mode}Hint`)}
        </p>
      </div>
    )
  }
  /** «Solo se…»: in che caso delle varianti vale un elemento (o un'area nascosta) */
  const onlyIfField = (ai: number, kind: ElementKind, index: number): React.ReactNode => {
    const obj = schema.areas[ai] ? elementObject(schema.areas[ai], kind, index) : undefined
    if (!obj) return null
    const now = obj.onlyIf ?? ''
    const set = (v: string): void => {
      if (!validCondition(v)) return
      edit((d) => {
        const o = elementObject(d.areas[ai], kind, index)
        if (o) o.onlyIf = v.trim() || null
      })
    }
    const { min, max } = schema.players
    if (max <= min && !schema.variants?.length && !now) return null
    return (
      <div className="table-only-if" title={t('table.variants.onlyIfHint')}>
        <span>{t('table.variants.onlyIf')}</span>
        <ConditionEditor
          value={now}
          variants={schema.variants ?? []}
          players={schema.players}
          onChange={set}
        />
        <Field value={now} placeholder='players >= 3 "Expert"' onCommit={set} />
      </div>
    )
  }
  /** Le domande di fine partita: una riga ciascuna, con il tipo di risposta */
  const questions = schema.questions ?? []
  // le risposte per email: la casella si accende prima che ci sia un indirizzo valido da salvare
  const [mailOn, setMailOn] = useState(false)
  const answersMail = !!schema.answersEmail || mailOn
  const editQ = (i: number, f: (q: TableQuestion) => void): void =>
    edit((d) => {
      const q = d.questions?.[i]
      if (q) f(q)
    })
  const moveQ = (i: number, by: number): void =>
    edit((d) => {
      const list = d.questions ?? []
      const j = i + by
      if (j < 0 || j >= list.length) return
      ;[list[i], list[j]] = [list[j], list[i]]
    })
  const questionsPart = (
    <section className="table-edit-section table-questions">
      {questions.map((q, i) => (
        <div key={i} className="table-question">
          <div className="table-question-head">
            <span className="muted">{i + 1}.</span>
            <Field
              value={q.text}
              placeholder={t('table.question.textPlaceholder')}
              onCommit={(v) => v.trim() && editQ(i, (x) => (x.text = v.trim()))}
            />
            <button
              className="small-btn"
              disabled={i === 0}
              title={t('table.question.up')}
              onClick={() => moveQ(i, -1)}
            >
              ↑
            </button>
            <button
              className="small-btn"
              disabled={i === questions.length - 1}
              title={t('table.question.down')}
              onClick={() => moveQ(i, 1)}
            >
              ↓
            </button>
            <button
              className="small-btn"
              title={t('table.question.remove')}
              onClick={() =>
                edit((d) => {
                  d.questions?.splice(i, 1)
                  if (!d.questions?.length) delete d.questions
                })
              }
            >
              ✕
            </button>
          </div>
          <div className="table-question-kind">
            <select
              value={q.kind}
              aria-label={t('table.question.kind')}
              onChange={(e) => {
                const kind = e.target.value as TableQuestion['kind']
                editQ(i, (x) => {
                  x.kind = kind
                  delete x.min
                  delete x.max
                  delete x.options
                  if (kind === 'scale') {
                    x.min = 1
                    x.max = 5
                  }
                  if (kind === 'choice')
                    x.options = [t('table.question.optionYes'), t('table.question.optionNo')]
                })
              }}
            >
              <option value="scale">{t('table.question.scale')}</option>
              <option value="choice">{t('table.question.choice')}</option>
              <option value="text">{t('table.question.text')}</option>
            </select>
            {q.kind === 'scale' && (
              <>
                <Field
                  type="number"
                  width={56}
                  value={String(q.min ?? 1)}
                  onCommit={(v) => {
                    const n = Math.round(Number(v))
                    if (Number.isFinite(n) && n < (q.max ?? 5)) editQ(i, (x) => (x.min = n))
                  }}
                />
                <span className="muted">–</span>
                <Field
                  type="number"
                  width={56}
                  value={String(q.max ?? 5)}
                  onCommit={(v) => {
                    const n = Math.round(Number(v))
                    if (Number.isFinite(n) && n > (q.min ?? 1) && n - (q.min ?? 1) <= 20)
                      editQ(i, (x) => (x.max = n))
                  }}
                />
              </>
            )}
            {q.kind === 'choice' && (
              <Field
                value={(q.options ?? []).join(' | ')}
                placeholder={t('table.question.optionsPlaceholder')}
                onCommit={(v) => {
                  const opts = v
                    .split('|')
                    .map((o) => o.trim())
                    .filter(Boolean)
                  if (opts.length >= 2) editQ(i, (x) => (x.options = opts))
                }}
              />
            )}
          </div>
        </div>
      ))}
      <div>
        <button
          onClick={() =>
            edit((d) =>
              (d.questions ??= []).push({
                text: t('table.question.newText'),
                kind: 'scale',
                min: 1,
                max: 5
              })
            )
          }
        >
          {t('table.question.add')}
        </button>
        {questions.length === 0 && (
          <button
            title={t('table.question.basicHint')}
            onClick={() =>
              edit((d) => {
                d.questions = [
                  { text: t('table.question.basicFun'), kind: 'scale', min: 1, max: 5 },
                  {
                    text: t('table.question.basicLength'),
                    kind: 'choice',
                    options: [
                      t('table.question.basicLengthOk'),
                      t('table.question.basicLengthShort'),
                      t('table.question.basicLengthLong')
                    ]
                  },
                  { text: t('table.question.basicChange'), kind: 'text' }
                ]
              })
            }
          >
            {t('table.question.basic')}
          </button>
        )}
      </div>
      {questions.length > 0 && (
        <div className="table-question-mail">
          <label title={t('table.question.mailHint')}>
            <input
              type="checkbox"
              checked={answersMail}
              onChange={(e) => {
                setMailOn(e.target.checked)
                if (!e.target.checked) edit((d) => delete d.answersEmail)
                else {
                  const known = localStorage.getItem('feedback.email') ?? ''
                  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(known))
                    edit((d) => (d.answersEmail = known))
                }
              }}
            />
            {t('table.question.mail')}
          </label>
          {answersMail && (
            <Field
              value={schema.answersEmail ?? ''}
              placeholder={t('questionnaire.emailPlaceholder')}
              onCommit={(v) => {
                const mail = v.trim()
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return
                localStorage.setItem('feedback.email', mail)
                edit((d) => (d.answersEmail = mail))
              }}
            />
          )}
        </div>
      )}
    </section>
  )
  const tablePart = (
    <section className="table-edit-section">
      <h4>{t('table.edit.table')}</h4>
      <label className="table-color" title={t('table.colorHint')}>
        {t('table.color')}
        <input
          type="color"
          value={schema.color ?? DEFAULT_TABLE_COLOR}
          onChange={(e) => {
            const v = e.target.value
            edit((d) => (d.color = v))
          }}
        />
        {schema.color && (
          <button onClick={() => edit((d) => delete d.color)}>{t('table.colorDefault')}</button>
        )}
      </label>
      <label title={t('table.rotationHint')}>
        {t('table.rotation')}
        <select
          value={schema.rotation ?? 90}
          onChange={(e) => {
            const n = Number(e.target.value)
            edit((d) => {
              if (n === 90) delete d.rotation
              else d.rotation = n
            })
          }}
        >
          {[...new Set([90, 60, 45, 30, 15, schema.rotation ?? 90])]
            .sort((x, y) => y - x)
            .map((n) => (
              <option key={n} value={n}>
                {n}°
              </option>
            ))}
        </select>
      </label>
      <label>
        {t('table.edit.players')}
        <Field
          type="number"
          width={52}
          value={String(schema.players.min)}
          onCommit={(v) =>
            edit((d) => {
              const n = Math.max(1, Math.min(12, Math.floor(Number(v)) || 1))
              d.players = { min: n, max: Math.max(n, d.players.max) }
            })
          }
        />
        {t('table.edit.to')}
        <Field
          type="number"
          width={52}
          value={String(schema.players.max)}
          onCommit={(v) =>
            edit((d) => {
              const n = Math.max(1, Math.min(12, Math.floor(Number(v)) || 1))
              d.players = { min: Math.min(n, d.players.min), max: n }
            })
          }
        />
      </label>
      <h4>{t('table.variants.title')}</h4>
      <p className="muted table-help">{t('table.variants.help')}</p>
      {(schema.variants ?? []).map((v, k) => {
        const setVariant = (f: (x: TableVariant) => void): void =>
          edit((d) => {
            const list = d.variants ?? []
            const x = list[k]
            if (!x) return
            if (x.was === undefined) {
              x.was = x.name
              x.wasOptions = [...x.options]
            }
            f(x)
            d.variants = list
          })
        return (
          <div key={k} className="table-variant-row">
            <Field
              value={v.name}
              placeholder={t('table.variants.name')}
              onCommit={(val) => val.trim() && setVariant((x) => (x.name = val.trim()))}
            />
            <Field
              value={v.options.join(', ')}
              placeholder={t('table.variants.options')}
              onCommit={(val) =>
                setVariant((x) => {
                  const list = val
                    .split(',')
                    .map((o) => o.trim())
                    .filter(Boolean)
                  x.options = list.length > 1 ? list : []
                })
              }
            />
            {schema.players.max > schema.players.min && (
              <select
                value={v.when ?? ''}
                title={t('table.variants.whenHint')}
                onChange={(e) =>
                  setVariant((x) => {
                    if (e.target.value) x.when = e.target.value
                    else delete x.when
                  })
                }
              >
                <option value="">{t('table.variants.anyPlayers')}</option>
                {[
                  ...Array.from(
                    { length: schema.players.max - schema.players.min + 1 },
                    (_, k) => `players = ${schema.players.min + k}`
                  ),
                  ...Array.from(
                    { length: schema.players.max - schema.players.min },
                    (_, k) => `players >= ${schema.players.min + k + 1}`
                  ),
                  ...(v.when && !/^players (=|>=) \d+$/.test(v.when) ? [v.when] : [])
                ].map((o) => (
                  <option key={o} value={o}>
                    {t('table.variants.onlyWith', { cond: o.replace(/^players\s*/, '') })}
                  </option>
                ))}
              </select>
            )}
            <button
              className="danger"
              title={t('table.variants.remove')}
              onClick={() =>
                edit((d) => (d.variants = (d.variants ?? []).filter((_, i) => i !== k)))
              }
            >
              ✕
            </button>
          </div>
        )
      })}
      <button
        onClick={() =>
          edit((d) => {
            const list = d.variants ?? []
            let n = list.length + 1
            while (list.some((x) => x.name === t('table.variants.newName', { n }))) n++
            d.variants = [...list, { name: t('table.variants.newName', { n }), options: [] }]
          })
        }
      >
        + {t('table.variants.add')}
      </button>
    </section>
  )

  /** Le aree che mostrano le loro mani: quelle dei giocatori e ogni altra che ne ha */
  const handAreas = schema.areas.flatMap((x, i) =>
    x.kind !== 'common' || x.hands.length ? [i] : []
  )
  const areasPart = (
    <section className="table-edit-section">
      <h4>{t('table.edit.areas')}</h4>
      {schema.areas.map((x, i) => (
        <div key={i} className={`table-edit-area${i === area ? ' active' : ''}`}>
          <button className="table-edit-pick" onClick={() => onArea(i)}>
            {i === area ? '●' : '○'}
          </button>
          <select
            value={x.kind === 'private' && x.hideOwner ? 'private-owner' : x.kind}
            onChange={(e) =>
              edit((d) => {
                const v = e.target.value
                d.areas[i].kind = (v === 'private-owner' ? 'private' : v) as TableArea['kind']
                if (v === 'private-owner') d.areas[i].hideOwner = true
                else delete d.areas[i].hideOwner
              })
            }
          >
            <option value="common">{t('table.edit.common')}</option>
            <option value="player">{t('table.edit.player')}</option>
            <option value="private">{t('table.edit.privateOwner')}</option>
            <option value="private-owner">{t('table.edit.privateOthers')}</option>
          </select>
          <Field
            value={x.label}
            placeholder={t('table.edit.label')}
            onCommit={(v) => edit((d) => (d.areas[i].label = v))}
          />
          <button
            title={t('table.edit.up')}
            disabled={i === 0}
            onClick={() =>
              edit((d) => {
                ;[d.areas[i - 1], d.areas[i]] = [d.areas[i], d.areas[i - 1]]
                onArea(i - 1)
                onSelect(null)
              })
            }
          >
            ↑
          </button>
          <button
            title={t('table.edit.delete')}
            disabled={schema.areas.length < 2}
            onClick={() =>
              edit((d) => {
                d.areas.splice(i, 1)
                onArea(0)
                onSelect(null)
              })
            }
          >
            ✕
          </button>
        </div>
      ))}
      <div className="table-edit-row">
        <button
          onClick={() =>
            edit((d) => {
              d.areas.push(emptyArea('common', ''))
              onArea(d.areas.length - 1)
            })
          }
        >
          {t('table.edit.addCommon')}
        </button>
        <button
          onClick={() =>
            edit((d) => {
              d.areas.push(emptyArea('player', ''))
              onArea(d.areas.length - 1)
            })
          }
        >
          {t('table.edit.addPlayer')}
        </button>
      </div>
      {schema.areas[area] && (
        <>
          <h5>{t('table.area.title')}</h5>
          <label>
            {t('table.area.size')}
            <Field
              type="number"
              width={64}
              placeholder="—"
              value={schema.areas[area].size ? String(schema.areas[area].size!.w) : ''}
              onCommit={(v) =>
                edit((d) => {
                  const x = d.areas[area]
                  if (Number(v) > 0) x.size = { w: Number(v), h: x.size?.h ?? Number(v) }
                  else delete x.size
                })
              }
            />
            <Field
              type="number"
              width={64}
              placeholder="—"
              value={schema.areas[area].size ? String(schema.areas[area].size!.h) : ''}
              onCommit={(v) =>
                edit((d) => {
                  const x = d.areas[area]
                  if (Number(v) > 0) x.size = { w: x.size?.w ?? Number(v), h: Number(v) }
                  else delete x.size
                })
              }
            />
          </label>
          <label className="table-edit-check">
            <input
              type="checkbox"
              checked={!!schema.areas[area].grow}
              onChange={(e) =>
                edit((d) => {
                  if (e.target.checked) d.areas[area].grow = true
                  else delete d.areas[area].grow
                })
              }
            />
            {t('table.area.grow')}
          </label>
        </>
      )}
      {schema.areas[area] && (
        <GridEditor
          grid={schema.areas[area].snapGrid}
          seat={schema.areas[area].kind !== 'common'}
          onChange={(g) =>
            edit((d) => {
              if (g) d.areas[area].snapGrid = g
              else delete d.areas[area].snapGrid
            })
          }
        />
      )}
      <h5>{t('table.edit.hands')}</h5>
      <p className="muted">{t('table.edit.handsEach')}</p>
      {schema.areas.map((pa, ai) =>
        !handAreas.includes(ai) ? null : (
          <div key={ai} className="table-edit-hands">
            {handAreas.length > 1 && (
              <div className="muted">
                {pa.label ||
                  t(
                    pa.kind === 'player'
                      ? 'table.edit.player'
                      : pa.kind === 'private'
                        ? 'table.edit.private'
                        : 'table.edit.common'
                  )}
              </div>
            )}
            {pa.hands.map((h, k) => {
              const deals = h.deals ?? []
              /** Il menu che aggiunge un mazzo alla dotazione: «Niente» finché non ce n'è uno */
              const addDeck = (
                <select
                  value=""
                  aria-label={t('table.edit.handStart')}
                  onChange={(e) =>
                    e.target.value &&
                    edit((d) => {
                      const hh = d.areas[ai].hands[k]
                      hh.deals = [...(hh.deals ?? []), { from: e.target.value, count: 1 }]
                    })
                  }
                >
                  <option value="">
                    {deals.length ? t('table.edit.handAddDeck') : t('table.edit.handNothing')}
                  </option>
                  {deckNames.map((n) => (
                    <option key={n} value={n}>
                      {deckLabel(n)}
                    </option>
                  ))}
                </select>
              )
              return (
                <div key={k} className="table-edit-hand">
                  <div className="table-edit-hand-name">
                    <Field
                      value={h.name}
                      onCommit={(v) =>
                        v.trim() && edit((d) => (d.areas[ai].hands[k].name = v.trim()))
                      }
                    />
                    <button
                      title={t('table.edit.delete')}
                      onClick={() => edit((d) => d.areas[ai].hands.splice(k, 1))}
                    >
                      ✕
                    </button>
                  </div>
                  <label>
                    <span>{t('table.edit.othersSee')}</span>
                    <select
                      value={h.others}
                      onChange={(e) =>
                        edit((d) => (d.areas[ai].hands[k].others = e.target.value as HandOthers))
                      }
                    >
                      {(['none', 'back', 'front', 'flip'] as const).map((o) => (
                        <option key={o} value={o}>
                          {t(`table.edit.others.${o}`)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="table-edit-hand-start">
                    <span>{t('table.edit.handStart')}</span>
                    {deals.map((dl, j) => (
                      <span key={j} className="table-edit-deal">
                        <select
                          value={dl.from}
                          aria-label={t('table.edit.handStart')}
                          onChange={(e) =>
                            edit((d) => {
                              const hh = d.areas[ai].hands[k]
                              if (e.target.value) hh.deals![j].from = e.target.value
                              else {
                                hh.deals!.splice(j, 1)
                                if (!hh.deals!.length) delete hh.deals
                              }
                            })
                          }
                        >
                          <option value="">{t('table.edit.handNoDeck')}</option>
                          {deckNames.map((n) => (
                            <option key={n} value={n}>
                              {deckLabel(n)}
                            </option>
                          ))}
                        </select>
                        <Field
                          type="number"
                          width={50}
                          value={String(dl.count)}
                          onCommit={(v) => {
                            const n = parseInt(v, 10)
                            if (Number.isFinite(n) && n >= 0)
                              edit((d) => (d.areas[ai].hands[k].deals![j].count = n))
                          }}
                        />
                        <span className="muted">{t('table.edit.handCards')}</span>
                      </span>
                    ))}
                    {addDeck}
                  </div>
                  {onlyIfField(ai, 'hand', k)}
                </div>
              )
            })}
            <button
              onClick={() =>
                edit((d) => {
                  const names = new Set(d.areas[ai].hands.map((h) => h.name))
                  const base = t('table.edit.newHand')
                  let name = base
                  for (let n = 2; names.has(name); n++) name = `${base} ${n}`
                  d.areas[ai].hands.push({ name, others: 'back' })
                })
              }
            >
              {t('table.edit.addHand')}
            </button>
          </div>
        )
      )}
      {!handAreas.length && (
        <button
          onClick={() =>
            edit((d) => {
              // senza aree del giocatore la mano sta nella prima area comune, o in una nuova
              if (!d.areas.length) d.areas.push(emptyArea('common', ''))
              d.areas[0].hands.push({ name: t('table.edit.newHand'), others: 'back' })
            })
          }
        >
          {t('table.edit.addHand')}
        </button>
      )}
    </section>
  )

  /** Posizione dell'elemento: x, y nella sua area */
  const position = (
    o: { x: number; y: number },
    set: (x: number, y: number) => void
  ): React.JSX.Element => (
    <label>
      X, Y (mm)
      <Field
        type="number"
        width={64}
        value={String(o.x)}
        onCommit={(v) => !isNaN(Number(v)) && set(Number(v), o.y)}
      />
      <Field
        type="number"
        width={64}
        value={String(o.y)}
        onCommit={(v) => !isNaN(Number(v)) && set(o.x, Number(v))}
      />
    </label>
  )

  const onlyIfPart = selected ? onlyIfField(selected.area, selected.kind, selected.index) : null
  const elementPart = ((): React.ReactNode => {
    if (!selected || !el) return <p className="muted table-help">{t('table.edit.nothing')}</p>
    const i = selected.index
    const ai = selected.area
    const seat = el.kind !== 'common'
    const del = (
      <button
        className="danger"
        onClick={() => {
          onChange(removeElement(schema, selected))
          onSelect(null)
        }}
      >
        {t('table.edit.delete')} (Del)
      </button>
    )
    if (selected.kind === 'item') {
      const it = el.setup.items[i]
      if (!it) return null
      const extra = el.extras[i] ?? {}
      const setExtra = (f: (x: NonNullable<TableArea['extras'][number]>) => void): void =>
        edit((d) => {
          const x = { ...(d.areas[ai].extras[i] ?? {}) }
          f(x)
          d.areas[ai].extras[i] = x
        })
      const line = setupLine(it)
      return (
        <>
          <h4>
            {t(
              `table.edit.kind.${it.kind === 'deck' || it.kind === 'card' || it.kind === 'zone' || it.kind === 'text' ? it.kind : 'item'}`
            )}
          </h4>
          {position(it, (x, y) =>
            edit((d) => {
              const target = d.areas[ai].setup.items[i]
              target.x = x
              target.y = y
              delete target.on
            })
          )}
          {(it.kind === 'deck' || it.kind === 'card') && (
            <>
              <label>
                {t('table.edit.card')}
                <Field
                  value={it.card}
                  onCommit={(v) =>
                    edit((d) => {
                      const target = d.areas[ai].setup.items[i]
                      if (target.kind === 'deck' || target.kind === 'card') target.card = v.trim()
                    })
                  }
                />
              </label>
              <label className="table-edit-check">
                <input
                  type="checkbox"
                  checked={/[?&]side=back/.test(it.card)}
                  onChange={(e) =>
                    edit((d) => {
                      const target = d.areas[ai].setup.items[i]
                      if (target.kind !== 'deck' && target.kind !== 'card') return
                      const base = target.card.replace(/[?&]side=(back|front)/, '')
                      target.card = e.target.checked
                        ? `${base}${base.includes('?') ? '&' : '?'}side=back`
                        : base
                    })
                  }
                />
                {t('table.edit.faceDownItem')}
              </label>
              {it.kind === 'card' && (
                <PiecePicker
                  value={it.card.replace(/[?&]side=(back|front)/, '')}
                  names={names}
                  seat={seat}
                  only="cards"
                  onChange={(v) =>
                    edit((d) => {
                      const target = d.areas[ai].setup.items[i]
                      if (target.kind !== 'card') return
                      const back = /[?&]side=back/.test(target.card)
                      target.card = back ? `${v}${v.includes('?') ? '&' : '?'}side=back` : v
                    })
                  }
                />
              )}
            </>
          )}
          {it.kind === 'text' && (
            <>
              <label>
                {t('table.edit.text')}
                <textarea
                  key={it.text}
                  className="table-edit-text"
                  defaultValue={it.text}
                  rows={2}
                  onKeyDown={(e) => e.stopPropagation()}
                  onBlur={(e) => {
                    const v = e.currentTarget.value.replace(/\n/g, ' ').trim()
                    if (v && v !== it.text)
                      edit((d) => {
                        const z = d.areas[ai].setup.items[i]
                        if (z.kind === 'text') z.text = v
                      })
                  }}
                />
              </label>
              <label>
                {t('table.edit.textWidth')}
                <Field
                  type="number"
                  width={64}
                  value={String(it.w)}
                  onCommit={(v) =>
                    Number(v) > 0 &&
                    edit((d) => {
                      const z = d.areas[ai].setup.items[i]
                      if (z.kind === 'text') z.w = Number(v)
                    })
                  }
                />
              </label>
              <label>
                {t('table.edit.textSize')}
                <Field
                  type="number"
                  width={64}
                  value={String(Math.round((it.size ?? 1) * 100))}
                  onCommit={(v) =>
                    Number(v) > 0 &&
                    edit((d) => {
                      const z = d.areas[ai].setup.items[i]
                      if (z.kind !== 'text') return
                      const k = Math.max(0.2, Math.min(10, Number(v) / 100))
                      if (k === 1) delete z.size
                      else z.size = k
                    })
                  }
                />
                %
              </label>
              <div className="table-edit-styles">
                {(['bold', 'italic'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={!!it[k]}
                    className={it[k] ? 'active' : undefined}
                    title={t(`table.edit.${k}`)}
                    style={k === 'bold' ? { fontWeight: 700 } : { fontStyle: 'italic' }}
                    onClick={() =>
                      edit((d) => {
                        const z = d.areas[ai].setup.items[i]
                        if (z.kind !== 'text') return
                        if (z[k]) delete z[k]
                        else z[k] = true
                      })
                    }
                  >
                    {k === 'bold' ? 'B' : 'I'}
                  </button>
                ))}
              </div>
              <PaintColor
                label={t('table.edit.textColor')}
                value={it.color}
                fallback="#3a3a3c"
                onChange={(v) =>
                  edit((d) => {
                    const z = d.areas[ai].setup.items[i]
                    if (z.kind !== 'text') return
                    if (v) z.color = v
                    else delete z.color
                  })
                }
              />
              <label className="table-edit-check" title={t('table.edit.textVisibleHint')}>
                <input
                  type="checkbox"
                  checked={!!it.visible}
                  onChange={(e) =>
                    edit((d) => {
                      const z = d.areas[ai].setup.items[i]
                      if (z.kind !== 'text') return
                      if (e.target.checked) z.visible = true
                      else delete z.visible
                    })
                  }
                />
                {t('table.edit.textVisible')}
              </label>
            </>
          )}
          {it.kind === 'zone' && (
            <>
              <PaintColor
                label={t('table.edit.zoneFill')}
                value={it.fill}
                fallback="#ffffff"
                onChange={(v) =>
                  edit((d) => {
                    const z = d.areas[ai].setup.items[i]
                    if (z.kind !== 'zone') return
                    if (v) z.fill = v
                    else delete z.fill
                  })
                }
              />
              <PaintColor
                label={t('table.edit.zoneStroke')}
                value={it.stroke}
                fallback="#8e8e93"
                onChange={(v) =>
                  edit((d) => {
                    const z = d.areas[ai].setup.items[i]
                    if (z.kind !== 'zone') return
                    if (v) z.stroke = v
                    else delete z.stroke
                  })
                }
              />
              <label className="table-edit-check" title={t('table.edit.zoneHiddenHint')}>
                <input
                  type="checkbox"
                  checked={!!it.offTable}
                  onChange={(e) =>
                    edit((d) => {
                      const z = d.areas[ai].setup.items[i]
                      if (z.kind !== 'zone') return
                      if (e.target.checked) z.offTable = true
                      else delete z.offTable
                    })
                  }
                />
                {t('table.edit.zoneHidden')}
              </label>
            </>
          )}
          {it.kind === 'zone' && (
            <label>
              {t('table.edit.size')}
              <Field
                type="number"
                width={64}
                value={String(it.w)}
                onCommit={(v) =>
                  Number(v) > 0 &&
                  edit((d) => {
                    const z = d.areas[ai].setup.items[i]
                    if (z.kind === 'zone') z.w = Number(v)
                  })
                }
              />
              <Field
                type="number"
                width={64}
                value={String(it.h)}
                onCommit={(v) =>
                  Number(v) > 0 &&
                  edit((d) => {
                    const z = d.areas[ai].setup.items[i]
                    if (z.kind === 'zone') z.h = Number(v)
                  })
                }
              />
            </label>
          )}
          <label>
            {t('table.edit.name')}
            <Field
              value={it.name ?? ''}
              onCommit={(v) =>
                edit((d) => {
                  const target = d.areas[ai].setup.items[i]
                  if (/^[\p{L}\p{N}_-]+$/u.test(v.trim())) target.name = v.trim()
                  else if (!v.trim()) delete target.name
                })
              }
            />
          </label>
          {'label' in it && (
            <label>
              {t('table.edit.label')}
              <Field
                value={it.label}
                onCommit={(v) =>
                  edit((d) => {
                    const target = d.areas[ai].setup.items[i]
                    if ('label' in target) target.label = v
                  })
                }
              />
            </label>
          )}
          {it.kind === 'deck' && seat && perPlayer(it.card, extra, ai, i)}
          {it.kind === 'deck' && !seat && sharedDeck(it.card, ai, i) && (
            <p className="muted table-help">{t('table.edit.sharedDeck')}</p>
          )}
          {(it.kind === 'card' || it.kind === 'zone') && (
            <>
              <label className="table-edit-check">
                <input
                  type="checkbox"
                  checked={!!extra.snap}
                  onChange={(e) => setExtra((x) => (x.snap = e.target.checked || undefined))}
                />
                {t('table.edit.snap')}
              </label>
              {(extra.snap || extra.rule) && (
                <RuleEditor
                  rule={extra.rule ?? anyRule()}
                  sets={setNames}
                  onChange={(r) => setExtra((x) => (x.rule = r))}
                />
              )}
            </>
          )}
          {/* le opzioni che servono di rado, richiudibili */}
          <More>
            {(it.kind === 'deck' || it.kind === 'card') && (
              <label className="table-edit-check">
                <input
                  type="checkbox"
                  checked={!!extra.stack}
                  onChange={(e) => setExtra((x) => (x.stack = e.target.checked || undefined))}
                />
                {t('table.edit.stack')}
              </label>
            )}
            {it.kind === 'deck' && (
              <>
                <label className="table-edit-check">
                  <input
                    type="checkbox"
                    checked={!!extra.toBox}
                    onChange={(e) => setExtra((x) => (x.toBox = e.target.checked || undefined))}
                  />
                  {t('table.edit.leftover')}
                </label>
                <label className="table-edit-check">
                  <input
                    type="checkbox"
                    checked={!!extra.ordered}
                    onChange={(e) => setExtra((x) => (x.ordered = e.target.checked || undefined))}
                  />
                  {t('table.edit.ordered')}
                </label>
                <label>
                  {t('table.edit.split')}
                  <Field
                    type="number"
                    width={52}
                    value={String(extra.split ?? '')}
                    placeholder="—"
                    onCommit={(v) => {
                      const n = parseInt(v, 10)
                      setExtra((x) => (x.split = n >= 2 ? Math.min(20, n) : undefined))
                    }}
                  />
                </label>
                <label title={t('table.edit.whereHint')}>
                  {t('table.edit.where')}
                  <select
                    value={extra.where?.column ?? ''}
                    onChange={(e) =>
                      setExtra((x) => {
                        x.where = e.target.value
                          ? { ...x.where, column: e.target.value, value: x.where?.value ?? '' }
                          : undefined
                      })
                    }
                  >
                    <option value="">{t('table.edit.whereAll')}</option>
                    {(() => {
                      const set = setOf(it.card)
                      const cols = (sets.find((x) => x.name === set)?.data?.headers ?? []).filter(
                        (h) => h.trim()
                      )
                      const low = new Set(cols.map((c) => c.toLowerCase()))
                      const calc = (fields[set] ?? []).filter((f) => !low.has(f.toLowerCase()))
                      const now = extra.where?.column
                      const lost =
                        now && !low.has(now.toLowerCase()) && !calc.some((f) => f === now)
                          ? [now]
                          : []
                      return [
                        ...cols.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        )),
                        ...[...calc, ...lost].map((h) => (
                          <option key={`f:${h}`} value={h}>
                            {`${h} (${t('table.edit.whereField')})`}
                          </option>
                        ))
                      ]
                    })()}
                  </select>
                  {extra.where && (
                    <>
                      <select
                        value={extra.where.op ?? '='}
                        onChange={(e) =>
                          setExtra((x) => {
                            const op = e.target.value as WhereOp
                            x.where = { ...x.where!, op: op === '=' ? undefined : op }
                          })
                        }
                      >
                        {(['=', '!=', '<', '<=', '>', '>='] as WhereOp[]).map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                      <Field
                        value={extra.where.value}
                        placeholder={t('table.edit.whereValue')}
                        onCommit={(v) =>
                          setExtra((x) => (x.where = { ...x.where!, value: v.trim() }))
                        }
                      />
                    </>
                  )}
                </label>
                <div className="table-edit-with" title={t('table.edit.withHint')}>
                  <span>{t('table.edit.with')}</span>
                  {setNames
                    .filter((n) => n !== setOf(it.card))
                    .map((n) => (
                      <label key={n} className="table-edit-check">
                        <input
                          type="checkbox"
                          checked={!!extra.with?.includes(n)}
                          onChange={(e) =>
                            setExtra((x) => {
                              const now = (x.with ?? []).filter((y) => y !== n)
                              if (e.target.checked) now.push(n)
                              x.with = now.length ? now : undefined
                            })
                          }
                        />
                        {n}
                      </label>
                    ))}
                </div>
              </>
            )}
            <label className="table-edit-line">
              {t('table.edit.line')}
              <Field
                value={line}
                onCommit={(v) => {
                  const parsed = parseTableSchema([v], [0])
                  const next = parsed.areas[0]?.setup.items[0]
                  if (parsed.bad.length || !next) {
                    setLineError(true)
                    return
                  }
                  setLineError(false)
                  edit((d) => {
                    d.areas[ai].setup.items[i] = next
                    const x = parsed.areas[0].extras[0]
                    if (x) d.areas[ai].extras[i] = x
                    else delete d.areas[ai].extras[i]
                  })
                }}
              />
            </label>
          </More>
          {lineError && <p className="error">{t('table.edit.lineError')}</p>}
          {del}
        </>
      )
    }
    if (selected.kind === 'grid') {
      const g = el.grids[i]
      if (!g) return null
      const resize = (rows: number, cols: number): void =>
        edit((d) => {
          const x = d.areas[ai].grids[i]
          const base = (): CellRule =>
            'set' in x.cell ? { ...anyRule(), accepts: [x.cell.set] } : anyRule()
          x.rules = Array.from({ length: rows }, (_, r) =>
            Array.from({ length: cols }, (_, c) => x.rules[r]?.[c] ?? base())
          )
          x.rows = rows
          x.cols = cols
          // i fill e le caselle scelte fuori dalla griglia si perdono
          for (const f of d.areas[ai].fills)
            if (f.grid === x.name) f.cells = f.cells.filter((c) => c.row < rows && c.col < cols)
          d.areas[ai].fills = d.areas[ai].fills.filter((f) => f.cells.length)
          onCells([])
        })
      const chosen = cells.filter((c) => c.row < g.rows && c.col < g.cols)
      const first = chosen[0] && g.rules[chosen[0].row][chosen[0].col]
      const fillOf = (c: { row: number; col: number }): (typeof el.fills)[number] | undefined =>
        el.fills.find(
          (f) => f.grid === g.name && f.cells.some((x) => x.row === c.row && x.col === c.col)
        )
      const fill = chosen[0] ? fillOf(chosen[0]) : undefined
      const onGrid = el.supplies.map((s, k) => ({ s, k })).filter(({ s }) => s.on === g.name)
      return (
        <>
          <h4>{t('table.edit.kind.grid')}</h4>
          <label>
            {t('table.edit.name')}
            <Field
              value={g.name}
              onCommit={(v) =>
                /^[\p{L}\p{N}_-]+$/u.test(v) &&
                !el.grids.some((x) => x.name === v) &&
                edit((d) => {
                  const ar = d.areas[ai]
                  for (const f of ar.fills) if (f.grid === g.name) f.grid = v
                  for (const s of ar.supplies) if (s.on === g.name) s.on = v
                  ar.grids[i].name = v
                })
              }
            />
          </label>
          {position(g, (x, y) =>
            edit((d) => {
              d.areas[ai].grids[i].x = x
              d.areas[ai].grids[i].y = y
            })
          )}
          {(() => {
            // i componenti con nome dell'area su cui la griglia può stare (tabelloni, plance)
            const boards = el.setup.items.flatMap((it) =>
              (it.kind === 'card' || it.kind === 'deck') && it.name ? [it.name] : []
            )
            if (!boards.length && !g.on) return null
            const spec = g.on ? boardGrid?.(ai, g.on) : null
            return (
              <>
                <label>
                  {t('table.edit.gridOn')}
                  <select
                    value={g.on ?? ''}
                    onChange={(e) =>
                      edit((d) => {
                        const x = d.areas[ai].grids[i]
                        if (e.target.value) {
                          x.on = e.target.value
                          // dall'angolo del componente: poi la si allinea trascinandola
                          x.x = 0
                          x.y = 0
                        } else delete x.on
                      })
                    }
                  >
                    <option value="">{t('table.edit.gridOnNone')}</option>
                    {boards.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </label>
                {g.on && <p className="hint">{t('table.edit.gridOnHint')}</p>}
                {spec && (
                  <button
                    type="button"
                    onClick={() =>
                      edit((d) => {
                        const x = d.areas[ai].grids[i]
                        const base = (): CellRule => anyRule()
                        x.x = spec.x
                        x.y = spec.y
                        x.cell = { w: spec.w, h: spec.h }
                        x.gap = spec.gap
                        x.rules = Array.from({ length: spec.rows }, (_, r) =>
                          Array.from({ length: spec.cols }, (_, c) => x.rules[r]?.[c] ?? base())
                        )
                        x.rows = spec.rows
                        x.cols = spec.cols
                        for (const f of d.areas[ai].fills)
                          if (f.grid === x.name)
                            f.cells = f.cells.filter((c) => c.row < spec.rows && c.col < spec.cols)
                        d.areas[ai].fills = d.areas[ai].fills.filter((f) => f.cells.length)
                        onCells([])
                      })
                    }
                  >
                    {t('table.edit.gridFromBoard')}
                  </button>
                )}
              </>
            )
          })()}
          <label>
            {t('table.edit.rows')}
            <Field
              type="number"
              width={52}
              value={String(g.rows)}
              onCommit={(v) => {
                const n = Math.floor(Number(v))
                if (n >= 1 && n * g.cols <= 400) resize(n, g.cols)
              }}
            />
            {t('table.edit.cols')}
            <Field
              type="number"
              width={52}
              value={String(g.cols)}
              onCommit={(v) => {
                const n = Math.floor(Number(v))
                if (n >= 1 && n * g.rows <= 400) resize(g.rows, n)
              }}
            />
          </label>
          <label>
            {t('table.edit.cellSize')}
            <select
              value={'set' in g.cell ? g.cell.set : ''}
              onChange={(e) =>
                edit((d) => {
                  const x = d.areas[ai].grids[i]
                  x.cell = e.target.value ? { set: e.target.value } : { w: 30, h: 30 }
                })
              }
            >
              <option value="">{t('table.edit.cellMm')}</option>
              {setNames.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          {!('set' in g.cell) && (
            <label>
              {t('table.edit.size')}
              <Field
                type="number"
                width={64}
                value={String(g.cell.w)}
                onCommit={(v) =>
                  Number(v) > 0 &&
                  edit((d) => {
                    const x = d.areas[ai].grids[i]
                    if (!('set' in x.cell)) x.cell.w = Number(v)
                  })
                }
              />
              <Field
                type="number"
                width={64}
                value={String(g.cell.h)}
                onCommit={(v) =>
                  Number(v) > 0 &&
                  edit((d) => {
                    const x = d.areas[ai].grids[i]
                    if (!('set' in x.cell)) x.cell.h = Number(v)
                  })
                }
              />
            </label>
          )}
          <label>
            {t('table.edit.gap')}
            <Field
              type="number"
              width={64}
              value={String(g.gap)}
              onCommit={(v) =>
                Number(v) >= 0 && edit((d) => (d.areas[ai].grids[i].gap = Number(v)))
              }
            />
          </label>
          <label className="table-edit-check">
            <input
              type="checkbox"
              checked={g.snap}
              onChange={(e) => edit((d) => (d.areas[ai].grids[i].snap = e.target.checked))}
            />
            {t('table.edit.snap')}
          </label>
          <label>
            {t('table.edit.label')}
            <Field
              value={g.label}
              onCommit={(v) => edit((d) => (d.areas[ai].grids[i].label = v))}
            />
          </label>
          <h5>{t('table.edit.cells', { n: chosen.length })}</h5>
          <p className="muted table-help">{t('table.edit.cellsHint')}</p>
          <div className="table-edit-row">
            <button
              onClick={() =>
                onCells(
                  Array.from({ length: g.rows * g.cols }, (_, k) => ({
                    row: Math.floor(k / g.cols),
                    col: k % g.cols
                  }))
                )
              }
            >
              {t('table.edit.all')}
            </button>
            <button onClick={() => onCells([])}>{t('table.edit.none')}</button>
          </div>
          {first && (
            <>
              <RuleEditor
                rule={first}
                cells
                sets={setNames}
                onChange={(r) =>
                  edit((d) => {
                    const x = d.areas[ai].grids[i]
                    for (const c of chosen) x.rules[c.row][c.col] = { ...r, tags: [...r.tags] }
                  })
                }
              />
              <label>
                {t('table.edit.fill')}
                <select
                  value={fill?.from ?? ''}
                  onChange={(e) =>
                    edit((d) => {
                      const ar = d.areas[ai]
                      const same = (c: { row: number; col: number }): boolean =>
                        chosen.some((x) => x.row === c.row && x.col === c.col)
                      for (const f of ar.fills)
                        if (f.grid === g.name) f.cells = f.cells.filter((c) => !same(c))
                      ar.fills = ar.fills.filter((f) => f.cells.length)
                      if (e.target.value)
                        ar.fills.push({
                          grid: g.name,
                          cells: chosen.map((c) => ({ ...c })),
                          from: e.target.value,
                          face: fill?.face ?? 'up'
                        })
                    })
                  }
                >
                  <option value="">{t('table.edit.fillNone')}</option>
                  {deckNames.map((n) => (
                    <option key={n} value={n}>
                      {deckLabel(n)}
                    </option>
                  ))}
                </select>
              </label>
              {fill && (
                <label>
                  {t('table.edit.fillFace')}
                  <select
                    value={fill.face}
                    onChange={(e) =>
                      edit((d) => {
                        const f = d.areas[ai].fills.find(
                          (x) =>
                            x.grid === fill.grid &&
                            x.from === fill.from &&
                            x.cells.length === fill.cells.length
                        )
                        if (f) f.face = e.target.value as CellFace
                      })
                    }
                  >
                    <option value="up">{t('table.edit.faceUp')}</option>
                    <option value="down">{t('table.edit.faceDown')}</option>
                    <option value="any">{t('table.edit.faceAny')}</option>
                  </select>
                </label>
              )}
            </>
          )}
          <h5>{t('table.edit.gridSupplies')}</h5>
          {onGrid.map(({ s, k }) => (
            <div key={k} className="table-edit-row">
              <PiecePicker
                value={s.card}
                names={names}
                seat={seat}
                onChange={(v) => edit((d) => (d.areas[ai].supplies[k].card = v))}
              />
              <Field
                type="number"
                width={52}
                placeholder="∞"
                value={s.count === null ? '' : String(s.count)}
                onCommit={(v) =>
                  edit(
                    (d) =>
                      (d.areas[ai].supplies[k].count =
                        v.trim() && Number(v) >= 1 ? Math.floor(Number(v)) : null)
                  )
                }
              />
              <button
                title={t('table.edit.delete')}
                onClick={() => edit((d) => d.areas[ai].supplies.splice(k, 1))}
              >
                ✕
              </button>
            </div>
          ))}
          <button
            onClick={() =>
              edit((d) =>
                d.areas[ai].supplies.push({
                  card: '@cube:red',
                  x: 0,
                  y: 0,
                  on: g.name,
                  count: 1,
                  label: ''
                })
              )
            }
          >
            {t('table.edit.addGridSupply')}
          </button>
          {del}
        </>
      )
    }
    if (selected.kind === 'supply') {
      const s = el.supplies[i]
      if (!s) return null
      return (
        <>
          <h4>{t('table.edit.kind.supply')}</h4>
          {position(s, (x, y) =>
            edit((d) => {
              d.areas[ai].supplies[i].x = x
              d.areas[ai].supplies[i].y = y
            })
          )}
          <label>
            {t('table.edit.piece')}
            <Field
              value={pieceText(s.card)}
              placeholder={t('table.edit.pieceHint')}
              onCommit={(v) =>
                v.trim() && edit((d) => (d.areas[ai].supplies[i].card = pieceRef(v)))
              }
            />
          </label>
          <PiecePicker
            value={s.card}
            names={names}
            seat={seat}
            onChange={(v) => edit((d) => (d.areas[ai].supplies[i].card = v))}
          />
          <label className="table-edit-check">
            <input
              type="checkbox"
              checked={!!s.stack}
              onChange={(e) =>
                edit((d) => {
                  if (e.target.checked) d.areas[ai].supplies[i].stack = true
                  else delete d.areas[ai].supplies[i].stack
                })
              }
            />
            {t('table.edit.stack')}
          </label>
          <label>
            {t('table.edit.count')}
            <Field
              type="number"
              width={64}
              placeholder="∞"
              value={s.count === null ? '' : String(s.count)}
              onCommit={(v) =>
                edit(
                  (d) =>
                    (d.areas[ai].supplies[i].count =
                      v.trim() && Number(v) >= 1 ? Math.floor(Number(v)) : null)
                )
              }
            />
          </label>
          <label>
            {t('table.edit.label')}
            <Field
              value={s.label}
              onCommit={(v) => edit((d) => (d.areas[ai].supplies[i].label = v))}
            />
          </label>
          {del}
        </>
      )
    }
    if (selected.kind === 'bag') {
      const b = el.bags[i]
      if (!b) return null
      return (
        <>
          <h4>{t('table.edit.kind.bag')}</h4>
          {position(b, (x, y) =>
            edit((d) => {
              d.areas[ai].bags[i].x = x
              d.areas[ai].bags[i].y = y
            })
          )}
          <h5>{t('table.edit.contents')}</h5>
          {b.items.map((it, k) => (
            <div key={k} className="table-edit-row">
              <PiecePicker
                value={it.card}
                names={names}
                seat={seat}
                onChange={(v) => edit((d) => (d.areas[ai].bags[i].items[k].card = v))}
              />
              <Field
                type="number"
                width={52}
                value={String(it.count)}
                onCommit={(v) =>
                  Number(v) >= 1 &&
                  edit(
                    (d) =>
                      (d.areas[ai].bags[i].items[k].count = Math.min(999, Math.floor(Number(v))))
                  )
                }
              />
              <button
                title={t('table.edit.delete')}
                onClick={() => edit((d) => d.areas[ai].bags[i].items.splice(k, 1))}
              >
                ✕
              </button>
            </div>
          ))}
          <button
            onClick={() =>
              edit((d) => d.areas[ai].bags[i].items.push({ card: '@cube:blue', count: 1 }))
            }
          >
            {t('table.edit.addItem')}
          </button>
          <label>
            {t('table.edit.color')}
            <ColorChoice
              value={b.color}
              seat={seat}
              empty={t('table.edit.defaultColor')}
              onChange={(c) => edit((d) => (d.areas[ai].bags[i].color = c))}
            />
            <Field
              value={b.color}
              placeholder="#8a6d4b"
              onCommit={(v) => edit((d) => (d.areas[ai].bags[i].color = v.trim()))}
            />
          </label>
          <label className="table-edit-check">
            <input
              type="checkbox"
              checked={b.ordered}
              onChange={(e) => edit((d) => (d.areas[ai].bags[i].ordered = e.target.checked))}
            />
            {t('table.edit.ordered')}
          </label>
          <label>
            {t('table.edit.label')}
            <Field value={b.label} onCommit={(v) => edit((d) => (d.areas[ai].bags[i].label = v))} />
          </label>
          {del}
        </>
      )
    }
    if (selected.kind === 'token') {
      const tk = el.tokens[i]
      if (!tk) return null
      return (
        <>
          <h4>{t(`table.edit.kind.${tk.kind}`)}</h4>
          {position(tk, (x, y) =>
            edit((d) => {
              d.areas[ai].tokens[i].x = x
              d.areas[ai].tokens[i].y = y
            })
          )}
          {tk.kind !== 'counter' && tk.kind !== 'note' && (
            <label>
              {t('table.edit.piece')}
              <Field
                value={
                  tk.ref.startsWith('@')
                    ? tk.ref.slice(1)
                    : `${tk.ref}${tk.die > 1 ? `/${tk.die}` : ''}`
                }
                onCommit={(v) =>
                  edit((d) => {
                    const x = d.areas[ai].tokens[i]
                    const g = genericRef(v.trim())
                    if (g && (x.kind === 'die') === /^@d\d/.test(g)) x.ref = g
                    else if (x.kind === 'die' && v.trim()) {
                      const m = /^(.+?)(?:\/(\d+))?$/.exec(v.trim())!
                      x.ref = m[1]
                      x.die = m[2] ? Number(m[2]) : 1
                    }
                  })
                }
              />
            </label>
          )}
          {tk.kind !== 'counter' &&
            tk.kind !== 'note' &&
            tk.ref.startsWith('@') &&
            (/^@d\d/.test(tk.ref) ? (
              <div className="table-edit-picker">
                <select
                  value={tk.ref.slice(1).split(':')[0]}
                  onChange={(e) =>
                    edit((d) => {
                      const x = d.areas[ai].tokens[i]
                      const c = x.ref.slice(1).split(':').slice(1).join(':')
                      x.ref = `@${e.target.value}${c ? `:${c}` : ''}`
                    })
                  }
                >
                  {DICE.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
                <ColorChoice
                  value={tk.ref.slice(1).split(':').slice(1).join(':')}
                  seat={seat}
                  empty={t('table.edit.defaultColor')}
                  onChange={(c) =>
                    edit((d) => {
                      const x = d.areas[ai].tokens[i]
                      const n = x.ref.slice(1).split(':')[0]
                      x.ref = `@${n}${c ? `:${c}` : ''}`
                    })
                  }
                />
              </div>
            ) : (
              <PiecePicker
                value={tk.ref}
                names={names}
                seat={seat}
                only="shapes"
                onChange={(v) => edit((d) => (d.areas[ai].tokens[i].ref = v))}
              />
            ))}
          {tk.kind === 'note' && (
            <label>
              {t('table.edit.color')}
              <ColorChoice
                value={tk.ref.split(':').slice(1).join(':')}
                seat={seat}
                empty={t('table.edit.defaultColor')}
                onChange={(c) =>
                  edit((d) => (d.areas[ai].tokens[i].ref = c ? `@note:${c}` : '@note'))
                }
              />
              <Field
                value={tk.ref.split(':')[1] ?? ''}
                onCommit={(v) =>
                  edit(
                    (d) => (d.areas[ai].tokens[i].ref = v.trim() ? `@note:${v.trim()}` : '@note')
                  )
                }
              />
            </label>
          )}
          {tk.kind === 'note' &&
            (['w', 'h'] as const).map((k) => (
              <label key={k}>
                {t(k === 'w' ? 'table.edit.width' : 'table.edit.height')}
                <Field
                  type="number"
                  width={64}
                  value={String(tk[k] ?? (k === 'w' ? 36 : 14))}
                  onCommit={(v) =>
                    Number(v) >= NOTE_MIN &&
                    edit((d) => {
                      const x = d.areas[ai].tokens[i]
                      x.w = x.w ?? 36
                      x.h = x.h ?? 14
                      x[k] = Math.round(Number(v) * 10) / 10
                    })
                  }
                />
              </label>
            ))}
          {tk.kind !== 'note' && (
            <label title={t('table.edit.scaleHint')}>
              {t('table.edit.scale')}
              <Field
                type="number"
                width={64}
                value={String(Math.round((tk.scale ?? 1) * 1000) / 10)}
                onCommit={(v) => {
                  const k = Number(v) / 100
                  if (!(k > 0) || k > 10) return
                  edit((d) => {
                    const x = d.areas[ai].tokens[i]
                    if (k === 1) delete x.scale
                    else x.scale = Math.round(k * 1000) / 1000
                  })
                }}
              />
            </label>
          )}
          {(tk.kind === 'counter' || tk.kind === 'die') && (
            <label title={t('table.edit.tokenNameHint')}>
              {t('table.edit.tokenName')}
              <Field
                value={tk.name ?? ''}
                onCommit={(v) => {
                  const n = v.trim().replace(/^@/, '').replace(/\s+/g, '-')
                  if (n && !/^[\w-]+$/.test(n)) return
                  edit((d) => {
                    if (n) d.areas[ai].tokens[i].name = n
                    else delete d.areas[ai].tokens[i].name
                  })
                }}
              />
            </label>
          )}
          {tk.kind === 'counter' && (
            <>
              <label className="table-edit-check">
                <input
                  type="checkbox"
                  checked={!!tk.score}
                  onChange={(e) => {
                    const on = e.target.checked
                    edit((d) => {
                      if (on) d.areas[ai].tokens[i].score = true
                      else delete d.areas[ai].tokens[i].score
                    })
                  }}
                />
                {t('table.edit.counterScore')}
              </label>
              <label className="table-edit-check" title={t('table.edit.counterHiddenHint')}>
                <input
                  type="checkbox"
                  checked={!!tk.hidden}
                  onChange={(e) => {
                    const on = e.target.checked
                    edit((d) => {
                      if (on) d.areas[ai].tokens[i].hidden = true
                      else delete d.areas[ai].tokens[i].hidden
                    })
                  }}
                />
                {t('table.edit.counterHidden')}
              </label>
              <label>
                {t('table.edit.value')}
                <Field
                  type="number"
                  width={64}
                  value={String(tk.value)}
                  onCommit={(v) =>
                    !isNaN(Number(v)) &&
                    edit((d) => (d.areas[ai].tokens[i].value = Math.floor(Number(v))))
                  }
                />
              </label>
              <label>
                {t('table.edit.color')}
                <ColorChoice
                  value={tk.ref.split(':').slice(1).join(':')}
                  seat={seat}
                  empty={t('table.edit.defaultColor')}
                  onChange={(c) =>
                    edit((d) => (d.areas[ai].tokens[i].ref = c ? `@counter:${c}` : '@counter'))
                  }
                />
                <Field
                  value={tk.ref.split(':')[1] ?? ''}
                  onCommit={(v) =>
                    edit(
                      (d) =>
                        (d.areas[ai].tokens[i].ref = v.trim() ? `@counter:${v.trim()}` : '@counter')
                    )
                  }
                />
              </label>
            </>
          )}
          <label>
            {t(tk.kind === 'note' ? 'table.edit.noteText' : 'table.edit.label')}
            <Field
              value={tk.label}
              onCommit={(v) => edit((d) => (d.areas[ai].tokens[i].label = v))}
            />
          </label>
          {tk.kind === 'note' && (
            <label>
              {t('table.edit.noteLabel')}
              <Field
                value={tk.title ?? ''}
                onCommit={(v) =>
                  edit((d) => {
                    const x = d.areas[ai].tokens[i]
                    if (v.trim()) x.title = v.trim()
                    else delete x.title
                  })
                }
              />
            </label>
          )}
          {del}
        </>
      )
    }
    if (selected.kind === 'button') {
      const b = el.buttons?.[i]
      if (!b) return null
      const btn = (d: TableSchema): NonNullable<typeof el.buttons>[number] =>
        d.areas[ai].buttons![i]
      const autos = (schema.automations ?? []).map((a) => a.name)
      return (
        <>
          <h4>{t('table.edit.kind.button')}</h4>
          {position(b, (x, y) =>
            edit((d) => {
              btn(d).x = x
              btn(d).y = y
            })
          )}
          <label>
            {t('table.edit.size')}
            <Field
              type="number"
              width={64}
              value={String(b.w)}
              onCommit={(v) => Number(v) > 0 && edit((d) => (btn(d).w = Number(v)))}
            />
            <Field
              type="number"
              width={64}
              value={String(b.h)}
              onCommit={(v) => Number(v) > 0 && edit((d) => (btn(d).h = Number(v)))}
            />
          </label>
          <label>
            {t('table.edit.label')}
            <Field value={b.label} onCommit={(v) => edit((d) => (btn(d).label = v))} />
          </label>
          <label>
            {t('table.edit.buttonRun')}
            <select value={b.run} onChange={(e) => edit((d) => (btn(d).run = e.target.value))}>
              {!autos.includes(b.run) && <option value={b.run}>{b.run}</option>}
              {autos.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('table.edit.buttonWho')}
            <select
              value={b.who === undefined ? '' : String(b.who)}
              onChange={(e) =>
                edit((d) => {
                  const v = e.target.value
                  if (!v) delete btn(d).who
                  else btn(d).who = v === 'active' || v === 'admin' ? v : Number(v)
                })
              }
            >
              <option value="">{t('table.edit.buttonWho.anyone')}</option>
              <option value="active">{t('table.button.active')}</option>
              <option value="admin">{t('table.button.admin')}</option>
              {Array.from({ length: schema.players.max }, (_, n) => (
                <option key={n} value={String(n + 1)}>
                  {t('table.seat', { n: n + 1 })}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('table.edit.buttonKey')}
            <Field
              width={64}
              value={b.key ?? ''}
              onCommit={(v) =>
                edit((d) => {
                  const k = v.trim()
                  if (/^([a-z0-9]|f([1-9]|1[0-2]))$/i.test(k)) btn(d).key = k.toUpperCase()
                  else delete btn(d).key
                })
              }
            />
          </label>
          <label>
            {t('table.edit.buttonWhen')}
            <Field
              value={b.when ?? ''}
              onCommit={(v) =>
                edit((d) => {
                  if (v.trim()) btn(d).when = v.trim()
                  else delete btn(d).when
                })
              }
            />
          </label>
          <label>
            {t('table.edit.color')}
            <ColorChoice
              value={b.color ?? ''}
              seat={seat}
              empty={t('table.edit.defaultColor')}
              onChange={(c) =>
                edit((d) => {
                  if (c) btn(d).color = c
                  else delete btn(d).color
                })
              }
            />
            <Field
              value={b.color ?? ''}
              onCommit={(v) =>
                edit((d) => {
                  if (v.trim()) btn(d).color = v.trim()
                  else delete btn(d).color
                })
              }
            />
          </label>
          {del}
        </>
      )
    }
    const p = el.snaps[i]
    if (!p) return null
    return (
      <>
        <h4>{t('table.edit.kind.snap')}</h4>
        {position(p, (x, y) =>
          edit((d) => {
            d.areas[ai].snaps[i].x = x
            d.areas[ai].snaps[i].y = y
          })
        )}
        <label>
          {t('table.edit.rotate')}
          <Field
            type="number"
            width={64}
            value={String(p.rotate)}
            onCommit={(v) =>
              !isNaN(Number(v)) &&
              edit((d) => (d.areas[ai].snaps[i].rotate = Math.round(Number(v))))
            }
          />
        </label>
        <RuleEditor
          rule={p.rule}
          sets={setNames}
          onChange={(r) => edit((d) => (d.areas[ai].snaps[i].rule = r))}
        />
        <label>
          {t('table.edit.label')}
          <Field value={p.label} onCommit={(v) => edit((d) => (d.areas[ai].snaps[i].label = v))} />
        </label>
        {del}
      </>
    )
  })()

  const tabCount = (k: PanelTab): number =>
    k === 'areas'
      ? schema.areas.length
      : k === 'autos'
        ? (schema.automations?.length ?? 0)
        : k === 'scores'
          ? (schema.scores?.length ?? 0)
          : k === 'questions'
            ? (schema.questions?.length ?? 0)
            : k === 'bots'
              ? (bots?.list.length ?? 0)
              : 0
  // regole e bot stanno dietro «Regole e bot…», se lo schema non li usa già
  const used = (g: (typeof TAB_GROUPS)[number]): boolean =>
    g.id === 'setup' ||
    (g.id === 'rules' && !!schema.flow) ||
    (g.tabs as readonly PanelTab[]).some((k) => tabCount(k) > 0)
  const shownGroups = TAB_GROUPS.filter((g) => moreGroups || used(g) || groupOf(tab).id === g.id)
  return (
    <div className="table-edit-panel">
      {schema.bad.length > 0 && (
        <p className="error">{t('table.edit.bad', { n: schema.bad.length })}</p>
      )}
      <nav className="table-edit-groups" role="tablist">
        {shownGroups.map((g) => {
          const on = groupOf(tab).id === g.id
          const n = (g.tabs as readonly PanelTab[]).reduce((sum, k) => sum + tabCount(k), 0)
          return (
            <button
              key={g.id}
              role="tab"
              aria-selected={on}
              className={on ? 'active' : undefined}
              // si torna all'ultima scheda aperta del gruppo
              onClick={() => !on && setTab(lastInGroup[g.id] ?? g.tabs[0])}
            >
              {t(`table.edit.group.${g.id}`)}
              {g.id === 'bots' && n ? <span className="table-edit-count">{n}</span> : null}
            </button>
          )
        })}
        {(moreGroups || shownGroups.length < TAB_GROUPS.length) &&
          TAB_GROUPS.some((g) => !used(g)) && (
            <button
              className="link-button table-edit-more"
              aria-expanded={moreGroups}
              title={t(moreGroups ? 'table.edit.lessGroups' : 'level.moreItemsHint')}
              onClick={() => setMoreGroups(!moreGroups)}
            >
              {moreGroups ? '‹' : t('table.edit.moreGroups')}
            </button>
          )}
      </nav>
      {groupOf(tab).tabs.length > 1 && (
        <nav className="table-edit-tabs" role="tablist">
          {(groupOf(tab).tabs as readonly PanelTab[]).map((k) => (
            <button
              key={k}
              role="tab"
              aria-selected={tab === k}
              className={tab === k ? 'active' : undefined}
              onClick={() => setTab(k)}
            >
              {t(`table.edit.tab.${k}`)}
              {tabCount(k) ? <span className="table-edit-count">{tabCount(k)}</span> : null}
            </button>
          ))}
        </nav>
      )}
      {tab !== 'element' && <p className="muted table-help">{t(`table.edit.tabHelp.${tab}`)}</p>}
      {tab === 'element' && (
        <section className="table-edit-section">
          {elementPart}
          {onlyIfPart}
        </section>
      )}
      {tab === 'areas' && areasPart}
      {tab === 'table' && tablePart}
      {tab === 'questions' && questionsPart}
      {tab === 'bots' && bots && (
        <BotPanel
          schema={schema}
          table={bots.table}
          bots={bots.list}
          onSave={bots.onSave}
          onDelete={bots.onDelete}
          initial={bots.initial}
          fields={[
            ...new Set([
              ...Object.values(fields).flat(),
              ...sets.flatMap((x) =>
                (x.data?.headers ?? []).filter(
                  (h) => h.trim() && !isCopiesName(h) && h !== copiesColumn(x)
                )
              )
            ])
          ]}
          buttons={[...new Set(schema.areas.flatMap((a) => (a.buttons ?? []).map((b) => b.label)))]}
        />
      )}
      {(tab === 'turns' || tab === 'autos' || tab === 'scores' || tab === 'summary') && (
        <FlowPanel
          part={tab}
          schema={schema}
          onChange={onChange}
          preview={cardPreview}
          sets={sets.map((x) => ({
            name: x.name,
            templates: setTemplates[x.name] ?? (x.template ? [x.template] : []),
            // le colonne del foglio e i campi calcolati del template (livelli Valore)
            columns: [
              ...new Set([
                ...(x.data?.headers ?? []).filter(
                  (h) => h.trim() && !isCopiesName(h) && h !== copiesColumn(x)
                ),
                ...(fields[x.name] ?? [])
              ])
            ]
          }))}
        />
      )}
    </div>
  )
}
