import { useMemo, useState } from 'react'
import type { LoadedProject } from '../../../shared/project'
import { playtestCatalog } from '../../../shared/playtestCatalog'
import { playtestJsonl, playtestMarkdown } from '../../../shared/playtest'
import { physicalRecord, projectData } from '../../../shared/playtestPhysical'
import { messageFromError, type Message } from '../../../shared/messages'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'

const pad = (n: number): string => String(n).padStart(2, '0')
/** La data e l'ora di adesso, come le vuole un campo datetime-local */
const localNow = (): string => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

interface Seat {
  name: string
  score: string
}

/**
 * «Annota una partita al tavolo vero»: chi c'era, quanto è durata, i punti, che cosa si voleva
 * capire e che cosa si è visto. Diventa un playtest come gli altri, con i cambi ai dati dalla
 * partita precedente dello stesso tavolo.
 */
export default function PhysicalPlaytestDialog({
  project,
  onSaved,
  onClose
}: {
  project: LoadedProject
  /** Il playtest scritto: il suo nome e il riassunto */
  onSaved(name: string, text: string): void
  onClose(): void
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const tables = useMemo(() => (project.tables ?? []).map((x) => x.name), [project.tables])
  const [when, setWhen] = useState(localNow)
  const [minutes, setMinutes] = useState('')
  const [rounds, setRounds] = useState('')
  const [table, setTable] = useState(tables.length === 1 ? tables[0] : '')
  const [seats, setSeats] = useState<Seat[]>([
    { name: '', score: '' },
    { name: '', score: '' }
  ])
  const [first, setFirst] = useState(-1)
  const [goal, setGoal] = useState('')
  const [worked, setWorked] = useState('')
  const [problems, setProblems] = useState('')
  const [changes, setChanges] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<Message | null>(null)

  const seat = (i: number, patch: Partial<Seat>): void =>
    setSeats((all) => all.map((s, k) => (k === i ? { ...s, ...patch } : s)))
  const date = new Date(when)
  const valid = !Number.isNaN(date.getTime()) && seats.some((s) => s.name.trim())

  const save = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const l = lang === 'it' ? 'it' : 'en'
      const logs = await window.api.readPlaytestLogs()
      // i posti senza nome e senza punti in fondo alla lista non contano
      const used = seats.filter((s, i) => s.name.trim() || s.score.trim() || i < 1)
      const num = (s: string): number | null => {
        const n = Number(s.replace(',', '.'))
        return s.trim() && Number.isFinite(n) ? n : null
      }
      const { name, record } = physicalRecord(
        project.file.name,
        {
          when: date,
          minutes: num(minutes) ?? 0,
          players: used.map((s) => ({ name: s.name, score: num(s.score) })),
          ...(first >= 0 && first < used.length ? { first } : {}),
          ...(num(rounds) ? { rounds: num(rounds)! } : {}),
          table,
          goal,
          worked,
          problems,
          changes
        },
        projectData(project, playtestCatalog(project)),
        logs,
        l
      )
      const md = playtestMarkdown(record, `${name}.jsonl`, l)
      await window.api.writePlaytest(name, playtestJsonl(record, 'Stella'), md)
      onSaved(name, md)
    } catch (e) {
      setError(messageFromError(e))
      setBusy(false)
    }
  }

  return (
    <Dialog title={t('physical.title')} onClose={onClose} className="physical-backdrop">
      <div className="physical-form">
        <p className="muted small">{t('physical.intro')}</p>
        <div className="physical-row">
          <label>
            <span>{t('physical.when')}</span>
            <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
          </label>
          <label>
            <span>{t('physical.minutes')}</span>
            <input
              type="number"
              min={0}
              className="physical-num"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
          </label>
          <label>
            <span>{t('physical.rounds')}</span>
            <input
              type="number"
              min={0}
              className="physical-num"
              value={rounds}
              onChange={(e) => setRounds(e.target.value)}
            />
          </label>
          {tables.length > 0 && (
            <label title={t('physical.tableHint')}>
              <span>{t('physical.table')}</span>
              <select value={table} onChange={(e) => setTable(e.target.value)}>
                <option value="">{t('physical.tableNone')}</option>
                {tables.map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <label className="physical-wide">
          <span>{t('physical.goal')}</span>
          <input
            type="text"
            value={goal}
            placeholder={t('physical.goalHint')}
            onChange={(e) => setGoal(e.target.value)}
          />
        </label>
        <fieldset className="physical-players">
          <legend>{t('physical.players')}</legend>
          {seats.map((s, i) => (
            <div className="physical-player" key={i}>
              <input
                type="text"
                aria-label={t('physical.playerName', { n: i + 1 })}
                placeholder={t('physical.playerName', { n: i + 1 })}
                value={s.name}
                onChange={(e) => seat(i, { name: e.target.value })}
              />
              <input
                type="number"
                className="physical-num"
                aria-label={t('physical.score', { n: i + 1 })}
                placeholder={t('physical.scoreShort')}
                value={s.score}
                onChange={(e) => seat(i, { score: e.target.value })}
              />
              <label className="physical-first">
                <input
                  type="radio"
                  name="physical-first"
                  checked={first === i}
                  onChange={() => setFirst(i)}
                />
                {t('physical.first')}
              </label>
              {seats.length > 1 && (
                <button
                  title={t('physical.removePlayer')}
                  aria-label={t('physical.removePlayer')}
                  onClick={() => {
                    setSeats((all) => all.filter((_, k) => k !== i))
                    setFirst((f) => (f === i ? -1 : f > i ? f - 1 : f))
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          <button onClick={() => setSeats((all) => [...all, { name: '', score: '' }])}>
            + {t('physical.addPlayer')}
          </button>
        </fieldset>
        {(
          [
            ['worked', worked, setWorked],
            ['problems', problems, setProblems],
            ['changes', changes, setChanges]
          ] as const
        ).map(([key, value, set]) => (
          <label className="physical-wide" key={key}>
            <span>{t(`physical.${key}`)}</span>
            <textarea rows={3} value={value} onChange={(e) => set(e.target.value)} />
          </label>
        ))}
        <p className="muted small">{t('physical.notesHint')}</p>
        {error && <p className="playtest-bad">✗ {t(error)}</p>}
      </div>
      <div className="dialog-buttons">
        <span className="spacer" />
        <button onClick={onClose}>{t('dialog.cancel')}</button>
        <button className="primary" disabled={busy || !valid} onClick={() => void save()}>
          {t('physical.save')}
        </button>
      </div>
    </Dialog>
  )
}
