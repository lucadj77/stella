// La pagina dell'ospite di un tavolo in rete (versione web con ?join=<indirizzo dell'host>): sceglie
// nome e colore, scarica il progetto dall'host, lo apre in memoria e mostra il tavolo, che segue la
// partita dell'host e gli manda le mosse. Vedi src/shared/tableNet.ts.

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AssetsContext,
  LocalizationContext,
  NumberSettingsContext,
  ProjectLanguagesContext,
  SourcesContext,
  StylesContext,
  VariablesContext
} from '../render/assets'
import { useRegisterFonts } from '../render/fonts'
import { localizationOf, projectLanguages } from '../../../shared/model/language'
import { useI18n } from '../i18n/context'
import TableView from './TableView'
import { PIECE_COLORS, SEAT_COLORS, type TableCard } from '../../../shared/table'
import type { LoadedProject } from '../../../shared/project'
import { showPointer } from './pointers'
import { hostCaller } from './net'
import type { NetAsk, NetEvent, NetGame, NetPerson, NetRequest } from '../../../shared/tableNet'

/** Quello che il disegno delle carte prende dal progetto (come in App) */
/**
 * Valori vuoti fissi per i contesti: un `{}` nuovo a ogni giro cambierebbe le facce delle carte
 * (faceBitmapsFor) e le farebbe ridisegnare tutte a ogni mossa, nei progetti senza stili o variabili
 */
const NO_ASSETS: NonNullable<LoadedProject['assets']> = []
const NO_SOURCES: NonNullable<LoadedProject['sources']> = {}
const NO_STYLES: NonNullable<LoadedProject['file']['styles']> = {}
const NO_VARIABLES: NonNullable<LoadedProject['file']['variables']> = {}

function ProjectContexts({
  project,
  children
}: {
  project: LoadedProject
  children: React.ReactNode
}): React.JSX.Element {
  useRegisterFonts(project.fonts)
  const localization = useMemo(() => localizationOf(project.file, project.sets, null), [project])
  const numbers = useMemo(
    () => ({
      languages: project.file.languages,
      numberFormat: project.file.numberFormat,
      numberFormats: project.file.numberFormats
    }),
    [project]
  )
  const languages = useMemo(() => projectLanguages(project.file), [project])
  return (
    <AssetsContext.Provider value={project.assets ?? NO_ASSETS}>
      <SourcesContext.Provider value={project.sources ?? NO_SOURCES}>
        <StylesContext.Provider value={project.file.styles ?? NO_STYLES}>
          <VariablesContext.Provider value={project.file.variables ?? NO_VARIABLES}>
            <LocalizationContext.Provider value={localization}>
              <NumberSettingsContext.Provider value={numbers}>
                <ProjectLanguagesContext.Provider value={languages}>
                  {children}
                </ProjectLanguagesContext.Provider>
              </NumberSettingsContext.Provider>
            </LocalizationContext.Provider>
          </VariablesContext.Provider>
        </StylesContext.Provider>
      </SourcesContext.Provider>
    </AssetsContext.Provider>
  )
}

/** La risposta di /api/hello: il tavolo prima di entrare */
interface Hello {
  project?: unknown
  pin?: unknown
  palette?: unknown
  taken?: unknown
  seats?: unknown
}

interface Saved {
  id?: string
  name: string
  color: string
}

