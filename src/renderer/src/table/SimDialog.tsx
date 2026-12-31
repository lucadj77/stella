// «Partite fra bot»: tante partite giocate in memoria dai profili scelti per ogni posto, poi i
// conti (vittorie, punti, giri, partite bloccate) e un resoconto da salvare tra i playtest.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import type { BotProfile } from '../../../shared/tableBot'
import {
  SIM_STOPS,
  summarize,
  type SimEvent,
  type SimGame,
  type SimSummary
} from '../../../shared/tableSim'
import { randomSeed } from '../../../shared/model/random'
import type { MessageKey } from '../i18n/en'
import { parseValues, type BalanceChange } from '../../../shared/balance'

const fmt = (n: number): string => (Math.round(n * 10) / 10).toString()

/** Un set del tavolo con il suo foglio, per scegliere che cosa cambiare */
export interface SimSet {
  name: string
  headers: string[]
  /** Il nome di ogni carta, riga per riga */
  names: string[]
}

/** Una serie di partite: com'è ora (change null) o con un valore cambiato */
interface Series {
  change: BalanceChange | null
  games: SimGame[]
}

export default function SimDialog({
  players,
  profiles,
  initial,
  seatName,
  table,
  sets,
  play,
  cardName,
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
  /** I set del tavolo, per gli esperimenti di bilanciamento */
  sets: SimSet[]
  /** Gioca una partita con questi profili; `first` è chi comincia; `change` cambia un valore */
  /**
   * `seed` dà tutti i numeri a caso della partita: con lo stesso seme la partita si rigioca uguale.
   * `trace` riceve la storia della partita, mossa per mossa
   */
  play(
    bots: BotProfile[],
    first: number,
    change: BalanceChange | null,
    seed: number,
    trace?: (e: SimEvent) => void
  ): SimGame
  /** Il nome di una carta, per la storia di una partita */
  cardName(card: { set: string; row: number }): string
  onSave(markdown: string, data: object): Promise<void>
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [chosen, setChosen] = useState<string[]>(() =>
    Array.from({ length: players }, (_, k) => initial[k] || profiles[0]?.name || '')
  )
  // il campo tiene quello che si scrive (anche vuoto, mentre si cancella); si limita fra 1 e 1000
  const [countText, setCountText] = useState('20')
  const count = Math.max(1, Math.min(1000, Math.round(Number(countText)) || 1))
  // il seme della serie: vuoto = uno nuovo a ogni serie; la partita n usa seme + n, in ogni serie
  const [seedText, setSeedText] = useState('')
  const [usedSeed, setUsedSeed] = useState<number | null>(null)
  /** La storia di una partita rigiocata: quale, e i suoi passi */
  const [story, setStory] = useState<{ game: SimGame; n: number; events: SimEvent[] } | null>(null)
  const [onlyStopped, setOnlyStopped] = useState(false)
  const [copied, setCopied] = useState(false)
  const [series, setSeries] = useState<Series[]>([])
  const [running, setRunning] = useState(false)
  const [saved, setSaved] = useState(false)
  // l'esperimento: un set, una colonna, una carta o tutte, e i valori da provare
  const [trying, setTrying] = useState(false)
  const [trySet, setTrySet] = useState(sets[0]?.name ?? '')
  const [tryColumn, setTryColumn] = useState('')
  const [tryRow, setTryRow] = useState<number | null>(null)
  const [tryValues, setTryValues] = useState('')
  const stop = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const set = sets.find((x) => x.name === trySet) ?? sets[0]
  const column = set?.headers.includes(tryColumn) ? tryColumn : (set?.headers[0] ?? '')
  const values = parseValues(tryValues)
  const changes: (BalanceChange | null)[] =
    trying && set && column
      ? [null, ...values.map((value) => ({ set: set.name, column, row: tryRow, value }))]
      : [null]
  const total = count * changes.length
  const bots = chosen.map((n) => profiles.find((p) => p.name === n) ?? profiles[0])
  const start = (): void => {
    stop.current = false
    setSaved(false)
    const all: Series[] = changes.map((change) => ({ change, games: [] }))
    const typed = Math.round(Number(seedText))
    const base = seedText.trim() && Number.isFinite(typed) ? Math.abs(typed) : randomSeed()
    setUsedSeed(base)
    setStory(null)
    setSeries([])
    setRunning(true)
    let k = 0
    const step = (): void => {
      // a gruppi, così la finestra resta viva e la barra avanza
      const until = performance.now() + 120
      while (k < all.length && performance.now() < until && !stop.current) {
        const { games, change } = all[k]
        try {
          // le serie di un esperimento giocano le stesse partite: stesso seme, stesso primo giocatore
          games.push(play(bots, games.length % players, change, base + games.length))
        } catch (e) {
          games.push({
            ended: false,
            stuck: String(e),
            first: games.length % players,
            rounds: 0,
            totals: [],
            rows: [],
            rules: [],
            actions: 0,
            seed: base + games.length
          })
        }
        if (games.length >= count) k++
      }
      setSeries(all.filter((x) => x.games.length).map((x) => ({ ...x, games: [...x.games] })))
      if (k < all.length && !stop.current) timer.current = window.setTimeout(step, 0)
      else setRunning(false)
    }
    timer.current = window.setTimeout(step, 0)
  }

  /** Il nome di una serie: «Com'è ora», «Costo = 3», «Costo di Falegname +1» */
  const label = (c: BalanceChange | null): string => {
    if (!c) return t('table.sim.tryNow')
    // «+1» e «x1.5» si leggono da soli, un valore pieno con «=»
    const value = /^[+\-x×*]/i.test(c.value) ? c.value : `= ${c.value}`
    return c.row === null
      ? t('table.sim.tryLabel', { column: c.column, value })
      : t('table.sim.tryCardLabel', {
          column: c.column,
          card: sets.find((x) => x.name === c.set)?.names[c.row - 1] || `#${c.row}`,
          value
        })
  }
  /** Il motivo di uno stop a parole: quelli della simulazione si traducono, i blocchi del tavolo no */
  const stopText = (reason: string): string =>
    (SIM_STOPS as readonly string[]).includes(reason)
      ? t(
          `table.sim.stop.${reason.replace(/ (\w)/g, (_, c: string) => c.toUpperCase())}` as MessageKey
        )
      : reason
  /** Rigioca una partita con il suo seme e ne raccoglie la storia */
  const tell = (game: SimGame, n: number): void => {
    const events: SimEvent[] = []
    try {
      play(bots, game.first, null, game.seed ?? 0, (e) => events.push(e))
    } catch {
      // la partita che non si gioca ha già il suo motivo nell'elenco
    }
    setCopied(false)
    setStory({ game, n, events })
  }
  const storyLines = (events: SimEvent[]): string[] =>
    events.map((e) => {
      const where = `${t('table.sim.story.round', { n: e.round })}${e.phase ? ` · ${e.phase}` : ''}`
      const what =
        e.kind === 'rule'
          ? e.text
          : e.kind === 'press'
            ? t('table.sim.story.press', { button: e.text })
            : t('table.sim.story.stop', { reason: stopText(e.text) })
      const cards = [...new Set(e.cards.map(cardName))]
      return `${where} · ${seatName(e.seat)}: ${what}${cards.length ? ` (${cards.slice(0, 4).join(', ')}${cards.length > 4 ? '…' : ''})` : ''}${e.totals.length ? ` → ${e.totals.join(' - ')}` : ''}`
    })
  const done = series[0]?.games ?? []
  const sums = series.map((x) => ({ change: x.change, sum: summarize(x.games, players) }))
  const played = series.reduce((n, x) => n + x.games.length, 0)
  const sum: SimSummary | null = done.length ? summarize(done, players) : null
  const who = (k: number): string => `${seatName(k)} (${chosen[k]})`
  const pctOf = (x: SimSummary | null, n: number): string =>
    x?.ended ? `${Math.round((n / x.ended) * 100)}%` : '—'
  const pct = (n: number): string => pctOf(sum, n)
  const experiment = series.length > 1 || (trying && changes.length > 1 && running)

  /** Il confronto fra le serie: una riga per serie */
  const compareLines = (): string[] => [
    `| ${t('table.sim.trySeries')} | ${sums[0].sum.seats.map((_, k) => who(k)).join(' | ')} | ${t('table.sim.rounds')} | ${t('table.sim.stuckCol')} |`,
    `|---|${sums[0].sum.seats.map(() => '---').join('|')}|---|---|`,
    ...sums.map(
      (x) =>
        `| ${label(x.change)} | ${x.sum.seats.map((s) => `${pctOf(x.sum, s.wins)} · ${fmt(s.mean)}`).join(' | ')} | ${fmt(x.sum.rounds.mean)} | ${x.sum.games - x.sum.ended} |`
    )
  ]
  const report = (): string => {
    if (!sum) return ''
    if (sums.length < 2) return seriesReport(sum, `# ${t('table.sim.reportTitle', { table })}`)
    const out: string[] = [
      `# ${t('table.sim.reportTitle', { table })}`,
      '',
      t('table.sim.tryReport', { n: count }),
      '',
      `## ${t('table.sim.compare')}`,
      '',
      t('table.sim.compareHint'),
      '',
      ...compareLines(),
      ''
    ]
    for (const x of sums) out.push(seriesReport(x.sum, `## ${label(x.change)}`, '###'))
    return out.join('\n')
  }
  const seriesReport = (sum: SimSummary, title: string, h = '##'): string => {
    const pct = (n: number): string => pctOf(sum, n)
    const out: string[] = []
    out.push(title, '')
    out.push(
      t('table.sim.reportHead', { games: sum.games, ended: sum.ended }),
      ...(usedSeed !== null ? ['', t('table.sim.seedLine', { seed: usedSeed })] : []),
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
        `${h} ${t('table.sim.rows')}`,
        '',
        `| ${t('table.sim.row')} | ${sum.seats.map((_, k) => who(k)).join(' | ')} |`,
        `|---|${sum.seats.map(() => '---').join('|')}|`,
        ...labels.map((l) => `| ${l} | ${sum.seats.map((s) => fmt(s.rows[l])).join(' | ')} |`),
        ''
      )
    }
    out.push(
      `${h} ${t('table.sim.position')}`,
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
        `${h} ${t('table.sim.stuck')}`,
        '',
        ...sum.stuck.map((s) => `- ${s.count}× ${stopText(s.reason)}`),
        ''
      )
    out.push(`${h} ${t('table.sim.rules')}`, '')
    sum.seats.forEach((s, k) => {
      const list = Object.entries(s.rules).sort((a, b) => b[1] - a[1])
      out.push(`- ${who(k)}: ${list.map(([r, n]) => `${r} ${n}`).join(', ') || '—'}`)
    })
    out.push('')
    return out.join('\n')
  }

  /** Che cosa va nel log: la prima serie com'è ora, e le altre come esperimento */
  const saveData = (): object => ({
    summary: sum,
    ...(usedSeed !== null ? { seed: usedSeed } : {}),
    profiles: chosen,
    games: done,
    ...(sums.length > 1
      ? {
          experiment: {
            series: sums.map((x) => ({
              ...(x.change ? { change: x.change } : {}),
              label: label(x.change),
              summary: x.sum
            }))
          }
        }
      : {})
  })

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
            className="table-sim-count"
            value={countText}
            disabled={running}
            onChange={(e) => setCountText(e.target.value)}
            onBlur={() => setCountText(String(count))}
          />
        </label>
        <label className="table-sim-seat" title={t('table.sim.seedHint')}>
          {t('table.sim.seed')}
          <input
            type="text"
            inputMode="numeric"
            className="table-sim-count"
            value={seedText}
            disabled={running}
            placeholder={usedSeed !== null ? String(usedSeed) : t('table.sim.seedAuto')}
            onChange={(e) => setSeedText(e.target.value.replace(/[^0-9]/g, ''))}
          />
          {usedSeed !== null && !seedText && (
            <button
              type="button"
              className="link"
              disabled={running}
              onClick={() => setSeedText(String(usedSeed))}
            >
              {t('table.sim.seedKeep')}
            </button>
          )}
        </label>
        {sets.length > 0 && (
          <fieldset className="table-sim-try">
            <label className="table-sim-try-on">
              <input
                type="checkbox"
                checked={trying}
                disabled={running}
                onChange={(e) => setTrying(e.target.checked)}
              />
              {t('table.sim.try')}
            </label>
            <p className="muted">{t('table.sim.tryHint')}</p>
            {trying && set && (
              <>
                <label className="table-sim-seat">
                  {t('table.sim.trySet')}
                  <select
                    value={set.name}
                    disabled={running}
                    onChange={(e) => {
                      setTrySet(e.target.value)
                      setTryRow(null)
                    }}
                  >
                    {sets.map((x) => (
                      <option key={x.name} value={x.name}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="table-sim-seat">
                  {t('table.sim.tryColumn')}
                  <select
                    value={column}
                    disabled={running}
                    onChange={(e) => setTryColumn(e.target.value)}
                  >
                    {set.headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="table-sim-seat">
                  {t('table.sim.tryCard')}
                  <select
                    value={tryRow ?? ''}
                    disabled={running}
                    onChange={(e) => setTryRow(e.target.value ? Number(e.target.value) : null)}
                  >
                    <option value="">{t('table.sim.tryAll')}</option>
                    {set.names.map((n, i) => (
                      <option key={i} value={i + 1}>
                        {n || `#${i + 1}`}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="table-sim-seat">
                  {t('table.sim.tryValues')}
                  <input
                    type="text"
                    value={tryValues}
                    disabled={running}
                    placeholder={t('table.sim.tryValuesPlaceholder')}
                    onChange={(e) => setTryValues(e.target.value)}
                  />
                </label>
                <p className="muted">
                  {values.length
                    ? t('table.sim.tryTotal', { series: changes.length, games: total })
                    : t('table.sim.tryValuesHint')}
                </p>
              </>
            )}
          </fieldset>
        )}
        <div className="dialog-buttons">
          {running ? (
            <button onClick={() => (stop.current = true)}>{t('table.sim.stop')}</button>
          ) : (
            <button
              className="primary"
              onClick={start}
              disabled={!profiles.length || (trying && !values.length)}
            >
              {t('table.sim.start')}
            </button>
          )}
        </div>
        {(running || played > 0) && (
          <progress max={total} value={played} className="table-sim-progress" />
        )}
        {experiment && sums.length > 0 && (
          <>
            <p>
              <strong>{t('table.sim.compare')}</strong> · {t('table.sim.compareHint')}
            </p>
            <table className="table-sim-table">
              <thead>
                <tr>
                  <th>{t('table.sim.trySeries')}</th>
                  {sums[0].sum.seats.map((_, k) => (
                    <th key={k}>{who(k)}</th>
                  ))}
                  <th>{t('table.sim.rounds')}</th>
                  <th>{t('table.sim.stuckCol')}</th>
                </tr>
              </thead>
              <tbody>
                {sums.map((x, i) => (
                  <tr key={i}>
                    <td>
                      {label(x.change)}
                      {x.sum.games < count ? ` (${x.sum.games})` : ''}
                    </td>
                    {x.sum.seats.map((s, k) => (
                      <td key={k}>
                        {pctOf(x.sum, s.wins)} · {fmt(s.mean)}
                      </td>
                    ))}
                    <td>{fmt(x.sum.rounds.mean)}</td>
                    <td>{x.sum.games - x.sum.ended}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
        {sum && !experiment && (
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
                  .map((s) => `${s.count}× ${stopText(s.reason)}`)
                  .join(' · ')}
              </p>
            )}
          </>
        )}
        {done.length > 0 && !running && (
          <details className="table-sim-games">
            <summary>{t('table.sim.games', { n: done.length })}</summary>
            <p className="muted">{t('table.sim.gamesHint')}</p>
            {done.some((g) => !g.ended) && (
              <label className="table-sim-try-on">
                <input
                  type="checkbox"
                  checked={onlyStopped}
                  onChange={(e) => setOnlyStopped(e.target.checked)}
                />
                {t('table.sim.onlyStopped')}
              </label>
            )}
            <div className="table-sim-games-list">
              <table className="table-sim-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{t('table.sim.seed')}</th>
                    <th>{t('table.sim.first')}</th>
                    <th>{t('table.sim.rounds')}</th>
                    <th>{t('table.sim.points')}</th>
                    <th>{t('table.sim.result')}</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {done.map((g, i) => {
                    if (onlyStopped && g.ended) return null
                    const top = g.totals.length ? Math.max(...g.totals) : 0
                    const winners = g.totals.flatMap((v, k) => (v === top ? [seatName(k)] : []))
                    return (
                      <tr key={i} className={g.ended ? undefined : 'stopped'}>
                        <td>{i + 1}</td>
                        <td>{g.seed ?? '—'}</td>
                        <td>{seatName(g.first)}</td>
                        <td>{g.rounds}</td>
                        <td>{g.totals.join(' - ') || '—'}</td>
                        <td>
                          {g.ended
                            ? t('table.sim.wonBy', { names: winners.join(', ') })
                            : t('table.sim.story.stop', { reason: stopText(g.stuck ?? '') })}
                        </td>
                        <td>
                          <button
                            type="button"
                            aria-label={`${t('table.sim.story')} ${i + 1}`}
                            onClick={() => tell(g, i + 1)}
                          >
                            {t('table.sim.story')}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {story && (
              <div className="table-sim-story">
                <p>
                  <strong>
                    {t('table.sim.storyTitle', { n: story.n, seed: story.game.seed ?? 0 })}
                  </strong>
                </p>
                <ol>
                  {storyLines(story.events).map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ol>
                {!story.events.length && <p className="muted">{t('table.sim.storyEmpty')}</p>}
                <div className="dialog-buttons">
                  <button
                    type="button"
                    onClick={() =>
                      void navigator.clipboard
                        .writeText(
                          [
                            t('table.sim.storyTitle', {
                              n: story.n,
                              seed: story.game.seed ?? 0
                            }),
                            '',
                            ...storyLines(story.events).map((l, i) => `${i + 1}. ${l}`)
                          ].join('\n') + '\n'
                        )
                        .then(() => setCopied(true))
                    }
                  >
                    {copied ? t('changes.copied') : t('changes.copy')}
                  </button>
                </div>
              </div>
            )}
          </details>
        )}
        {sum && !running && (
          <div className="dialog-buttons">
            <button
              disabled={saved}
              onClick={() => void onSave(report(), saveData()).then(() => setSaved(true))}
            >
              {saved ? t('table.sim.saved') : t('table.sim.save')}
            </button>
          </div>
        )}
      </div>
    </Dialog>,
    document.body
  )
}
