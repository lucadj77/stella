// La barra del turno sopra il tavolo: round, fase, passo e chi gioca, con i pulsanti per andare
// avanti. Ogni pulsante chiede un'azione `turn`; chi gioca la vede nel suo colore.

import { TableIcon } from './icons'
import { useState } from 'react'
import { useI18n } from '../i18n/context'
import {
  flowPhases,
  phaseLaps,
  seatOrder,
  turnRights,
  type TableFlow,
  type TableRole,
  type TurnOp,
  type TurnState
} from '../../../shared/tableTurns'

interface Props {
  flow: TableFlow
  turn: TurnState | undefined
  players: number
  role: TableRole
  /** Replay o osservatore: si guarda e basta */
  disabled: boolean
  seatName: (seat: number) => string
  seatColor: (seat: number) => string
  onAct: (op: TurnOp) => void
  /** I bot al tavolo (per l'host): fermarli, farli ripartire, una mossa sola */
  bots?: { paused: boolean; onToggle: () => void; onStep: () => void }
  /** Prima dell'inizio: apre la scelta di chi gioca ogni posto (persona o bot) */
  onPlayers?: () => void
}

/** Un colore chiaro, su cui serve una scritta scura */
function light(hex: string): boolean {
  const m = /^#([0-9a-f]{6})$/i.exec(hex)
  if (!m) return true
  const n = parseInt(m[1], 16)
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) >= 128
}

