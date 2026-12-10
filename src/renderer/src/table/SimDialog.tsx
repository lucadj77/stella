// «Partite fra bot»: tante partite giocate in memoria dai profili scelti per ogni posto, poi i
// conti (vittorie, punti, giri, partite bloccate) e un resoconto da salvare tra i playtest.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import type { BotProfile } from '../../../shared/tableBot'
import { summarize, type SimGame, type SimSummary } from '../../../shared/tableSim'

const fmt = (n: number): string => (Math.round(n * 10) / 10).toString()

export default function SimDialog({
  players,
  profiles,
  initial,
  seatName,
  table,
  play,
  onSave,
  onClose
}: {
  players: number
  profiles: BotProfile[]
  /** Il profilo di partenza di ogni posto */
  initial: string[]
  seatName(seat: number): string
  /** Il nome del tavolo, per il resoconto */
  table: string
  /** Gioca una partita con questi profili; `first` è chi comincia */
  play(bots: BotProfile[], first: number): SimGame
  onSave(markdown: string, data: object): Promise<void>
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [chosen, setChosen] = useState<string[]>(() =>
    Array.from({ length: players }, (_, k) => initial[k] || profiles[0]?.name || '')
  )
  const [count, setCount] = useState(20)
  const [done, setDone] = useState<SimGame[]>([])
  const [running, setRunning] = useState(false)
  const [saved, setSaved] = useState(false)
  const stop = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const bots = chosen.map((n) => profiles.find((p) => p.name === n) ?? profiles[0])
  const start = (): void => {
    stop.current = false
    setSaved(false)
    setDone([])
    setRunning(true)
    const games: SimGame[] = []
    const step = (): void => {
      // a gruppi, così la finestra resta viva e la barra avanza
      const until = performance.now() + 120
      while (games.length < count && performance.now() < until && !stop.current) {
        try {
          games.push(play(bots, games.length % players))
        } catch (e) {
          games.push({
            ended: false,
            stuck: String(e),
            first: games.length % players,
            rounds: 0,
            totals: [],
            rows: [],
            rules: [],
            actions: 0
          })
        }
      }
      setDone([...games])
      if (games.length < count && !stop.current) timer.current = window.setTimeout(step, 0)
      else setRunning(false)
    }
    timer.current = window.setTimeout(step, 0)
  }

  const sum: SimSummary | null = done.length ? summarize(done, players) : null
  const who = (k: number): string => `${seatName(k)} (${chosen[k]})`
  const pct = (n: number): string => (sum?.ended ? `${Math.round((n / sum.ended) * 100)}%` : '—')

  const report = (): string => {
    if (!sum) return ''
    const out: string[] = []
    out.push(`# ${t('table.sim.reportTitle', { table })}`, '')
    out.push(
      t('table.sim.reportHead', { games: sum.games, ended: sum.ended }),
      '',
      `| ${t('table.sim.seat')} | ${t('table.sim.wins')} | ${t('table.sim.mean')} | ${t('table.sim.min')} | ${t('table.sim.max')} |`,
      '|---|---|---|---|---|',
      ...sum.seats.map(
        (s, k) =>
          `| ${who(k)} | ${fmt(s.wins)} (${pct(s.wins)}) | ${fmt(s.mean)} | ${s.min} | ${s.max} |`
      ),
      ''
    )
    const labels = Object.keys(sum.seats[0]?.rows ?? {})
    if (labels.length) {
      out.push(
        `## ${t('table.sim.rows')}`,
        '',
        `| ${t('table.sim.row')} | ${sum.seats.map((_, k) => who(k)).join(' | ')} |`,
        `|---|${sum.seats.map(() => '---').join('|')}|`,
        ...labels.map((l) => `| ${l} | ${sum.seats.map((s) => fmt(s.rows[l])).join(' | ')} |`),
        ''
      )
    }
    out.push(
      `## ${t('table.sim.position')}`,
      '',
      ...sum.byPosition.map(
        (w, i) => `- ${t('table.sim.positionN', { n: i + 1 })}: ${fmt(w)} (${pct(w)})`
      ),
      '',
      `${t('table.sim.rounds')}: ${fmt(sum.rounds.mean)} (${sum.rounds.min}-${sum.rounds.max})`,
      ''
    )
    if (sum.stuck.length)
      out.push(
        `## ${t('table.sim.stuck')}`,
        '',
        ...sum.stuck.map((s) => `- ${s.count}× ${s.reason}`),
        ''
      )
    out.push(`## ${t('table.sim.rules')}`, '')
    sum.seats.forEach((s, k) => {
      const list = Object.entries(s.rules).sort((a, b) => b[1] - a[1])
      out.push(`- ${who(k)}: ${list.map(([r, n]) => `${r} ${n}`).join(', ') || '—'}`)
    })
    out.push('')
    return out.join('\n')
  }

  // sopra il tavolo e i suoi comandi, non dentro il riquadro del tavolo
  return createPortal(
    <Dialog title={t('table.sim.title')} onClose={onClose} className="table-sim-backdrop">
      <div className="table-sim">
        <p className="muted">{t('table.sim.help')}</p>
        {Array.from({ length: players }, (_, k) => (
          <label key={k} className="table-sim-seat">
            {seatName(k)}
            <select
              value={chosen[k]}
              disabled={running}
              onChange={(e) => setChosen((c) => c.map((x, j) => (j === k ? e.target.value : x)))}
            >
              {profiles.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label className="table-sim-seat">
          {t('table.sim.count')}
          <input
            type="number"
            min={1}
            max={1000}
            value={count}
            disabled={running}
            onChange={(e) => setCount(Math.max(1, Math.min(1000, Number(e.target.value) || 1)))}
          />
        </label>
        <div className="dialog-buttons">
          {running ? (
            <button onClick={() => (stop.current = true)}>{t('table.sim.stop')}</button>
          ) : (
            <button className="primary" onClick={start} disabled={!profiles.length}>
              {t('table.sim.start')}
            </button>
          )}
        </div>
        {(running || done.length > 0) && (
          <progress max={count} value={done.length} className="table-sim-progress" />
        )}
        {sum && (
          <>
            <p>{t('table.sim.reportHead', { games: sum.games, ended: sum.ended })}</p>
            <table className="table-sim-table">
              <thead>
                <tr>
                  <th>{t('table.sim.seat')}</th>
                  <th>{t('table.sim.wins')}</th>
                  <th>{t('table.sim.mean')}</th>
                  <th>{t('table.sim.min')}</th>
                  <th>{t('table.sim.max')}</th>
                </tr>
              </thead>
              <tbody>
                {sum.seats.map((s, k) => (
                  <tr key={k}>
                    <td>{who(k)}</td>
                    <td>
                      {fmt(s.wins)} ({pct(s.wins)})
                    </td>
                    <td>{fmt(s.mean)}</td>
                    <td>{s.min}</td>
                    <td>{s.max}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="muted">
              {t('table.sim.position')}:{' '}
              {sum.byPosition
                .map((w, i) => `${t('table.sim.positionN', { n: i + 1 })} ${pct(w)}`)
                .join(' · ')}
              {' — '}
              {t('table.sim.rounds')}: {fmt(sum.rounds.mean)}
            </p>
            {sum.stuck.length > 0 && (
              <p className="table-sim-stuck">
                {t('table.sim.stuck')}:{' '}
                {sum.stuck
                  .slice(0, 3)
                  .map((s) => `${s.count}× ${s.reason}`)
                  .join(' · ')}
              </p>
            )}
            {!running && (
              <div className="dialog-buttons">
                <button
                  disabled={saved}
                  onClick={() =>
                    void onSave(report(), { summary: sum, profiles: chosen, games: done }).then(
                      () => setSaved(true)
                    )
                  }
                >
                  {saved ? t('table.sim.saved') : t('table.sim.save')}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </Dialog>,
    document.body
  )
}
