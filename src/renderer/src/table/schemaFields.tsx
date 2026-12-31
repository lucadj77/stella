import { useState } from 'react'
import { type CellFace, type CellRule } from '../../../shared/tableSchema'
import { useI18n } from '../i18n/context'
import { PIECE_COLOR_NAMES, PIECE_COLORS } from '../../../shared/table'
import { hexHeight, newSnapGrid, type SnapGrid } from '../../../shared/tableGrid'
import { type TableVariant } from '../../../shared/tableVariants'

// Il pannello dell'editor dello schema del tavolo: il tavolo (giocatori, colore), le aree con le
// loro aree nascoste, e le proprietà dell'elemento scelto. Ogni modifica dà uno schema nuovo.

import {
  SHAPES,
  SEAT_COLOR,
  SEAT_ROW,
  CMP_SHOWN,
  condTerms,
  termText,
  type CondTerm
} from './schemaText'

/** Un campo di testo che cambia lo schema quando si esce o si preme Invio */
/** Le opzioni di un elemento che servono di rado: chiuse di base, aperte se le si è aperte l'ultima volta */
export function More({ children }: { children: React.ReactNode }): React.JSX.Element {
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

export function Field({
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
export function PaintColor({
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

/**
 * La scelta di un colore: la tavolozza dei pezzi, il colore del giocatore (solo nelle aree dei
 * giocatori) e, se c'è, il colore scritto a mano; vuoto = quello predefinito
 */
export function ColorChoice({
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
export function PiecePicker({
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
export function GridEditor({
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

/**
 * «Solo se…» a voci: si aggiunge una condizione scegliendo «Giocatori ?» o una variante («Scopone
 * ?»), poi la si imposta; più condizioni valgono tutte insieme
 */
export function ConditionEditor({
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
export function RuleEditor({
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