export default function TurnBar({
  flow,
  turn,
  players,
  role,
  disabled,
  seatName,
  seatColor,
  onAct,
  bots,
  onPlayers
}: Props): React.JSX.Element {
  const { t } = useI18n()
  const phases = flowPhases(flow)
  const [choice, setChoice] = useState(0)
  const [fix, setFix] = useState<{
    round: number
    phase: number
    step: number
    active: number
  } | null>(null)
  const chip = (seat: number, extra?: string): React.JSX.Element => {
    const c = seatColor(seat)
    return (
      <span
        key={seat}
        className={`table-turn-chip${extra ? ` ${extra}` : ''}`}
        style={{ background: c, color: light(c) ? '#1b1b1d' : '#ffffff' }}
      >
        {seatName(seat)}
      </span>
    )
  }
  const admin = role === 'admin' && !disabled
  const roundLabel = flow.roundLabel || t('table.turn.round')

  if (!turn) {
    return (
      <div className="table-turn">
        <span className="muted table-turn-wait">{t('table.turn.notStarted')}</span>
        {flow.first === 'choose' && (
          <label>
            {t('table.turn.firstPlayer')}
            <select value={choice} onChange={(e) => setChoice(Number(e.target.value))}>
              {Array.from({ length: players }, (_, k) => (
                <option key={k} value={k}>
                  {seatName(k)}
                </option>
              ))}
            </select>
          </label>
        )}
        {onPlayers && (
          <button type="button" title={t('table.bot.playersHint')} onClick={onPlayers}>
            {t('table.bot.players')}
          </button>
        )}
        <button
          className="primary"
          disabled={disabled || role === 'observer'}
          onClick={() =>
            onAct({
              op: 'start',
              first:
                flow.first === 'choose'
                  ? choice
                  : flow.first === 'random'
                    ? Math.floor(Math.random() * players)
                    : Math.min(players, flow.first) - 1
            })
          }
        >
          <TableIcon n="start" />
          {t('table.turn.start')}
        </button>
      </div>
    )
  }

  const phase = phases[turn.phase]
  const rights = turnRights(flow, turn, role, disabled)
  const lastStep = phase.mode === 'turn' && turn.step >= phase.steps.length - 1
  return (
    <div className="table-turn">
      {turn.ended ? (
        <strong>{t('table.turn.ended')}</strong>
      ) : (
        <>
          <strong>
            {roundLabel} {turn.round}
            {flow.maxRounds !== null ? `/${flow.maxRounds}` : ''}
          </strong>
          {phase.name && <span>{phase.name}</span>}
          {phaseLaps(phase) > 1 && (
            <span className="table-turn-step">
              {t('table.turn.lapOf', { n: (turn.lap ?? 0) + 1, of: phaseLaps(phase) })}
            </span>
          )}
          {phase.mode === 'turn' && turn.active !== null && (
            <>
              {chip(turn.active, 'active')}
              {phase.steps.length > 0 && (
                <span className="table-turn-step">
                  {t('table.turn.stepOf', {
                    n: turn.step + 1,
                    of: phase.steps.length,
                    name: phase.steps[turn.step]
                  })}
                </span>
              )}
            </>
          )}
          {phase.mode === 'simultaneous' &&
            seatOrder(flow, players, turn.first).map((s) =>
              rights.done(s) ? (
                <button
                  key={s}
                  className="table-turn-done"
                  onClick={() => onAct({ op: 'done', seat: s })}
                  title={t('table.turn.doneHint')}
                >
                  {chip(s)} <span className="table-btn-label">{t('table.turn.done')}</span>
                </button>
              ) : (
                chip(s, turn.done.includes(s) || turn.passed.includes(s) ? 'finished' : 'waiting')
              )
            )}
          {turn.passed.length > 0 && (
            <span className="muted">
              {t('table.turn.passedList', { names: turn.passed.map(seatName).join(', ') })}
            </span>
          )}
          {rights.step && !lastStep && (
            <button onClick={() => onAct({ op: 'step' })} title={t('table.turn.next')}>
              <TableIcon n="next" />
              <span className="table-btn-label">{t('table.turn.next')}</span>{' '}
              <span className="table-key-hint">(⏎)</span>
            </button>
          )}
          {rights.end && (
            <button
              className={lastStep ? 'primary' : ''}
              onClick={() => onAct({ op: 'end' })}
              title={t('table.turn.end')}
            >
              <TableIcon n="endTurn" />
              <span className="table-btn-label">{t('table.turn.end')}</span>{' '}
              <span className="table-key-hint">({phase.steps.length ? '⇧⏎' : '⏎'})</span>
            </button>
          )}
          {rights.pass && (
            <button onClick={() => onAct({ op: 'pass' })} title={t('table.turn.pass')}>
              <TableIcon n="pass" />
              <span className="table-btn-label">{t('table.turn.pass')}</span>
            </button>
          )}
          {bots && !disabled && (
            <span className="table-turn-bots">
              <button
                aria-pressed={bots.paused}
                onClick={bots.onToggle}
                title={t(bots.paused ? 'table.bot.resumeHint' : 'table.bot.pauseHint')}
              >
                {t(bots.paused ? 'table.bot.resume' : 'table.bot.pause')}
              </button>
              {bots.paused && (
                <button onClick={bots.onStep} title={t('table.bot.stepHint')}>
                  {t('table.bot.step')}
                </button>
              )}
            </span>
          )}
        </>
      )}
      {admin && (
        <details
          className="table-turn-fix"
          open={fix !== null}
          onToggle={(e) =>
            setFix(
              (e.target as HTMLDetailsElement).open
                ? {
                    round: turn.round,
                    phase: turn.phase,
                    step: turn.step,
                    active: turn.active ?? turn.first
                  }
                : null
            )
          }
        >
          <summary title={t('table.turn.fixHint')}>{t('table.turn.fix')}</summary>
          {fix && (
            <div className="table-turn-fix-panel">
              <label>
                {roundLabel}
                <input
                  type="number"
                  min={1}
                  value={fix.round}
                  onChange={(e) => setFix({ ...fix, round: Math.max(1, Number(e.target.value)) })}
                />
              </label>
              {phases.length > 1 && (
                <label>
                  {t('table.turn.phase')}
                  <select
                    value={fix.phase}
                    onChange={(e) => setFix({ ...fix, phase: Number(e.target.value), step: 0 })}
                  >
                    {phases.map((p, i) => (
                      <option key={i} value={i}>
                        {p.name || i + 1}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {phases[fix.phase].mode === 'turn' && (
                <label>
                  {t('table.turn.activePlayer')}
                  <select
                    value={fix.active}
                    onChange={(e) => setFix({ ...fix, active: Number(e.target.value) })}
                  >
                    {Array.from({ length: players }, (_, k) => (
                      <option key={k} value={k}>
                        {seatName(k)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {phases[fix.phase].mode === 'turn' && phases[fix.phase].steps.length > 0 && (
                <label>
                  {t('table.turn.step')}
                  <select
                    value={fix.step}
                    onChange={(e) => setFix({ ...fix, step: Number(e.target.value) })}
                  >
                    {phases[fix.phase].steps.map((st, i) => (
                      <option key={i} value={i}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <button
                className="primary"
                onClick={() => {
                  onAct({ op: 'set', ...fix })
                  setFix(null)
                }}
              >
                {t('table.turn.apply')}
              </button>
              {!turn.ended && (
                <button
                  className="danger"
                  onClick={() => {
                    onAct({ op: 'finish' })
                    setFix(null)
                  }}
                >
                  {t('table.turn.finish')}
                </button>
              )}
            </div>
          )}
        </details>
      )}
    </div>
  )
}