export default function GuestApp({ host }: { host: string }): React.JSX.Element {
  const { t } = useI18n()
  const key = `stella.guest:${host}`
  const [me, setMe] = useState<Saved>(() => {
    try {
      const v = JSON.parse(localStorage.getItem(key) ?? 'null')
      if (v && typeof v.name === 'string') return v
    } catch {
      // niente
    }
    return { name: '', color: PIECE_COLORS[Math.floor(Math.random() * 6)] }
  })
  const [phase, setPhase] = useState<'join' | 'loading' | 'playing' | 'ended'>('join')
  const [error, setError] = useState<string | null>(null)
  const [project, setProject] = useState<LoadedProject | null>(null)
  const [you, setYou] = useState<NetPerson | null>(null)
  const [people, setPeople] = useState<NetPerson[]>([])
  const [game, setGame] = useState<NetGame | null>(null)
  const [lost, setLost] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  /** Le facce nascoste mandate dall'host mentre si guarda un pezzo coperto */
  const [faces, setFaces] = useState<Record<string, TableCard>>({})
  /** La domanda dell'host per un'automazione della propria mossa (conferma o scelta di un pezzo) */
  const [ask, setAsk] = useState<NetAsk | null>(null)
  const [projectName, setProjectName] = useState('')
  /** I colori che l'amministratore lascia scegliere, e quelli già presi */
  const [palette, setPalette] = useState<string[]>(SEAT_COLORS)
  const [taken, setTaken] = useState<string[]>([])
  /** I posti del tavolo e chi li tiene (null = libero) */
  const [seatList, setSeatList] = useState<{ name: string; color: string; held: string | null }[]>(
    []
  )
  /** Il posto scelto: un numero da 0, o osservatore; null = il primo libero */
  const [want, setWant] = useState<number | 'observer' | null>(null)
  /** Serve un codice per entrare, e quello scritto */
  const [needPin, setNeedPin] = useState(false)
  const [pin, setPin] = useState('')
  const source = useRef<{ done: boolean } | null>(null)
  /** Le richieste all'host: dirette o attraverso il ripetitore */
  const call = useMemo(() => hostCaller(host), [host])

  useEffect(() => {
    void call('/api/hello')
      .then((r) => r.json() as Promise<Hello>)
      .then((h) => {
        setProjectName(String(h.project ?? ''))
        setNeedPin(!!h.pin)
        const pal: string[] = Array.isArray(h.palette) && h.palette.length ? h.palette : SEAT_COLORS
        const used: string[] = Array.isArray(h.taken) ? h.taken : []
        setPalette(pal)
        setTaken(used)
        if (Array.isArray(h.seats)) setSeatList(h.seats)
        // un colore fuori dalla tavolozza o già preso diventa il primo libero
        setMe((m) =>
          pal.includes(m.color) && (!used.includes(m.color) || m.id)
            ? m
            : { ...m, color: pal.find((c) => !used.includes(c)) ?? pal[0] }
        )
      })
      .catch(() => undefined)
    return () => {
      if (source.current) source.current.done = true
    }
  }, [call])

  const join = async (): Promise<void> => {
    setError(null)
    setPhase('loading')
    try {
      const r = await call('/api/join', {
        method: 'POST',
        body: JSON.stringify({ ...me, pin, ...(want !== null ? { role: want } : {}) })
      })
      if (!r.ok) {
        const why = String(((await r.json().catch(() => ({}))) as { error?: unknown }).error ?? '')
        setPhase('join')
        setError(
          why === 'pin'
            ? t('table.guest.badPin')
            : why === 'full'
              ? t('table.guest.full')
              : r.status === 429
                ? t('table.guest.busy')
                : t('table.guest.failed', { url: host, error: `HTTP ${r.status}` })
        )
        return
      }
      const person = ((await r.json()) as { person: NetPerson }).person
      const saved = { id: person.id, name: person.name, color: person.color }
      setMe(saved)
      localStorage.setItem(key, JSON.stringify(saved))
      setYou(person)
      // il progetto dell'host, aperto in memoria
      const zip = new Uint8Array(await (await call('/api/project.zip')).arrayBuffer())
      const folder = await window.api.extractProjectZip(zip, '/.guest', `table-${Date.now()}`)
      setProject(await window.api.loadProject(folder))
      // gli aggiornamenti: si chiede «cosa c'è dopo l'ultimo»; la risposta arriva appena c'è
      const stop = { done: false }
      source.current = stop
      const onEvent = (e: NetEvent): void => {
        if (e.type === 'hello') {
          setYou(e.you)
          setPeople(e.people)
          setGame(e.game)
        } else if (e.type === 'game') {
          setGame(e.game)
          // il tavolo è cambiato: le facce guardate prima potrebbero non valere più
          setFaces({})
        } else if (e.type === 'people') {
          setPeople(e.people)
          if (e.you) setYou(e.you)
        } else if (e.type === 'notice') setNotice(e.text)
        else if (e.type === 'face') setFaces((f) => ({ ...f, [e.id]: e.card }))
        else if (e.type === 'point') showPointer(e.pointer)
        else if (e.type === 'ask') setAsk(e.ask)
        else if (e.type === 'askDone') setAsk((a) => (a?.id === e.id ? null : a))
        else if (e.type === 'bye') {
          stop.done = true
          setPhase('ended')
        }
      }
      void (async () => {
        let last = -1
        while (!stop.done) {
          try {
            const r = await call(`/api/poll?id=${encodeURIComponent(person.id)}&after=${last}`)
            if (!r.ok) throw new Error(`HTTP ${r.status}`)
            const got = (await r.json()) as { events: NetEvent[]; last: number }
            setLost(false)
            last = got.last
            for (const e of got.events) if (!stop.done) onEvent(e)
          } catch {
            // l'host non risponde: si riprova fra poco, ripartendo dalla partita intera
            setLost(true)
            last = -1
            await new Promise((ok) => setTimeout(ok, 2000))
          }
        }
      })()
      setPhase('playing')
    } catch (e) {
      setPhase('join')
      setError(
        t('table.guest.failed', {
          url: host,
          error: String((e as Error)?.message ?? e)
        })
      )
    }
  }

  const request = (r: NetRequest): void => {
    if (!you) return
    void call('/api/request', {
      method: 'POST',
      body: JSON.stringify({ id: you.id, ...r })
    }).catch(() => setLost(true))
  }

  if (phase === 'playing' && project && you) {
    if (!game) return <div className="guest-join">{t('table.guest.waiting')}</div>
    if (!(project.tables ?? []).some((x) => x.name === game.table))
      return <div className="guest-join">{t('table.guest.noTable', { name: game.table })}</div>
    return (
      <ProjectContexts project={project}>
        {lost && <div className="banner error">{t('table.guest.lost')}</div>}
        <TableView
          project={project}
          initialTable={game.table}
          guest={{
            you,
            people,
            game,
            request,
            notice,
            clearNotice: () => setNotice(null),
            faces,
            ask,
            answer: (id, ok, piece) => {
              setAsk((a) => (a?.id === id ? null : a))
              request({ kind: 'answer', ask: id, ok, ...(piece ? { piece } : {}) })
            }
          }}
          onClose={() => {
            if (source.current) source.current.done = true
            setPhase('ended')
          }}
          onCreateTable={async () => null}
          onSaveTable={() => undefined}
          onRenameTable={async () => false}
          onPlaytest={() => undefined}
        />
      </ProjectContexts>
    )
  }
  if (phase === 'ended') return <div className="guest-join">{t('table.guest.ended')}</div>
  return (
    <form
      className="guest-join"
      onSubmit={(e) => {
        e.preventDefault()
        if (me.name.trim()) void join()
      }}
    >
      <h2>{t('table.guest.title')}</h2>
      <p className="muted">{t('table.guest.intro', { project: projectName || host })}</p>
      <label>
        {t('table.guest.name')}
        <input
          autoFocus
          value={me.name}
          maxLength={40}
          onChange={(e) => setMe({ ...me, name: e.target.value })}
        />
      </label>
      {needPin && (
        <label>
          {t('table.guest.pin')}
          <input
            value={pin}
            maxLength={20}
            autoComplete="off"
            onChange={(e) => setPin(e.target.value)}
          />
        </label>
      )}
      <div>
        {t('table.guest.color')}
        <div className="guest-colors">
          {palette.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={c}
              aria-pressed={me.color === c}
              disabled={taken.includes(c) && me.color !== c}
              style={{ background: c }}
              onClick={() => setMe({ ...me, color: c })}
            />
          ))}
        </div>
      </div>
      {seatList.length > 0 && (
        <fieldset className="guest-seats">
          <legend>{t('table.guest.seat')}</legend>
          {seatList.map((st, k) => {
            const held =
              st.held === 'host'
                ? t('table.guest.seatHost')
                : st.held === 'bot'
                  ? t('table.guest.seatBot')
                  : st.held
            // il primo posto libero è quello proposto
            const first = seatList.findIndex((x) => !x.held)
            const chosen = want === k || (want === null && k === first)
            return (
              <label key={k} className={held ? 'muted' : undefined}>
                <input
                  type="radio"
                  name="seat"
                  disabled={!!held}
                  checked={chosen && !held}
                  onChange={() => {
                    setWant(k)
                    // il colore del posto, se è fra quelli liberi
                    const c = st.color.toLowerCase()
                    if (palette.includes(c) && !taken.includes(c)) setMe({ ...me, color: c })
                  }}
                />
                {st.name || t('table.seat', { n: k + 1 })}
                {held && ` · ${t('table.guest.seatTaken', { name: held })}`}
              </label>
            )
          })}
          <label>
            <input
              type="radio"
              name="seat"
              checked={want === 'observer' || (want === null && seatList.every((x) => x.held))}
              onChange={() => setWant('observer')}
            />
            {t('table.guest.observer')}
          </label>
        </fieldset>
      )}
      <button className="primary" disabled={!me.name.trim() || phase === 'loading'}>
        {phase === 'loading' ? t('table.guest.loading') : t('table.guest.join')}
      </button>
      {error && <p className="table-score-error">{error}</p>}
    </form>
  )
}
