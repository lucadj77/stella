import { MEDIUM_FROM } from '../../shell/useWidthClass'
import { questionnaireUrl } from '../../../../shared/feedbackLink'
import { useBindContext } from '../../render/assets'
import { useScreenVideos } from '../../videoScreen'
import {
  autoReady,
  pickCandidates,
  runAutomation,
  placeEvents,
  watchesPlaces,
  blockedBy,
  triggered,
  turnEvents,
  type AutoBox,
  type AutoWorld,
  type Automation
} from '../../../../shared/tableAuto'
import {
  botArrows,
  botChoices,
  botCommit,
  botFits,
  botPick,
  botPlay,
  newBotMemory,
  parseBot,
  type BotChoice,
  type BotMemory,
  type BotPlay,
  type BotProfile,
  type BotWorld
} from '../../../../shared/tableBot'
import {
  LABEL_MINS,
  labelFont,
  MSG_LOOK,
  MSG_POS,
  MSG_SIZES,
  type HandPlace,
  type HandView,
  type MsgLook,
  type MsgPos
} from '../prefs'
import { TableIcon } from '../icons'
import {
  flowPhases,
  nextChoices,
  turnRights,
  type TableFlow,
  type TurnOp,
  type TurnState
} from '../../../../shared/tableTurns'
import { snapToGrid } from '../../../../shared/tableGrid'
import { compareGames, type GameGlance } from '../../../../shared/tableFollow'
import { remapGame, rowData, type RowPrints } from '../../../../shared/tableRows'
import { scoreKey, scoreSheet, type ScoreSheet } from '../../../../shared/tableScore'
import {
  cardPoints,
  cardTotals,
  type CardPoints,
  type CardScoreWorld,
  type TableCardScore
} from '../../../../shared/tableCardScore'
import type { PreviewPoint } from '../CardScoreAssistant'
import FeedbackDialog from '../FeedbackDialog'
import { simulateGame, type SimEvent, type SimGame } from '../../../../shared/tableSim'
import { joinAddress, type GuestLink } from '../net'
import {
  seatsFrom,
  signature,
  type NetAsk,
  type NetGame,
  type NetHostEvent,
  type NetPerson,
  type NetRole,
  type NetView,
  type Reserved
} from '../../../../shared/tableNet'
import {
  backRows,
  coveredFrames,
  hiddenFrom,
  personKey,
  viewState,
  type ViewInfo
} from '../../../../shared/tableFilter'
import type { TableNetInfo } from '../../../../shared/api'
import { type TableWriting } from '../TableWriter'
import { askChoice, askConfirm } from '../../components/confirm'
import {
  playtestJsonl,
  playtestMarkdown,
  playtestName,
  rowCode,
  tableRecordFromJsonl,
  type PlaytestActionKind,
  type PlaytestRecord
} from '../../../../shared/playtest'
import { diffData, type DataChanges, type PlaytestData } from '../../../../shared/playtestData'
import { playedCards } from '../../../../shared/playtestCompare'
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useLayoutEffect,
  useRef,
  useState
} from 'react'
import type { LoadedProject } from '../../../../shared/project'
import { applyChange, type BalanceChange } from '../../../../shared/balance'
import { isPageSet } from '../../../../shared/model/template'
import type { ProjectMeta } from '../../../../shared/model/system'
import { randomSeed } from '../../../../shared/model/random'
import { playtestCatalog } from '../../../../shared/playtestCatalog'
import {
  applyAction,
  bagContents,
  BAG_SIZE,
  PIECE_MIN,
  centerOn,
  arrangePlaces,
  pieceById,
  replayTable,
  searchable,
  searchSize,
  squarePlaces,
  type SearchPlace,
  seededRandom,
  riders,
  shuffledOrder,
  takenId,
  topCard,
  genericOf,
  isRemark,
  NOTE_MIN,
  PIECE_COLOR_NAMES,
  PIECE_COLORS,
  SEAT_COLORS,
  rotatedSize,
  type FeedbackAnswer,
  type TableAction,
  type TableActionBody,
  type TableCard,
  type TablePiece,
  type TableState
} from '../../../../shared/table'
import SetupDiagram from '../../render/SetupDiagram'
import { TableFace } from '../GenericFace'
import { inkOn } from '../ink'
import { variableFields } from '../../../../shared/model/variables'
import { walkLayers } from '../../../../shared/model/normalize'
import { showPointer, usePointers } from '../pointers'
import { faceBitmapsFor, setActiveFaces, type FaceSharp } from '../faceBitmaps'
import { setupView } from '../../render/setupGeometry'
import { useI18n } from '../../i18n/context'
import type { MessageKey } from '../../i18n/en'
import { type TrayPick } from '../TableTray'
import {
  anyRule,
  areaElementLines,
  schemaSource,
  writeTableSchema,
  type TableQuestion,
  type TableSchema
} from '../../../../shared/tableSchema'
import {
  iconsWithSnaps,
  parseTags,
  snapPoints,
  type SnapPoint
} from '../../../../shared/model/ttsSnap'
import { bindRow } from '../../../../shared/model/bind'
import {
  addElement,
  addTrayElement,
  copyElement,
  pasteElement,
  type ElementClip,
  areaElements,
  emptySchema,
  moveElement,
  removeElement,
  sameRef,
  elementObject,
  markElements,
  splitForContext,
  type ElementRef,
  type NewKind
} from '../schemaEdit'
import {
  TABLE_FONT,
  accepts,
  gridCells,
  hasNotes,
  layoutFree,
  layoutSetup,
  layoutTable,
  setCopies,
  pieceSize,
  shiftLayout,
  startTable,
  tableLayer,
  tableSources,
  tableBadLines,
  tableCardProblems,
  tableFileSchema,
  seatArea,
  type GameLayout,
  type TableFrame,
  type TableTarget
} from '../start'
import {
  applyVariants,
  cleanPicks,
  conditionLabel,
  conditionOf,
  conditionsOf,
  negateCondition,
  isPicked,
  lineKey,
  hasVariants,
  mergeEdited,
  variantsChanged,
  variantAvailable,
  type VariantChoice
} from '../../../../shared/tableVariants'
import {
  MIN_K,
  MAX_K,
  FIT_MARGIN,
  DRAG_SLOP,
  HOLD_MS,
  HOLD_SLOP,
  LONG_PRESS_MS,
  DOUBLE_MS,
  PAN_STEP,
  HAND_DEFAULT,
  HAND_VIEW,
  HAND_W_DEFAULT,
  OTHER_HAND_SCALE,
  unionBox,
  LENS_ZOOM,
  SIDE_DEFAULT,
  ViewBox,
  Layer,
  Gesture,
  Peeker,
  sizeNow,
  useTableSize,
  randomIndex,
  lightColor,
  OPTIMISTIC,
  PENDING_MS,
  wantsFaceImages
} from './shared'
import { EyeMark } from './parts'
import { makeScoreWorld } from './scoreWorld' /**
 * Lo stato e i gesti del tavolo di gioco: tutto quello che TableView e i suoi pezzi (view/*.tsx)
 * leggono per disegnarsi. Il JSX sta nei componenti, qui non c'è markup di pagina.
 */
// il tipo di ritorno è dedotto apposta: TableCtl, qui sotto, lo ricava da questa funzione
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export function useTableView({
  project,
  onClose,
  onCreateTable,
  onSaveTable,
  onRenameTable,
  onPlaytest,
  initialTable,
  initialBot,
  guest,
  onHelp
}: {
  project: LoadedProject
  onClose(): void
  /** Apre la finestra Aiuto (F1), come nel resto dell'app */
  onHelp?(): void
  /** Crea un tavolo nuovo (tables/<nome>.table) con un nome libero; dà il nome */
  onCreateTable(text: string): Promise<string | null>
  /** Riscrive un tavolo del progetto */
  onSaveTable(name: string, text: string): void
  /** Un playtest scritto con "End test": va nella sezione Playtest */
  onPlaytest(name: string, text: string): void
  /** Cambia nome a un tavolo del progetto; false se non si può */
  onRenameTable(from: string, to: string): Promise<boolean>
  /** Il tavolo da aprire: quello scelto nella colonna a sinistra */
  initialTable?: string | null
  /** Un profilo di bot da aprire subito in Prepara il tavolo › Bot */
  initialBot?: string | null
  /** Ospite di un tavolo in rete: la partita viene dall'host, le mosse vanno a lui */
  guest?: GuestLink
}) {
  const { t, lang } = useI18n()
  const { sets, templates } = project
  const meta = useMemo<ProjectMeta>(
    () => ({
      name: project.file.name,
      ...(project.file.author ? { author: project.file.author } : {}),
      ...(project.file.version ? { version: project.file.version } : {})
    }),
    [project.file.name, project.file.author, project.file.version]
  )
  const sources = useMemo(
    () => tableSources(project.documents ?? [], project.tables ?? []),
    [project.documents, project.tables]
  )
  const [game, setGame] = useState(() => ({
    source: Math.max(
      0,
      sources.findIndex((s) => s.kind === 'table' && s.doc === initialTable)
    ),
    seed: randomSeed(),
    players: 0,
    /** Le varianti scelte (righe `variant` del tavolo) */
    picks: {} as Record<string, string | boolean>
  }))
  const source = sources[game.source] ?? sources[0]
  /**
   * I profili dei bot riletti dal disco: si cambiano spesso in un altro programma (o da un agente)
   * mentre il tavolo è aperto, quindi si rileggono quando si torna nella finestra
   */
  const [diskBots, setDiskBots] = useState<{ name: string; text: string }[] | null>(null)
  useEffect(() => {
    if (guest) return
    let alive = true
    const read = (): void => {
      window.api
        .listBots?.()
        .then((list) => {
          if (alive) setDiskBots(list)
        })
        .catch(() => {})
    }
    read()
    window.addEventListener('focus', read)
    return () => {
      alive = false
      window.removeEventListener('focus', read)
    }
  }, [guest])
  /** I profili dei bot (tables/bot/*.bot) che possono giocare su questo tavolo */
  const botProfiles = useMemo<BotProfile[]>(
    () =>
      (diskBots ?? project.bots ?? [])
        .map((b) => parseBot(b.text, b.name))
        .filter((b) => source?.kind !== 'table' || botFits(b, source.doc)),
    [diskBots, project.bots, source?.kind, source?.doc]
  )
  /** I tag TTS delle carte, per le regole delle caselle che guardano i bot (riempito più avanti) */
  const tagsRef = useRef<Map<string, string[]>>(new Map())
  // nome e colore di ogni giocatore: restano per la volta dopo e vanno nella partita salvata
  const [seats, setSeats] = useState<{ name: string; color: string; bot?: string }[]>(() => {
    try {
      const v = JSON.parse(localStorage.getItem('stella.tableSeats') ?? '[]')
      return Array.isArray(v) ? v : []
    } catch {
      return []
    }
  })
  useEffect(() => localStorage.setItem('stella.tableSeats', JSON.stringify(seats)), [seats])
  /** Il nome di un giocatore: quello scelto, se no «Giocatore N» */
  const seatName = (n: number): string => seats[n]?.name?.trim() || t('table.seat', { n: n + 1 })
  /** Il colore di un giocatore: quello scelto, se no uno della tavolozza */
  /** I colori che si propongono ai giocatori: li decide l'amministratore, restano per la volta dopo */
  const [palette, setPalette] = useState<string[]>(() => {
    try {
      const v = JSON.parse(localStorage.getItem('stella.tablePalette') ?? 'null')
      return Array.isArray(v) && v.length ? v : SEAT_COLORS
    } catch {
      return SEAT_COLORS
    }
  })
  useEffect(() => localStorage.setItem('stella.tablePalette', JSON.stringify(palette)), [palette])
  const seatColor = (n: number): string => seats[n]?.color || palette[n % palette.length]
  // cambia con i nomi e i colori dei posti: le aree si chiamano come i giocatori, e un tavolo può
  // scegliere componenti e aree col colore del posto ({seat.color}); anche i colori di base della
  // tavolozza contano, per i posti che non ne hanno uno loro
  const seatKey = seats.map((x) => `${x.name}|${x.color}`).join('\n') + '\n' + palette.join(',')
  const setSeatField = (n: number, field: 'name' | 'color' | 'bot', value: string): void =>
    setSeats((prev) => {
      const next = [...prev]
      for (let i = 0; i <= n; i++) next[i] ??= { name: '', color: seatColor(i) }
      next[n] = { ...next[n], [field]: value }
      // un posto senza bot non tiene la voce vuota
      if (field === 'bot' && !value) delete next[n].bot
      return next
    })
  // l'elenco cambia (un tavolo nuovo, rinominato): si resta sullo stesso tavolo, senza ricominciare
  const sourceKey = useRef<string | null>(null)
  const keyOf = (s: (typeof sources)[number] | undefined): string =>
    s ? `${s.kind}:${s.doc}:${s.index}` : ''
  useEffect(() => {
    const prev = sourceKey.current
    const now = keyOf(sources[game.source])
    if (prev && prev !== now) {
      const i = sources.findIndex((s) => keyOf(s) === prev)
      if (i >= 0 && i !== game.source) {
        setGame((g) => ({ ...g, source: i }))
        return
      }
    }
    sourceKey.current = now
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sources, game.source])
  // ——— editor dello schema: lo schema in lavorazione sostituisce quello del documento ———
  const [editing, setEditing] = useState<TableSchema | null>(null)
  // i video tutorial: giocare, oppure preparare il tavolo (la scheda del pannello aggiunge i suoi)
  useScreenVideos(
    guest ? null : editing ? ['prep.variants', 'prep.code'] : ['table', 'table.game', 'table.notes']
  )
  const [editHistory, setEditHistory] = useState<TableSchema[]>([])
  /** Le modifiche annullate, da rifare con ↷ o ⇧⌘Z (si perdono alla prima modifica nuova) */
  const [editFuture, setEditFuture] = useState<TableSchema[]>([])
  /** Dove si salva: il documento e quale blocco ```table; null = un documento nuovo */
  const [editTarget, setEditTarget] = useState<{ doc: string; index: number } | null>(null)
  const [editSaved, setEditSaved] = useState(true)
  /** Dove vanno le modifiche: null = in tutti i casi, oppure una voce, un interruttore, `players = n` */
  const [editCtx, setEditCtx] = useState<string | null>(null)
  /** Lo schema com'era quando l'editor si è aperto, per capire cosa è cambiato dentro un caso */
  const editOrig = useRef<TableSchema | null>(null)
  const [editArea, setEditArea] = useState(0)
  const [editSel, setEditSel] = useState<ElementRef | null>(null)
  const [editCells, setEditCells] = useState<{ row: number; col: number }[]>([])
  const changeSchema = (next: TableSchema): void => {
    if (!editing) return
    const before = editing
    setEditHistory((h) => [...h.slice(-49), before])
    setEditFuture([])
    // il colore scelto nella scheda Giocatori si vede subito, anche sopra quello personale
    if (next.color !== before.color) setOwnColor(null)
    setEditing(next)
    setEditSaved(false)
  }
  const range = editing ? editing.players : source?.kind === 'table' ? source.schema.players : null
  const players = range ? Math.min(range.max, Math.max(range.min, game.players || 2)) : 1
  /** I campi calcolati di ogni set (livelli valore o con una formula), per `where=` */
  /** I template di ogni set: il suo e quelli scritti nella colonna `template` delle righe */
  const setTemplates = useMemo(() => {
    const out: Record<string, string[]> = {}
    for (const st of sets) {
      const names = new Set<string>(st.template ? [st.template] : [])
      const i = st.data?.headers.indexOf('template') ?? -1
      if (i >= 0)
        for (const r of st.data?.rows ?? []) {
          const n = (r[i] ?? '').trim()
          if (n && templates.some((x) => x.name === n)) names.add(n)
        }
      out[st.name] = [...names]
    }
    return out
  }, [sets, templates])
  const calcFields = useMemo(() => {
    const out: Record<string, string[]> = {}
    for (const st of sets) {
      // anche i campi dei template scelti dalla colonna `template` (i derivati)
      const names = setTemplates[st.name] ?? []
      const fields = names.flatMap((n) => {
        const tpl = templates.find((x) => x.name === n)
        if (!tpl) return []
        return walkLayers([...tpl.front, ...tpl.back])
          .filter((l) => l.type === 'value' || l.source.kind === 'formula')
          .map((l) => l.name)
      })
      if (fields.length) out[st.name] = [...new Set(fields)]
    }
    return out
  }, [sets, templates, setTemplates])
  /** Le varianti del tavolo e quelle scelte per questa partita */
  const variants = source?.kind === 'table' ? (source.schema.variants ?? []) : []
  const picks = useMemo(
    () => cleanPicks(variants, game.picks),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [source, game.picks]
  )
  const choice = useMemo<VariantChoice>(() => ({ players, picks }), [players, picks])
  /** Le varianti scelte in breve: le voci e gli interruttori accesi */
  const variantLabel = variants
    .filter((v) => variantAvailable(v, players))
    .flatMap((v) =>
      v.options.length ? [String(picks[v.name])] : picks[v.name] === true ? [v.name] : []
    )
    .join(', ')
  /** Lo schema del tavolo per questa partita: con le varianti, solo le righe del caso scelto */
  const tableSchema = useMemo(
    () =>
      source?.kind !== 'table'
        ? null
        : variants.length || hasVariants(source.text)
          ? tableFileSchema(source.text, choice)
          : source.schema,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [source, choice]
  )
  const baseLayout = useMemo<GameLayout | null>(
    () =>
      editing
        ? layoutTable(
            editing,
            players,
            sets,
            templates,
            seatName,
            seatColor,
            project.file.variables
          )
        : !source
          ? null
          : source.kind === 'table' && tableSchema
            ? layoutTable(
                tableSchema,
                players,
                sets,
                templates,
                seatName,
                seatColor,
                project.file.variables
              )
            : source.kind === 'setup'
              ? layoutSetup(source.setup, sets, templates, t('table.hand'))
              : layoutFree(t('table.hand')),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [editing, source, tableSchema, players, sets, templates, t, seatKey]
  )
  /** Una partita riaperta da un file: parte dallo stato salvato, non dallo schema di oggi */
  const [loadedStart, setLoadedStart] = useState<TableState | null>(null)
  const start = useMemo<TableState | null>(
    () =>
      baseLayout
        ? loadedStart && !editing
          ? loadedStart
          : startTable(baseLayout, sets, game.seed)
        : null,
    [baseLayout, sets, game.seed, loadedStart, editing]
  )
  const [actions, setActions] = useState<TableAction[]>([])
  /** L'ospite riceve dall'host lo stato già filtrato per il suo posto, non le mosse da rifare */
  const guestView = !!guest?.game?.view
  /**
   * Le mosse dell'ospite mandate all'host e non ancora tornate: si vedono subito, così un pezzo
   * lasciato non torna indietro in attesa dell'host (`after` = le mosse dell'host quando è partita)
   */
  const [pending, setPending] = useState<{ body: TableActionBody; after: number; t: number }[]>([])
  const sendGuestAction = (body: TableActionBody): void => {
    if (!guest) return
    if (OPTIMISTIC.has(body.type))
      setPending((p) => [...p, { body, after: guest.game?.actions.length ?? 0, t: Date.now() }])
    guest.request({ kind: 'action', body })
  }
  // una mossa rifiutata dall'host (o persa) non resta per sempre
  useEffect(() => {
    if (!pending.length) return
    const id = window.setTimeout(
      () => setPending((p) => p.filter((x) => Date.now() - x.t < PENDING_MS)),
      PENDING_MS
    )
    return () => window.clearTimeout(id)
  }, [pending])
  // l'ospite segue la partita dell'host: tavolo, giocatori, posti, inizio e mosse
  const [seenGuestGame, setSeenGuestGame] = useState<NetGame | null>(null)
  if (guest?.game && seenGuestGame !== guest.game) {
    const g = guest.game
    setSeenGuestGame(g)
    // le mosse già arrivate dall'host non servono più
    if (pending.length) setPending((p) => p.filter((x) => g.actions.length <= x.after))
    setActions(g.actions)
    setLoadedStart(g.start)
    setSeats(g.seats)
    const index = sources.findIndex((x) => x.kind === 'table' && x.doc === g.table)
    if (
      index >= 0 &&
      (index !== game.source ||
        g.players !== game.players ||
        JSON.stringify(g.picks ?? {}) !== JSON.stringify(game.picks))
    )
      setGame((x) => ({ ...x, source: index, players: g.players, picks: g.picks ?? {} }))
  }
  // nell'editor si vede la partita all'inizio, senza le mosse
  /** Il replay: quante azioni si vedono (null = la partita com'è adesso) */
  const [replayAt, setReplayAt] = useState<number | null>(null)
  const state = useMemo(() => {
    if (!start) return null
    if (editing) return start
    if (guestView) {
      // le proprie mosse in viaggio, sopra lo stato mandato dall'host
      let st = start
      for (const [k, x] of pending.entries()) {
        try {
          st = applyAction(st, {
            ...x.body,
            n: actions.length + k + 1,
            at: '',
            by: ''
          } as TableAction)
        } catch {
          // un pezzo che l'host ha già cambiato: si aspetta il suo stato
        }
      }
      return st
    }
    return replayTable(start, replayAt === null ? actions : actions.slice(0, replayAt))
  }, [start, actions, editing, replayAt, guestView, pending])
  /** Il tavolo con le aree com'è adesso: cresciute o spostate dalle mosse */
  const layout = useMemo(
    () => (baseLayout ? shiftLayout(baseLayout, state?.areas) : null),
    [baseLayout, state?.areas]
  )
  // l'amministratore firma come il giocatore di turno (se no il primo), col nome scelto
  const you = seatName(state?.turn?.ended ? 0 : (state?.turn?.active ?? 0))
  /** Chi fa le mosse: il giocatore con cui si guarda il tavolo (l'amministratore è il giocatore 1) */
  const author = useRef<string | null>(null)
  const act = (body: TableActionBody): void => {
    // l'osservatore non tocca il tavolo
    if (lookOnly.current) return
    if (guest) {
      sendGuestAction(body)
      return
    }
    // con automazioni che guardano i posti (on enter @…), la mossa passa da loro
    if (watchesPlaces(layout?.automations) && !isRemark(body)) {
      void runChain(body, null)
      return
    }
    undone.current = []
    setActions((prev) => [
      ...prev,
      {
        ...body,
        n: prev.length + 1,
        at: new Date().toISOString(),
        by: author.current ?? you
      } as TableAction
    ])
  }
  /** I posti nominati dello schema per le automazioni: griglie, zone, mazzi, mani */
  // le variabili del progetto (testi e valori), per `{nome}` nei messaggi delle automazioni
  const projectVars = useMemo(
    () => variableFields(project.file.variables),
    [project.file.variables]
  )
  const placesWorld = useMemo<AutoWorld | null>(() => {
    if (
      !layout ||
      (!layout.automations?.length &&
        !layout.scores?.length &&
        !layout.cardScores?.length &&
        !layout.calcs?.length &&
        !botProfiles.length)
    )
      return null
    const box = (tg: TableTarget): AutoBox => ({
      x: tg.x,
      y: tg.y,
      w: tg.w,
      h: tg.h,
      cx: tg.cx,
      cy: tg.cy,
      rotate: tg.rotate,
      ...(tg.rule.face !== 'any' ? { faceUp: tg.rule.face === 'up' } : {}),
      // le regole della casella, per i bot che cercano dove giocare una carta
      ok: (card: TableCard) =>
        accepts(tg.rule, card, tagsRef.current.get(`${card.set}/${card.row}`))
    })
    return {
      place(ref, seat) {
        const name = ref.replace(/^@/, '')
        // prima quello del posto, poi quello comune
        const mine = (x: { seat?: number | null }): boolean => x.seat === seat
        const common = (x: { seat?: number | null }): boolean => x.seat === null
        const cells = layout.targets.filter((tg) => tg.grid === name)
        const own = cells.filter(mine)
        const pick = own.length ? own : cells.filter(common)
        if (pick.length) return { kind: 'cells', cells: pick.map(box) }
        const zones = layout.targets.filter((tg) => tg.ref === name)
        const zone = zones.find(mine) ?? zones.find(common)
        if (zone) return { kind: 'zone', box: box(zone) }
        const piece =
          layout.inits.find((p) => p.name === `${name}#${seat}`) ??
          layout.inits.find((p) => p.name === name)
        if (piece?.name)
          return {
            kind: 'piece',
            name: piece.name,
            home: { x: piece.x, y: piece.y },
            ...(piece.kind === 'card' ? { single: true } : {})
          }
        return null
      },
      hands: (seat) => layout.hands.filter((h) => h.seat === seat),
      // la casella di griglia dove sta il centro del pezzo, per {cell.…} e near= di pick
      cellOf(p) {
        if (p.zone) return undefined
        const tg = layout.targets.find(
          (g) =>
            g.cell &&
            g.grid &&
            g.r &&
            g.c &&
            p.x >= g.x &&
            p.x <= g.x + g.w &&
            p.y >= g.y &&
            p.y <= g.y + g.h
        )
        return tg?.grid && tg.r && tg.c
          ? {
              grid: tg.grid,
              r: tg.r,
              c: tg.c,
              key: `${tg.grid}:${tg.seat ?? ''}:${tg.frame ?? ''}`
            }
          : undefined
      },
      random: (n) => Math.floor(Math.random() * n),
      seatName: (seat) => seatName(seat),
      variable: (name) => projectVars[name],
      variant: (name) => isPicked(name, variants, choice),
      ...(layout.calcs?.length ? { calcs: layout.calcs, players } : {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, seatKey, projectVars, choice, botProfiles.length, players])
  /**
   * Una mossa dei turni e le automazioni che fa scattare (anche a catena, al massimo 20): tutte
   * insieme nel log, dopo l'eventuale conferma di quelle con `ask`
   */
  /** `pick` di un'automazione: i pezzi fra cui scegliere con un clic (o un tocco) */
  const [picking, setPicking] = useState<{
    ids: string[]
    prompt: string
    resolve: (id: string | null) => void
  } | null>(null)
  const pickingRef = useRef(picking)
  pickingRef.current = picking
  /** Fa scegliere un pezzo fra quelli dati; null se si annulla */
  const choosePiece = (ids: string[], prompt: string): Promise<string | null> =>
    new Promise((resolve) => {
      pickingRef.current?.resolve(null)
      setPicking({
        ids,
        prompt,
        resolve: (id) => {
          setPicking(null)
          resolve(id)
        }
      })
    })
  // Esc annulla la scelta
  useEffect(() => {
    if (!picking) return
    const key = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      picking.resolve(null)
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [picking])
  /**
   * Tavolo in rete: le domande (`ask`, `pick`) delle automazioni fatte partire da un ospite, che
   * risponde lui sul suo tavolo. Si annullano se si scollega, dopo qualche minuto o dall'host.
   */
  const guestAsks = useRef(
    new Map<
      string,
      { person: string; ids?: string[]; done: (a: { piece?: string } | null) => void }
    >()
  )
  /** La domanda che l'host aspetta da un ospite, per mostrarla con «Annulla» */
  const [guestWait, setGuestWait] = useState<{ id: string; name: string; auto: string } | null>(
    null
  )
  const GUEST_ASK_MS = 5 * 60 * 1000
  const askGuest = (
    from: { by: string; id: string },
    ask: Omit<NetAsk, 'id'>
  ): Promise<{ piece?: string } | null> =>
    new Promise((resolve) => {
      const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
      let timer: ReturnType<typeof setTimeout> | undefined = undefined
      const done = (a: { piece?: string } | null): void => {
        if (!guestAsks.current.delete(id)) return
        clearTimeout(timer)
        setGuestWait((w) => (w?.id === id ? null : w))
        // la domanda non vale più: l'ospite chiude la sua scelta, se è ancora aperta
        window.api.tableNetAsk(from.id, null, id)
        resolve(a)
      }
      timer = setTimeout(() => done(null), GUEST_ASK_MS)
      guestAsks.current.set(id, { person: from.id, ids: ask.pick?.ids, done })
      setGuestWait({ id, name: from.by, auto: ask.auto })
      window.api.tableNetAsk(from.id, { ...ask, id })
    })
  // chiudendo il tavolo le domande in attesa si annullano
  useEffect(() => {
    const asks = guestAsks.current
    return () => {
      for (const a of [...asks.values()]) a.done(null)
    }
  }, [])
  /**
   * Il pezzo scelto per il `pick` di un'automazione: uno solo possibile, preso subito; null se non
   * ce n'è nessuno o si annulla. Con `from` (la mossa di un ospite) sceglie l'ospite.
   */
  const pickFor = async (
    auto: Automation,
    st: TableState,
    world: AutoWorld,
    seat: number | null,
    card?: TableCard,
    piece?: string,
    from?: { by: string; id: string }
  ): Promise<string | null> => {
    const ids = pickCandidates(auto, st, world, seat, { card, piece }).map((p) => p.id)
    if (ids.length <= 1) return ids[0] ?? null
    if (from) {
      const a = await askGuest(from, {
        auto: auto.name,
        pick: { ids, ...(auto.pick?.prompt ? { prompt: auto.pick.prompt } : {}) }
      })
      return a?.piece ?? null
    }
    return choosePiece(ids, auto.pick?.prompt || t('table.pick.prompt', { name: auto.name }))
  }
  const runTurn = (body: TableActionBody): Promise<void> => runChain(body, null)
  /** Menu Partita: i controlli di blocco delle automazioni spenti per questa partita */
  const [blocksOff, setBlocksOff] = useState(false)
  const blocksOffRef = useRef(false)
  blocksOffRef.current = blocksOff
  /**
   * Una mossa dei turni o la pressione di un pulsante, con le automazioni che fanno scattare: tutto
   * in un colpo solo nel log
   */
  const runChain = async (
    body: TableActionBody | null,
    pressed: { auto: Automation; seat: number | null; piece?: string } | null,
    /** Un ospite del tavolo in rete: firma le mosse e riceve gli avvisi che lo riguardano */
    from?: { by: string; id: string },
    /** Un bot: firma col suo posto; `bot` sono le mosse della regola che ha scelto */
    extra?: { by: string; bot?: { rule: string; steps: TableActionBody[] } }
  ): Promise<void> => {
    if (guest) {
      if (body) sendGuestAction(body)
      else if (pressed) {
        // il pezzo di `pick` lo sceglie l'ospite, sul suo tavolo
        let piece = pressed.piece
        if (pressed.auto.pick && !piece && state && placesWorld) {
          const w: AutoWorld = { ...placesWorld, ...(scoreWorld ? { pieces: scoreWorld } : {}) }
          if (!pickCandidates(pressed.auto, state, w, pressed.seat).length) {
            setGameNotice(t('table.pick.none', { name: pressed.auto.name }))
            return
          }
          piece = (await pickFor(pressed.auto, state, w, pressed.seat)) ?? undefined
          if (!piece) return
        }
        guest.request({
          kind: 'press',
          auto: pressed.auto.name,
          seat: pressed.seat,
          ...(piece ? { piece } : {})
        })
      }
      return
    }
    if ((lookOnly.current && !from) || !state) return
    // le condizioni `if score` leggono il foglio dei punteggi sullo stato di quel momento
    const world: AutoWorld | null = placesWorld && {
      ...placesWorld,
      score: scoreOf,
      ...(scoreWorld ? { pieces: scoreWorld } : {})
    }
    const by = extra?.by ?? from?.by ?? author.current ?? you
    const at = new Date().toISOString()
    const out: TableAction[] = []
    /** Un avviso a chi ha fatto la mossa (l'host lo vede comunque) */
    const tell = (text: string): void => {
      setGameNotice(text)
      if (from) window.api.tableNetNotice(from.id, text)
    }
    let st = state
    const add = (b: TableActionBody, who = by): void => {
      const a = { ...b, n: 0, at, by: who } as TableAction
      out.push(a)
      st = applyAction(st, a)
    }
    const before = st.turn
    const autos = layout?.automations ?? []
    // un'automazione con `block` impedisce di lasciare il momento finché la condizione vale
    // (la correzione dell'amministratore passa sempre)
    if (
      body &&
      st.flow &&
      world &&
      !blocksOffRef.current &&
      !(body.type === 'turn' && (body.op === 'set' || body.op === 'finish'))
    ) {
      const next = applyAction(st, { ...body, n: 0, at, by } as TableAction)
      const stop = blockedBy(autos, turnEvents(st.flow, before, next.turn), st, world)
      if (stop) {
        tell(`⛔ ${stop}`)
        return
      }
    }
    const was0 = st
    if (body) add(body)
    // le mosse di un bot: un'azione sola, firmata dal suo posto
    if (extra?.bot)
      add({ type: 'auto', id: '', name: by, steps: extra.bot.steps, bot: extra.bot.rule })
    const queue = body && st.flow && world ? turnEvents(st.flow, before, st.turn) : []
    // le fini di passo, turno… di questa mossa: i loro blocchi li ha già controllati blockedBy prima
    // della mossa, e dopo non vanno ripetuti (lo stato è già quello del passo nuovo)
    const checked = new Set(queue.filter((ev) => ev.kind.endsWith('.end')))
    // chi ha mosso, per i posti comuni quando non c'è un giocatore di turno
    const moverSeat = Array.from({ length: players }, (_, n) => n).find((n) => seatName(n) === by)
    const mover = moverSeat ?? null
    const placed = (from: TableState): void => {
      if (world && (body?.type !== 'turn' || extra?.bot))
        queue.push(...placeEvents(autos, from, st, world, players, mover))
    }
    if (body || extra?.bot) placed(was0)
    const shown: string[] = []
    let runs = 0
    /** `pick` annullato (o senza pezzi): niente avviso «nulla da fare» */
    let cancelled = false
    /** Esegue un'automazione; false = non ha fatto niente */
    const fire = async (
      auto: Automation,
      seat: number | null,
      button = false,
      skipBlocks = false,
      card?: TableCard,
      piece?: string,
      /** Il pezzo già scelto per `pick` (da un ospite) */
      picked?: string
    ): Promise<boolean> => {
      if (!world || !autoReady(auto, st, world, seat, card, piece)) return false
      // la conferma la dà chi ha fatto la mossa: un ospite sul suo tavolo
      if (
        auto.ask &&
        !(from
          ? await askGuest(from, { auto: auto.name })
          : await askConfirm({
              title: t('table.auto.askTitle', { name: auto.name }),
              message: t('table.auto.askMessage'),
              ok: t('table.auto.askOk')
            }))
      )
        return false
      // pick: chi la fa partire sceglie un pezzo, che diventa @this
      if (auto.pick) {
        const ok = pickCandidates(auto, st, world, seat, { card, piece })
        if (!ok.length) {
          // nessun pezzo passa i filtri: lo si dice, e l'automazione non parte
          tell(t('table.pick.none', { name: auto.name }))
          cancelled = true
          return false
        }
        const id = picked
          ? ok.find((p) => p.id === picked)?.id
          : await pickFor(auto, st, world, seat, card, piece, from)
        if (!id) {
          cancelled = true
          return false
        }
        const chosen = pieceById(st, id)
        piece = id
        card = chosen?.cards.length ? topCard(chosen) : undefined
      }
      const run = runAutomation(auto, st, world, seat, { skipBlocks, card, piece })
      // niente da fare (es. mercato già pieno): non si registra nulla
      if (!run || (!run.steps.length && !run.messages.length && !run.logs.length)) return false
      // un'automazione che manda avanti il turno (end turn, next step) rispetta i `block` come i
      // pulsanti del turno: se uno ferma il passaggio, il turno resta dov'è e si vede il perché
      if (st.flow && run.steps.some((b) => b.type === 'turn')) {
        let s2 = st
        for (let i = 0; i < run.steps.length; i++) {
          const b = run.steps[i]
          const next = applyAction(s2, { ...b, n: 0, at: '', by: '' } as TableAction)
          if (b.type === 'turn' && !blocksOffRef.current) {
            const stop = blockedBy(autos, turnEvents(st.flow, s2.turn, next.turn), s2, world)
            if (stop) {
              run.steps = run.steps.slice(0, i)
              run.messages.push(`⛔ ${stop}`)
              break
            }
          }
          s2 = next
        }
      }
      runs++
      const was = st.turn
      const wasState = st
      add({
        type: 'auto',
        id: '',
        name: auto.name,
        steps: run.steps,
        ...(button ? { button: true } : {}),
        ...(run.messages.length ? { messages: run.messages } : {}),
        ...(run.logs.length ? { logs: run.logs } : {})
      })
      shown.push(...run.messages)
      // un'automazione che manda avanti il turno fa scattare le altre
      if (st.flow && st.turn !== was) {
        const evs = turnEvents(st.flow, was, st.turn)
        // le fini già controllate qui sopra non ripetono il loro blocco come messaggio
        for (const ev of evs) if (ev.kind.endsWith('.end')) checked.add(ev)
        queue.push(...evs)
      }
      // e quelle che guardano i posti che ha cambiato
      if (world) queue.push(...placeEvents(autos, wasState, st, world, players, mover))
      return true
    }
    if (
      pressed &&
      !(await fire(pressed.auto, pressed.seat, true, false, undefined, undefined, pressed.piece))
    ) {
      if (!cancelled) tell(t('table.button.nothing', { name: pressed.auto.name }))
      return
    }
    while (queue.length && runs < 20) {
      const ev = queue.shift()!
      for (const auto of triggered(autos, ev)) {
        if (runs >= 20) break
        await fire(auto, ev.seat, false, checked.has(ev), ev.card, ev.piece)
      }
    }
    // il segnalino del primo giocatore va da solo nell'area di chi è diventato primo
    const mk = st.flow?.firstMarker
    if (mk && st.turn && !st.turn.ended && (!before || before.first !== st.turn.first)) {
      const to = markerSpot(st, mk, st.turn.first)
      if (to)
        add(
          {
            type: 'auto',
            id: '',
            name: t('table.turn.marker'),
            steps: [{ type: 'move', id: to.id, x: to.x, y: to.y }]
          },
          by
        )
    }
    if (!out.length) return
    undone.current = []
    setActions((prev) => [...prev, ...out.map((a, k) => ({ ...a, n: prev.length + k + 1 }))])
    if (shown.length) {
      setGameNotice(shown.join(' · '))
      // gli avvisi delle automazioni sono per tutti
      if (hosting) window.api.tableNetNotice(null, shown.join(' · '))
    }
  }
  /** L'area dove si mostra «1st»: quella del primo giocatore, se lo schema non ha un segnalino */
  const firstFrame = (() => {
    const tu = state?.turn
    if (!tu || tu.ended || !state?.flow || state.flow.firstMarker) return undefined
    return layout?.frames.find((fr) => fr.seat === tu.first && !fr.hidden)
  })()
  /**
   * Dove va il segnalino del primo giocatore: l'angolo in alto a destra della prima area visibile
   * del posto; null se il pezzo non c'è sul tavolo o è già lì
   */
  const markerSpot = (
    s: TableState,
    name: string,
    seat: number
  ): { id: string; x: number; y: number } | null => {
    const p = s.pieces.find((q) => !q.zone && (q.name === name || q.name === `${name}#${seat}`))
    const f = layout?.frames.find((fr) => fr.seat === seat && !fr.hidden)
    if (!p || !f) return null
    if (p.x >= f.x && p.x <= f.x + f.w && p.y >= f.y && p.y <= f.y + f.h) return null
    // un angolo libero (prima in alto a destra), se no quello in alto a destra comunque
    const m = 3
    const dx = Math.min(p.w / 2 + m, f.w / 2)
    const dy = Math.min(p.h / 2 + m, f.h / 2)
    const spots = [
      { x: f.x + f.w - dx, y: f.y + dy },
      { x: f.x + dx, y: f.y + dy },
      { x: f.x + f.w - dx, y: f.y + f.h - dy },
      { x: f.x + dx, y: f.y + f.h - dy }
    ]
    const free = (c: { x: number; y: number }): boolean =>
      !s.pieces.some(
        (q) =>
          q.id !== p.id &&
          !q.zone &&
          Math.abs(q.x - c.x) < (q.w + p.w) / 2 &&
          Math.abs(q.y - c.y) < (q.h + p.h) / 2
      )
    return { id: p.id, ...(spots.find(free) ?? spots[0]) }
  }
  /** La mossa nel colore del giocatore che l'ha fatta (se è uno dei posti) */
  const logSeatStyle = (by: string): React.CSSProperties | undefined => {
    const k = Array.from({ length: players }, (_, n) => n).find((n) => seatName(n) === by)
    return k === undefined ? undefined : ({ '--seat': seatColor(k) } as React.CSSProperties)
  }
  /** I nomi dei giocatori nel testo di una mossa diventano chip nel loro colore */
  const logChips = (text: string): React.ReactNode => {
    const names = Array.from({ length: players }, (_, n) => ({ n, name: seatName(n) }))
      .filter((x) => x.name)
      .sort((a, b) => b.name.length - a.name.length)
    if (!names.length) return text
    const esc = (x: string): string => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const re = new RegExp(`(${names.map((x) => esc(x.name)).join('|')})`, 'g')
    return text.split(re).map((part, k) => {
      const hit = k % 2 === 1 ? names.find((x) => x.name === part) : undefined
      return hit ? (
        <span
          key={k}
          className="table-log-chip"
          style={
            {
              '--seat': seatColor(hit.n),
              '--seat-text': lightColor(seatColor(hit.n)) ? '#1d1d1f' : '#fff'
            } as React.CSSProperties
          }
        >
          {part}
        </span>
      ) : (
        part
      )
    })
  }
  const lookOnly = useRef(false)
  /** Le azioni annullate con ⌘Z, da rifare con ⇧⌘Z (si perdono alla prima azione nuova) */
  const undone = useRef<TableAction[]>([])
  const undo = (onlyBy?: string): void => {
    if (guest) {
      guest.request({ kind: 'undo' })
      return
    }
    // le note non si annullano: si toglie l'ultima mossa sul tavolo
    let i = actions.length - 1
    while (i >= 0 && isRemark(actions[i])) i--
    if (lookOnly.current || i < 0) return
    // una mossa dei turni si annulla con le automazioni che ha fatto scattare
    let j = i
    // le mosse di un pulsante o di un bot si annullano da sole
    const head = (a: TableAction): boolean =>
      a.type === 'auto' && (!!a.button || a.bot !== undefined)
    while (j > 0 && actions[j].type === 'auto' && !head(actions[j]) && !isRemark(actions[j - 1]))
      j--
    if (actions[j].type !== 'turn' && !head(actions[j])) j = i
    // un ospite annulla soltanto le sue mosse
    if (onlyBy !== undefined && actions[j].by !== onlyBy) return
    const group = actions.slice(j, i + 1)
    // annullare con dei bot al tavolo li ferma: se no rifarebbero subito la mossa
    if (Array.from({ length: players }, (_, k) => k).some((k) => botOf(k))) setBotPause(true)
    undone.current.push(...[...group].reverse())
    setActions(
      [...actions.slice(0, j), ...actions.slice(i + 1)].map((a, k) => ({ ...a, n: k + 1 }))
    )
  }
  const redo = (): void => {
    if (guest) return
    const a = undone.current.pop()
    if (!a) return
    const group = [a]
    const follows = (x: TableAction | undefined): boolean =>
      x?.type === 'auto' && !x.button && x.bot === undefined
    while (follows(undone.current[undone.current.length - 1])) group.push(undone.current.pop()!)
    setActions((prev) => [...prev, ...group.map((x, k) => ({ ...x, n: prev.length + k + 1 }))])
  }
  // ——— il tavolo in rete: questo computer fa da host ———
  const [hosting, setHosting] = useState<TableNetInfo | null>(null)
  const [netPeople, setNetPeople] = useState<NetPerson[]>([])
  /** Il link appena copiato, per dirlo sul pulsante */
  const [copiedLink, setCopiedLink] = useState<string | null>(null)
  /** I posti che l'host tiene per sé o per un bot: chi entra non li prende */
  const [reserved, setReserved] = useState<Reserved>({})
  /** In rete (host o ospite): chi c'è al tavolo, per la scheda Persone */
  const online = !!hosting || !!guest
  const peopleNow: NetPerson[] = guest ? guest.people : netPeople
  const reservedNow: Reserved = guest ? (guest.game?.reserved ?? {}) : reserved
  const roleKey = (r: NetPerson['role']): 'table.admin' | 'table.watcher' | 'table.observer' =>
    r === 'admin' ? 'table.admin' : r === 'watcher' ? 'table.watcher' : 'table.observer'
  /** Chi tiene un posto: l'host, un bot, un ospite (id) o nessuno */
  const seatHolder = (k: number): 'host' | 'bot' | string | null =>
    reserved[k] ?? netPeople.find((p) => p.role === k)?.id ?? null
  /** Mette nel posto l'host, un bot, un ospite o nessuno; chi c'era prima va a guardare */
  const holdSeat = (k: number, who: 'host' | 'bot' | string | null): void => {
    const before = seatHolder(k)
    if (before === who) return
    if (before && before !== 'host' && before !== 'bot')
      window.api.tableNetChange(before, { role: 'observer' })
    const next: Reserved = { ...reserved }
    delete next[k]
    if (before === 'host') setRole('admin')
    if (who === 'host') {
      // l'host siede in un posto solo
      for (const [n, v] of Object.entries(next)) if (v === 'host') delete next[Number(n)]
      next[k] = 'host'
      setRole(k)
    } else if (who === 'bot') {
      next[k] = 'bot'
      if (!seats[k]?.bot && botProfiles[0]) setSeatField(k, 'bot', botProfiles[0].name)
    } else if (who) window.api.tableNetChange(who, { role: k })
    setReserved(next)
  }
  /** I posti che nessuno tiene */
  const freeSeats = (): number[] =>
    Array.from({ length: players }, (_, k) => k).filter((k) => !seatHolder(k))
  /** L'inizio della partita aspetta il nuovo numero di posti, dopo aver tolto quelli liberi */
  const startAfter = useRef<{ op: TurnOp; players: number } | null>(null)
  /**
   * L'inizio della partita in rete con posti liberi: si chiede se toglierli (chi siede passa ai primi
   * posti) o aspettare che entri qualcuno
   */
  /** Con `order=choose`: la fine del turno chiede prima a chi tocca */
  const [nextPick, setNextPick] = useState<{ op: TurnOp; choices: number[] } | null>(null)
  const turnAct = (op: TurnOp): void => {
    const choices =
      state?.flow && !('next' in op && op.next !== undefined)
        ? nextChoices(state.flow, state.players ?? players, state.turn, op)
        : []
    if (choices.length) setNextPick({ op, choices })
    else void startTurns(op)
  }
  const startTurns = async (op: TurnOp): Promise<void> => {
    const free = hosting && op.op === 'start' ? freeSeats() : []
    if (!free.length) {
      void runTurn({ type: 'turn', id: '', ...op })
      return
    }
    const held = Array.from({ length: players }, (_, k) => k).filter((k) => !free.includes(k))
    const min = range?.min ?? 1
    const ok = await askConfirm({
      title: t('table.net.freeSeats.title', { n: free.length }),
      message:
        held.length >= min
          ? t('table.net.freeSeats.message', { n: held.length })
          : t('table.net.freeSeats.tooFew', { n: min }),
      ok: t('table.net.freeSeats.remove'),
      cancel: t('table.net.freeSeats.wait')
    })
    if (!ok || held.length < min) return
    // chi siede passa ai primi posti, nell'ordine
    const nextReserved: Reserved = {}
    const nextSeats = held.map((k) => seats[k] ?? { name: '', color: seatColor(k) })
    held.forEach((k, i) => {
      const h = seatHolder(k)
      if (h === 'host' || h === 'bot') nextReserved[i] = h
      else if (h) window.api.tableNetChange(h, { role: i })
      if (h === 'host') setRole(i)
    })
    setReserved(nextReserved)
    setSeats(nextSeats)
    const first = op.op === 'start' && typeof op.first === 'number' ? op.first % held.length : 0
    startAfter.current = { op: { ...op, first } as TurnOp, players: held.length }
    newGame(game.source, held.length)
  }
  const [netOpen, setNetOpen] = useState(false)
  const [netError, setNetError] = useState<string | null>(null)
  const [tunnelBusy, setTunnelBusy] = useState(false)
  /** Quale link pubblico si sta aspettando da Cloudflare (1, 2…); null = nessuno */
  const [tunnelAttempt, setTunnelAttempt] = useState<number | null>(null)
  /** Finiti i tentativi: si aspettano ancora i link già chiesti */
  const [tunnelSlow, setTunnelSlow] = useState(false)
  /** Il codice per entrare della partita aperta, da dire a chi gioca */
  const [netPin, setNetPin] = useState('')
  const startHosting = async (pin = ''): Promise<boolean> => {
    setNetError(null)
    try {
      const info = await window.api.tableNetStart(project.file.name, pin)
      setNetPin(pin)
      setHosting(info)
      setNetPeople(info.people)
      return true
    } catch (e) {
      setNetError(String((e as Error)?.message ?? e))
      return false
    }
  }
  /**
   * La partita nuova in rete: quanti giocatori, se l'host gioca (nome e colore), i bot (nome e
   * colore); gli altri posti restano liberi per chi entra. null = i valori proposti
   */
  type NetSetup = {
    players: number
    me: boolean
    name: string
    color: string
    bots: { name: string; color: string; bot?: string }[]
    /** Il codice per entrare; '' = nessuno */
    pin: string
    /** Continua la partita sul tavolo (mosse, nomi e colori) invece di ricominciare */
    cont: boolean
    /** Continuando: chi tiene ogni posto (host o bot); gli altri sono liberi */
    keep: Reserved
    /** Le varianti della partita nuova */
    picks: Record<string, string | boolean>
  }
  const [netSetup, setNetSetup] = useState<NetSetup | null>(null)
  const setup: NetSetup = netSetup ?? {
    players,
    me: true,
    name: seats[0]?.name ?? '',
    color: seatColor(0),
    bots: [],
    picks,
    pin: '',
    cont: actions.length > 0,
    keep: Object.keys(reserved).length ? reserved : { 0: 'host' }
  }
  const editSetup = (change: Partial<NetSetup>): void => setNetSetup({ ...setup, ...change })
  /** I colori già dati nella partita nuova, tranne quello della voce i (-1 = l'host) */
  const setupColors = (i: number): string[] => [
    ...(setup.me && i !== -1 ? [setup.color] : []),
    ...setup.bots.filter((_, j) => j !== i).map((b) => b.color)
  ]
  const addBot = (): void => {
    const used = setupColors(-2)
    const color =
      palette.find((c) => !used.includes(c)) ?? palette[setup.bots.length % palette.length]
    editSetup({
      bots: [
        ...setup.bots,
        {
          name: `Bot ${setup.bots.length + 1}`,
          color,
          ...(botProfiles[0] ? { bot: botProfiles[0].name } : {})
        }
      ]
    })
  }
  /** Apre la partita in rete come impostata: i posti dell'host e dei bot, poi quelli liberi */
  /** Dove sono gli altri giocatori: nella stessa rete (Wi-Fi) o su Internet (link pubblico) */
  const [netWhere, setNetWhere] = useState<'lan' | 'internet'>('lan')
  const startNetGame = async (where: 'lan' | 'internet'): Promise<void> => {
    if (setup.cont) {
      // si continua: la partita, i nomi e i colori restano; cambia solo chi tiene i posti
      const mine = Object.entries(setup.keep).find(([, w]) => w === 'host')
      setReserved({ ...setup.keep })
      setRole(mine ? Number(mine[0]) : 'admin')
      setNetSetup(null)
      setNetWhere(where)
      const pin = setup.pin.trim()
      if (!(await startHosting(pin))) return
      if (where === 'internet' && !(await openPublic(pin))) await stopHosting()
      return
    }
    const n = setup.players
    const held = [
      ...(setup.me ? [{ name: setup.name.trim(), color: setup.color, who: 'host' as const }] : []),
      ...setup.bots.map((b) => ({
        name: b.name.trim(),
        color: b.color,
        who: 'bot' as const,
        bot: b.bot
      }))
    ].slice(0, n)
    const used = held.map((h) => h.color)
    // i posti liberi tengono i colori di Nomi e colori, se nessuno li ha già presi
    const nextSeats = Array.from({ length: n }, (_, k) => {
      const h = held[k]
      if (h) return { name: h.name, color: h.color, ...('bot' in h && h.bot ? { bot: h.bot } : {}) }
      const mine = seatColor(k)
      const color = !used.includes(mine) ? mine : (palette.find((c) => !used.includes(c)) ?? mine)
      used.push(color)
      return { name: '', color }
    })
    const nextReserved: Reserved = {}
    held.forEach((h, k) => (nextReserved[k] = h.who))
    setSeats(nextSeats)
    setReserved(nextReserved)
    setRole(setup.me ? 0 : 'admin')
    setNetSetup(null)
    newGame(game.source, n, setup.picks)
    setNetWhere(where)
    const pin = setup.pin.trim()
    if (!(await startHosting(pin))) return
    // per Internet si apre subito il link pubblico; chi ci ripensa chiude la partita
    if (where === 'internet' && !(await openPublic(pin))) await stopHosting()
  }
  const stopHosting = async (): Promise<void> => {
    await window.api.tableNetStop()
    setHosting(null)
    setNetPeople([])
  }
  /** Apre il link pubblico (dopo l'avviso); false = non aperto o annullato */
  const openPublic = async (pin = netPin): Promise<boolean> => {
    setNetError(null)
    // prima di aprire il computer a internet si dice cosa succede
    const have = await window.api.tableNetHasTunnel().catch(() => false)
    const ok = await askConfirm({
      title: t('table.net.publicWarn.title'),
      message: [
        t('table.net.publicWarn.what'),
        t(pin ? 'table.net.publicWarn.pin' : 'table.net.publicWarn.noPin'),
        t('table.net.publicWarn.cloudflare'),
        t('table.net.publicWarn.files'),
        ...(have ? [] : [t('table.net.publicWarn.download')])
      ].join('\n\n'),
      ok: t(have ? 'table.net.publicWarn.ok' : 'table.net.publicWarn.okDownload'),
      cancel: t('dialog.cancel')
    })
    if (!ok) return false
    setTunnelBusy(true)
    setTunnelAttempt(null)
    setTunnelSlow(false)
    try {
      const open = await window.api.tableNetTunnel()
      setHosting(
        (h) => h && { ...h, tunnel: open.url, tunnelPage: open.page, tunnelOutdated: open.outdated }
      )
      return true
    } catch (e) {
      const m = String((e as Error)?.message ?? e)
      setNetError(
        m.includes('cloudflared-checksum')
          ? t('table.net.badCloudflared')
          : m.includes('cloudflared-unpublished')
            ? t('table.net.unpublished')
            : m.includes('not hosting') || m.includes('cloudflared-cancelled')
              ? null
              : /cloudflared-(missing|download)/.test(m)
                ? t('table.net.noCloudflared')
                : m
      )
      return false
    } finally {
      setTunnelBusy(false)
      setTunnelAttempt(null)
      setTunnelSlow(false)
    }
  }
  // chiudendo il tavolo si chiude anche la rete
  useEffect(() => () => void window.api.tableNetStop(), [])
  /** Le richieste degli ospiti: le mosse passano dalle automazioni come quelle dell'host */
  /** Una casella o un menu per ogni variante del tavolo */
  const newGame = (index = game.source, n = game.players, p = game.picks): void => {
    undone.current = []
    setActions([])
    setSummaryLive(false)
    setSelected([])
    setLoadedStart(null)
    setGameName(null)
    setBreaks([])
    setGame({ source: index, seed: randomSeed(), players: n, picks: p })
  }

  const catalog = useMemo(() => playtestCatalog(project), [project])
  /** Le impronte delle righe di ogni set adesso: le partite salvate ritrovano così le loro carte */
  const rowPrints = useMemo<RowPrints>(() => {
    const out: RowPrints = {}
    for (const cs of catalog.sets) {
      const data = project.sets.find((x) => x.name === cs.name)?.data
      if (!data) continue
      out[cs.name] = data.rows.map((r, i) => ({
        name: cs.rows[i]?.name ?? '',
        data: rowData(data.headers, r)
      }))
    }
    return out
  }, [catalog, project.sets])
  // ——— partite salvate (games/<nome>.json): dopo il primo salvataggio si salva a ogni mossa ———
  /** Il nome della partita salvata; null = non ancora salvata */
  const [gameName, setGameName] = useState<string | null>(null)
  const [savedGames, setSavedGames] = useState<({ name: string; savedAt: string } & GameGlance)[]>(
    []
  )
  /** La barra della vista in basso a destra, ridotta a un pulsante (si ricorda) */
  const [viewBarClosed, setViewBarClosed] = useState(
    () => localStorage.getItem('table.viewBarClosed') === '1'
  )
  const toggleViewBar = (closed: boolean): void => {
    setViewBarClosed(closed)
    localStorage.setItem('table.viewBarClosed', closed ? '1' : '0')
  }
  /** Quante mosse aveva la partita quando si è scritto il riassunto (per chiedere alla chiusura) */
  const [summaryAt, setSummaryAt] = useState<number | null>(null)
  /** Fine partita premuto: da qui il riassunto si riscrive da solo a ogni risposta o mossa */
  const [summaryLive, setSummaryLive] = useState(false)
  /** Le pause della partita: da quando è stata lasciata a quando è stata ripresa */
  const [breaks, setBreaks] = useState<{ from: string; to: string }[]>([])
  const [gameNotice, setGameNotice] = useState<string | null>(null)
  /**
   * Come compaiono i messaggi del tavolo, per chi guarda (si ricorda su questo computer): una delle
   * 9 posizioni, quanto è trasparente lo sfondo (%) e la grandezza del testo (px)
   */
  const [msgLook, setMsgLook] = useState<MsgLook>(() => {
    try {
      const v = JSON.parse(
        localStorage.getItem('stella.tableMessages') ?? 'null'
      ) as Partial<MsgLook>
      return {
        pos: MSG_POS.includes(v?.pos as MsgPos) ? (v!.pos as MsgPos) : MSG_LOOK.pos,
        clear: typeof v?.clear === 'number' ? Math.min(90, Math.max(0, v.clear)) : MSG_LOOK.clear,
        size: MSG_SIZES.includes(v?.size as number) ? (v!.size as number) : MSG_LOOK.size
      }
    } catch {
      return MSG_LOOK
    }
  })
  useEffect(() => localStorage.setItem('stella.tableMessages', JSON.stringify(msgLook)), [msgLook])
  /**
   * Dimensione minima delle etichette sullo schermo (aree, mazzi, riserve…), in px; 0 = nessuna:
   * seguono lo zoom come il resto del tavolo
   */
  const [labelMin, setLabelMin] = useState(() => {
    const v = Number(localStorage.getItem('stella.tableLabelMin'))
    return LABEL_MINS.includes(v) ? v : 0
  })
  useEffect(() => localStorage.setItem('stella.tableLabelMin', String(labelMin)), [labelMin])
  /** Le preferenze di chi guarda (mano, messaggi, nome e colore): un messaggio d'esempio intanto */
  const [prefsOpen, setPrefsOpen] = useState(false)
  /** Chi entra o esce dalla partita in rete: un avviso, così l'host (e gli altri) se ne accorgono */
  const seenPeople = useRef<Map<string, boolean> | null>(null)
  useEffect(() => {
    if (!online) {
      seenPeople.current = null
      return
    }
    const before = seenPeople.current
    seenPeople.current = new Map(peopleNow.map((p) => [p.id, p.online]))
    if (!before) return
    const said: string[] = []
    for (const p of peopleNow) {
      if (guest && p.id === guest.you.id) continue
      const was = before.get(p.id)
      const as = typeof p.role === 'number' ? seatName(p.role) : t(roleKey(p.role))
      if (p.online && !was) said.push(t('table.people.joined', { name: p.name, as }))
      else if (!p.online && was) said.push(t('table.people.left', { name: p.name }))
    }
    if (said.length) setGameNotice(said.join(' · '))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peopleNow, online])
  // gli avvisi dell'host arrivano all'ospite come i suoi
  const guestNotice = guest?.notice ?? null
  const [seenNotice, setSeenNotice] = useState<string | null>(null)
  if (guestNotice !== seenNotice) {
    setSeenNotice(guestNotice)
    if (guestNotice) setGameNotice(guestNotice)
  }
  useEffect(() => {
    if (guestNotice) guest?.clearNotice()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guestNotice])
  // tavolo in rete, ospite: l'host chiede di confermare (`ask`) o di scegliere un pezzo (`pick`)
  // per un'automazione partita dalla propria mossa, anche a catena
  const guestAsk = guest?.ask ?? null
  useEffect(() => {
    if (!guestAsk || !guest) return
    let open = true
    const answer = (ok: boolean, piece?: string): void => {
      if (!open) return
      open = false
      guest.answer(guestAsk.id, ok, piece)
    }
    if (guestAsk.pick)
      void choosePiece(
        guestAsk.pick.ids,
        guestAsk.pick.prompt || t('table.pick.prompt', { name: guestAsk.auto })
      ).then((id) => answer(!!id, id ?? undefined))
    else
      void askConfirm({
        title: t('table.auto.askTitle', { name: guestAsk.auto }),
        message: t('table.auto.askMessage'),
        ok: t('table.auto.askOk')
      }).then((ok) => answer(ok))
    return () => {
      // l'host non aspetta più (tempo scaduto, annullata): si chiude la scelta ancora aperta
      if (open && guestAsk.pick) {
        open = false
        pickingRef.current?.resolve(null)
      }
      open = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guestAsk?.id])
  const refreshGames = (): void => {
    void window.api
      .listTableGames()
      .then(setSavedGames)
      .catch(() => setSavedGames([]))
  }
  useEffect(refreshGames, [])
  useEffect(() => {
    if (!gameNotice) return
    // un po' di tempo per leggerlo; un clic lo chiude prima
    const id = setTimeout(() => setGameNotice(null), 7000)
    return () => clearTimeout(id)
  }, [gameNotice])
  const gameText = (name: string): string | null => {
    if (!start || !source) return null
    return JSON.stringify(
      {
        format: 'stella-table-game',
        version: 1,
        name,
        savedAt: new Date().toISOString(),
        source: { kind: source.kind, doc: source.doc, index: source.index },
        players,
        ...(variants.length ? { variants: picks } : {}),
        seats: seats.slice(0, players),
        // le righe dei set usati, per ritrovare le carte se il foglio cambia
        rows: Object.fromEntries(
          [
            ...new Set(
              [
                ...start.pieces.flatMap((p) => p.cards),
                ...actions.flatMap((a) => (a.type === 'spawn' ? a.piece.cards : []))
              ]
                .map((c) => c.set)
                .filter((x) => rowPrints[x])
            )
          ].map((x) => [x, rowPrints[x]])
        ),
        seed: game.seed,
        // per l'elenco delle partite salvate: di chi è il turno, senza rigiocare le mosse
        ...(state?.turn
          ? {
              glance: {
                ...(state.turn.active !== null ? { turn: seatName(state.turn.active) } : {}),
                round: state.turn.round
              }
            }
          : {}),
        start,
        actions,
        ...(breaks.length ? { breaks } : {})
      },
      null,
      1
    )
  }
  const writeGame = async (name: string): Promise<boolean> => {
    const text = gameText(name)
    if (!text) return false
    try {
      await window.api.saveTableGame(name, text)
      return true
    } catch (err) {
      setGameNotice(t('table.game.saveFailed', { error: String(err) }))
      return false
    }
  }
  const saveGame = async (): Promise<void> => {
    if (guest) return
    if (editing || !source) return
    const now = new Date()
    const pad = (n: number): string => String(n).padStart(2, '0')
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}.${pad(now.getMinutes())}`
    const base = (source.kind === 'free' ? t('table.sourceFree') : source.doc)
      .replace(/[\\/:*?"<>|]/g, '-')
      .replace(/^\./, '')
    const name = gameName ?? `${base} ${stamp}`
    if (!(await writeGame(name))) return
    setGameName(name)
    setGameNotice(t('table.game.saved', { name }))
    refreshGames()
  }
  // salvata una volta, la partita si riscrive da sola dopo ogni mossa
  const autoSave = useRef<{ name: string; timer?: number }>({ name: '' })
  useEffect(() => {
    if (!gameName || editing) return
    window.clearTimeout(autoSave.current.timer)
    autoSave.current = {
      name: gameName,
      timer: window.setTimeout(() => void writeGame(gameName), 800)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actions, gameName])
  const loadGame = async (name: string): Promise<void> => {
    if (!(await leaveEditor()).ok) return
    try {
      const g = JSON.parse(await window.api.readTableGame(name)) as {
        format?: string
        source?: { kind: string; doc: string; index: number }
        players?: number
        variants?: Record<string, string | boolean>
        seats?: { name: string; color: string }[]
        rows?: RowPrints
        seed?: number
        start?: TableState
        actions?: TableAction[]
        savedAt?: string
        breaks?: { from: string; to: string }[]
      }
      if (g.format !== 'stella-table-game' || !g.start || !Array.isArray(g.actions))
        throw new Error(t('table.game.badFile'))
      const i = sources.findIndex(
        (x) => x.kind === g.source?.kind && x.doc === g.source?.doc && x.index === g.source?.index
      )
      // lo schema non c'è più: la partita si gioca lo stesso sul tavolo libero
      const index = i >= 0 ? i : sources.findIndex((x) => x.kind === 'free')
      setEditing(null)
      undone.current = []
      setSelected([])
      setGame({
        source: Math.max(0, index),
        seed: g.seed ?? randomSeed(),
        players: g.players ?? 0,
        picks: g.variants && typeof g.variants === 'object' ? g.variants : {}
      })
      if (Array.isArray(g.seats) && g.seats.length) setSeats(g.seats)
      // il foglio può essere cambiato: ogni carta torna nella riga dove sta adesso
      const fixed = g.rows
        ? remapGame(g.start, g.actions, g.rows, rowPrints)
        : { start: g.start, actions: g.actions, report: { moved: 0, missing: [] } }
      setLoadedStart(fixed.start)
      setActions(fixed.actions)
      setGameName(name)
      // una partita ripresa chiede il riassunto alla chiusura solo con mosse nuove
      setSummaryAt(fixed.actions.length)
      setSummaryLive(false)
      // il tempo fra l'ultima mossa salvata e la ripresa non è tempo di gioco
      const left = fixed.actions[fixed.actions.length - 1]?.at ?? g.savedAt
      const before = Array.isArray(g.breaks) ? g.breaks : []
      setBreaks(left ? [...before, { from: left, to: new Date().toISOString() }] : before)
      const { moved, missing } = fixed.report
      setGameNotice(
        [
          i >= 0 ? t('table.game.loaded', { name }) : t('table.game.loadedFree', { name }),
          moved ? t('table.game.rowsMoved', { n: moved }) : '',
          missing.length
            ? t('table.game.rowsMissing', { n: missing.length, names: missing.join(', ') })
            : ''
        ]
          .filter(Boolean)
          .map((x) => (/[.!?:]$/.test(x) ? x : `${x}.`))
          .join(' ')
      )
    } catch (err) {
      setGameNotice(t('table.game.loadFailed', { error: String(err) }))
    }
  }

  // Una partita salvata si segue: se un altro computer la riscrive (il progetto sta in una
  // cartella condivisa e si gioca a turni), le sue mosse arrivano qui senza riaprirla
  const followNow = useRef({ actions, rowPrints })
  followNow.current = { actions, rowPrints }
  const lastLocal = useRef(0)
  const adopted = useRef<TableAction[] | null>(null)
  const followSeen = useRef('')
  useEffect(() => {
    // le mosse arrivate dal disco non sono mosse fatte qui
    if (adopted.current !== actions) lastLocal.current = Date.now()
  }, [actions])
  const follow = async (name: string): Promise<void> => {
    // una mossa appena fatta (o annullata) deve prima arrivare sul disco
    if (Date.now() - lastLocal.current < 3000) return
    try {
      const file = (await window.api.listTableGames()).find((g) => g.name === name)
      if (!file || file.savedAt === followSeen.current) return
      const text = await window.api.readTableGame(name)
      const g = JSON.parse(text) as {
        format?: string
        start?: TableState
        actions?: TableAction[]
        rows?: RowPrints
      }
      if (g.format !== 'stella-table-game' || !g.start || !Array.isArray(g.actions)) return
      const mine = followNow.current.actions
      if (Date.now() - lastLocal.current < 3000) return
      followSeen.current = file.savedAt
      const how = compareGames(mine, g.actions)
      if (how === 'behind') {
        const fixed = g.rows
          ? remapGame(g.start, g.actions, g.rows, followNow.current.rowPrints)
          : { actions: g.actions }
        adopted.current = fixed.actions
        setActions(fixed.actions)
        setGameNotice(t('table.game.followed', { n: g.actions.length - mine.length }))
      } else if (how === 'split') {
        // si è giocato in due posti insieme: questa partita prosegue con un altro nome, l'altra resta
        const pad = (n: number): string => String(n).padStart(2, '0')
        const now = new Date()
        const mineName = `${name} (${pad(now.getHours())}.${pad(now.getMinutes())}.${pad(now.getSeconds())})`
        followSeen.current = ''
        setGameName(mineName)
        setGameNotice(t('table.game.split', { name, mine: mineName }))
      }
    } catch {
      // il file può essere a metà di una sincronizzazione: si riprova al prossimo giro
    }
  }
  useEffect(() => {
    if (!gameName || editing || guest || hosting) return
    // ogni cinque secondi basta: una cartella condivisa ci mette di più a sincronizzare
    const every = Number(localStorage.getItem('table.followEvery')) || 5000
    const id = window.setInterval(() => void follow(gameName), every)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- follow legge lo stato da followNow
  }, [gameName, editing, guest, hosting])

  /** Nome di uno schema nell'elenco: tavolo o preparazione, documento, e quale se ce n'è più d'uno */
  const sourceName = (s: (typeof sources)[number]): string => {
    const same = sources.filter((x) => x.doc === s.doc && x.kind === s.kind).length > 1
    const n = same ? ` (${s.index + 1})` : ''
    if (s.kind === 'free') return t('table.sourceFree')
    if (s.kind === 'table') return s.doc
    return t('table.sourceSetup', { doc: s.doc + n })
  }

  // ——— nomi per il log ———
  /** Nome di un'area nascosta, dalla sua zona */
  const zoneName = (zone: string): string => {
    const [, seat, ...name] = zone.split(':')
    // con più giocatori si dice di chi è la mano: le carte si possono dare agli altri
    return players > 1 ? `${name.join(':')} (${seatName(Number(seat))})` : name.join(':')
  }
  /** Le carte di ogni set per riga, per scegliere i pezzi nell'editor dello schema */
  const cardNames = useMemo(
    () =>
      Object.fromEntries(
        catalog.sets.map((x) => [x.name, x.rows.map((r) => r.name || rowCode(r))])
      ) as Record<string, string[]>,
    [catalog]
  )
  const cardName = (c: TableCard): string => {
    const g = genericOf(c)
    if (g) {
      if (/^d\d+$/.test(g.shape)) return `${g.shape} ${c.row}`
      const shape = t(`table.shape.${g.shape}` as 'table.shape.cube')
      if (!g.color) return shape
      const known = PIECE_COLOR_NAMES[g.color.toLowerCase()]
      // in italiano il colore si accorda: pedina rossa, cubetto rosso
      const fem = g.shape === 'pawn' && t('table.shapeF.pawn') === 'f'
      const color = known
        ? t(`table.${fem ? 'colorF' : 'color'}.${known}` as 'table.color.red')
        : g.color
      return t('table.pieceName', { shape, color })
    }
    const row = catalog.sets.find((s) => s.name === c.set)?.rows[c.row - 1]
    return row?.name || `${c.set} ${row ? rowCode(row) : c.row}`
  }
  const what = (p: TablePiece): string =>
    p.kind === 'note'
      ? `${t('table.shape.note')}${p.text ? ` «${p.text}»` : ''}`
      : p.kind === 'bag'
        ? `${p.label || t('table.bag')} (${p.cards.length})`
        : p.kind === 'counter'
          ? `${p.label || t('table.shape.counter')} (${p.value ?? 0})`
          : p.kind === 'die'
            ? t('table.dieShows', { what: cardName(topCard(p)) })
            : p.kind === 'deck'
              ? t('table.deck', { name: p.label || topCard(p).set, n: p.cards.length })
              : p.faceUp
                ? cardName(topCard(p))
                : t('table.faceDown')
  /**
   * Dove sta un pezzo, per il log: la casella o lo snap point con nome, se no l'oggetto più grande
   * su cui è posato, se no l'area; per le aree dei giocatori si aggiunge di chi è
   */
  const whereIs = (s: TableState, id: string): string => {
    const p = pieceById(s, id)
    if (!p || p.zone || !layout) return ''
    const inBox = (b: { x: number; y: number; w: number; h: number }): boolean =>
      p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h
    const frame = layout.frames.find(inBox)
    const owner = frame && frame.seat !== null ? ` (${frame.label})` : ''
    let target: TableTarget | null = null
    for (const tg of allTargets)
      if (tg.name && inBox(tg) && (!target || tg.w * tg.h < target.w * target.h)) target = tg
    const i = s.pieces.indexOf(p)
    const under = s.pieces
      .slice(0, i)
      .reverse()
      .find((q) => !q.zone && q.w * q.h > p.w * p.h && centerOn(p, q))
    // su una carta che sta in una casella: la carta, e la casella tra parentesi
    if (under) {
      const place = target
        ? ` (${target.name}${frame && frame.seat !== null ? `, ${frame.label}` : ''})`
        : owner
      return t('table.where.on', { what: what(under) + place })
    }
    if (target) return t('table.where.at', { name: target.name! + owner })
    return frame?.label ? t('table.where.area', { name: frame.label }) : ''
  }

  // ——— gli snap point dei componenti (quelli messi nel template per Tabletop Simulator) ———
  /**
   * Gli snap point del fronte di ogni riga dei set il cui template ne ha (le plance, di solito),
   * nelle coordinate della carta (mm): `set/riga` → punti
   */
  const snapTable = useMemo(() => {
    const out = new Map<string, SnapPoint[]>()
    // anche gli snap point dentro le icone composte usate dai livelli immagine
    const variables = project.file.variables
    const ctx = { variables }
    const iconSnaps = iconsWithSnaps(variables).length > 0
    for (const set of sets) {
      const tpl = templates.find((x) => x.name === set.template)
      if (!set.data || !tpl) continue
      const images = iconSnaps && walkLayers([...tpl.front]).some((l) => l.type === 'image')
      if (!images && !snapPoints(tpl.front).length) continue
      set.data.rows.forEach((row, i) => {
        const bound = bindRow(set.data!.headers, row, tpl, templates, ctx).template.front
        const pts = snapPoints(bound, ctx)
        if (pts.length) out.set(`${set.name}/${i + 1}`, pts)
      })
    }
    return out
  }, [sets, templates, project.file.variables])
  /** I tag TTS di ogni riga dei set il cui template ne ha: `set/riga` → tag */
  const tagTable = useMemo(() => {
    const out = new Map<string, string[]>()
    for (const set of sets) {
      const tpl = templates.find((x) => x.name === set.template)
      if (!set.data || !tpl?.ttsTags?.trim()) continue
      set.data.rows.forEach((row, i) => {
        const tags = parseTags(bindRow(set.data!.headers, row, tpl, templates).template.ttsTags)
        if (tags.length) out.set(`${set.name}/${i + 1}`, tags)
      })
    }
    return out
  }, [sets, templates])
  tagsRef.current = tagTable
  // ——— i punteggi (`score` nello schema) ———
  /** Quello che le formule dei punteggi leggono: posti, aree dei giocatori, colonne, tag */
  const scoreWorld = useMemo<CardScoreWorld | null>(
    () => makeScoreWorld(layout, placesWorld, sets, templates, project.file.variables, tagTable),
    [layout, placesWorld, sets, tagTable, templates, project.file.variables]
  )
  /** I punti di ogni componente (righe `card score`) in uno stato, per id del pezzo */
  const pointsOf = useCallback(
    (s: TableState): Map<string, CardPoints> =>
      layout?.cardScores?.length && scoreWorld
        ? cardPoints(layout.cardScores, s, scoreWorld, players)
        : new Map(),
    [layout, scoreWorld, players]
  )
  /** I punti che una riga `card score` darebbe adesso, per l'anteprima dell'assistente */
  const cardPreview = (cs: TableCardScore): PreviewPoint[] => {
    if (!state || !scoreWorld) return []
    return [...cardPoints([cs], state, scoreWorld, players)].map(([id, p]) => {
      const piece = state.pieces.find((x) => x.id === id)
      return {
        name: piece ? what(piece) : id,
        who: p.seat === null ? '—' : seatName(p.seat),
        value: p.value,
        ...(p.error ? { error: p.error } : {})
      }
    })
  }
  const sheetOf = useCallback(
    (s: TableState): ScoreSheet | null =>
      (layout?.scores?.length || layout?.cardScores?.length) && scoreWorld
        ? scoreSheet(
            layout.scores ?? [],
            s,
            scoreWorld,
            players,
            layout.cardScores?.length
              ? cardTotals(pointsOf(s), layout.cardScores, players)
              : undefined
          )
        : null,
    [layout, scoreWorld, players, pointsOf]
  )
  const ownSheet = useMemo(
    () => (state && !guestView ? sheetOf(state) : null),
    [state, sheetOf, guestView]
  )
  // l'ospite non vede tutto il tavolo: i punteggi li calcola l'host
  const sheet = guestView ? (guest?.game?.sheet ?? null) : ownSheet
  /** Il punteggio di un giocatore in uno stato: una riga del foglio o il totale */
  const scoreOf = (s: TableState, seatN: number, label?: string): number => {
    const sh = sheetOf(s)
    if (!sh) return 0
    if (label === undefined) return sh.totals[seatN] ?? 0
    return sh.rows.find((r) => r.label === label)?.values[seatN] ?? 0
  }
  /** Il posto dell'area in cui sta un pezzo (null = comune o fuori) */
  const seatAt = (p: TablePiece): number | null =>
    layout?.frames.find(
      (f) => f.seat !== null && p.x >= f.x && p.x <= f.x + f.w && p.y >= f.y && p.y <= f.y + f.h
    )?.seat ?? null
  /** Le caselle date dagli snap point delle carte scoperte sul tavolo: si muovono con loro */
  const boardTargets = ((): TableTarget[] => {
    if (!state || !snapTable.size) return []
    const out: TableTarget[] = []
    for (const p of state.pieces) {
      if (p.zone || p.kind !== 'card' || !p.faceUp) continue
      const c = topCard(p)
      const pts = snapTable.get(`${c.set}/${c.row}`)
      if (!pts) continue
      const a = (p.rotate * Math.PI) / 180
      const name = what(p)
      for (const pt of pts) {
        const dx = pt.x - p.w / 2
        const dy = pt.y - p.h / 2
        const cx = p.x + dx * Math.cos(a) - dy * Math.sin(a)
        const cy = p.y + dx * Math.sin(a) + dy * Math.cos(a)
        const r = 6
        out.push({
          x: cx - r,
          y: cy - r,
          w: r * 2,
          h: r * 2,
          cx,
          cy,
          rotate: pt.angle === null ? 0 : (pt.angle + p.rotate) % 360,
          rule: { ...anyRule(), locked: pt.angle !== null, tags: pt.tags },
          snap: true,
          cell: false,
          name,
          owner: { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h }
        })
      }
    }
    return out
  })()
  /** Tutte le caselle: quelle dello schema e quelle degli snap point dei componenti */
  // le zone nascoste non prendono i pezzi lasciati a mano (solo mentre si prepara il tavolo)
  const layoutTargets = (layout?.targets ?? []).filter((tg) => !tg.hidden || !!editing)
  const allTargets = boardTargets.length ? [...layoutTargets, ...boardTargets] : layoutTargets

  // ——— vista: zoom e spostamento ———
  // la vista può essere unica o divisa in due riquadri (aree comuni e aree dei giocatori), ognuno
  // con il suo zoom; i tasti e i pulsanti della vista valgono per l'ultimo riquadro cliccato (la
  // rotella e le due dita per quello sotto il puntatore, senza cambiarlo)
  const [split, setSplit] = useState<'single' | 'rows' | 'cols'>(
    () => (localStorage.getItem('stella.tableSplit') as 'rows' | 'cols' | null) ?? 'single'
  )
  const [ratio, setRatio] = useState(() => Number(localStorage.getItem('stella.tableRatio')) || 0.5)
  useEffect(() => localStorage.setItem('stella.tableSplit', split), [split])
  useEffect(() => localStorage.setItem('stella.tableRatio', String(ratio)), [ratio])
  const panes = split === 'single' ? [0] : [0, 1]
  const [pane, setPaneState] = useState(0)
  const paneRef = useRef(0)
  const setPane = (i: number): void => {
    paneRef.current = i
    setPaneState(i)
  }
  const active = Math.min(pane, panes.length - 1)
  const stages = useRef<(HTMLDivElement | null)[]>([])
  const svgs = useRef<(SVGSVGElement | null)[]>([])
  const panesBox = useRef<HTMLDivElement>(null)
  const [rooms, setRooms] = useState([
    { w: 800, h: 600 },
    { w: 800, h: 600 }
  ])
  useEffect(() => {
    const obs = panes.map((i) => {
      const el = stages.current[i]
      if (!el) return null
      const measure = (): void =>
        setRooms((r) => {
          const next = [...r]
          next[i] = { w: el.clientWidth, h: el.clientHeight }
          return next
        })
      const ro = new ResizeObserver(measure)
      ro.observe(el)
      return ro
    })
    return () => obs.forEach((o) => o?.disconnect())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [split])
  // chi guarda: l'amministratore vede tutto e sceglie la mano da mostrare; un giocatore la sua
  // l'osservatore guarda e basta: non tocca il tavolo e delle mani vede quello che vedrebbe un altro
  const [role, setRole] = useState<'admin' | 'observer' | number>('admin')
  const [seat, setSeat] = useState(0)
  // l'ospite guarda con il ruolo che ha al tavolo; l'osservatore completo vede come l'amministratore
  const watching = guest?.you.role === 'watcher'
  const guestRole = guest ? (guest.you.role === 'watcher' ? 'admin' : guest.you.role) : null
  if (guestRole !== null && role !== guestRole) setRole(guestRole)
  const observer = role === 'observer' || watching
  /** Chi firma le note: il ruolo con cui si guarda il tavolo */
  const noteAuthor =
    guest && typeof guest.you.role !== 'number'
      ? guest.you.name
      : role === 'admin'
        ? you
        : role === 'observer'
          ? t('table.observer')
          : seatName(role)
  useEffect(() => {
    author.current = noteAuthor
  }, [noteAuthor])
  const [noteText, setNoteText] = useState('')
  const [noteShared, setNoteShared] = useState(false)
  // l'obiettivo della sessione: che cosa si vuole capire con questa partita. Resta al tavolo
  // (ricordato su questo computer) e va nel riassunto del playtest
  const goalKey = `table.goal.${project.folder}|${source ? sourceName(source) : ''}`
  const [goal, setGoalText] = useState(() => localStorage.getItem(goalKey) ?? '')
  const [goalFor, setGoalFor] = useState(goalKey)
  if (goalFor !== goalKey) {
    setGoalFor(goalKey)
    setGoalText(localStorage.getItem(goalKey) ?? '')
  }
  const setGoal = (text: string): void => {
    setGoalText(text)
    if (text.trim()) localStorage.setItem(goalKey, text)
    else localStorage.removeItem(goalKey)
  }
  /** Una nota nel log, legata al momento: anche chi guarda soltanto può scriverne */
  const addNote = (): void => {
    const text = noteText.trim()
    if (!text) return
    if (guest) {
      guest.request({ kind: 'action', body: { type: 'note', id: '', text, shared: noteShared } })
      setNoteText('')
      return
    }
    undone.current = []
    setActions((prev) => [
      ...prev,
      {
        type: 'note',
        id: '',
        text,
        shared: noteShared,
        n: prev.length + 1,
        at: new Date().toISOString(),
        by: noteAuthor
      } as TableAction
    ])
    setNoteText('')
  }
  // ——— le note condivise degli altri compaiono in sovraimpressione, in partita in rete ———
  const seenActions = useRef<number | null>(null)
  const [noteFlash, setNoteFlash] = useState<{ by: string; text: string } | null>(null)
  useEffect(() => {
    const before = seenActions.current
    seenActions.current = actions.length
    // la prima volta (partita appena aperta o appena entrati) le note vecchie restano nel log
    if (!online || before === null || actions.length <= before || replayAt !== null) return
    const fresh = actions
      .slice(before)
      .filter(
        (a): a is TableAction & { type: 'note' } =>
          a.type === 'note' && a.shared && a.by !== noteAuthor
      )
    const last = fresh[fresh.length - 1]
    if (last) setNoteFlash({ by: last.by, text: last.text })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actions, online])
  useEffect(() => {
    if (!noteFlash) return
    const id = setTimeout(() => setNoteFlash(null), 8000)
    return () => clearTimeout(id)
  }, [noteFlash])
  useEffect(() => {
    // durante il replay il tavolo si guarda soltanto
    lookOnly.current = observer || replayAt !== null
  }, [observer, replayAt])
  // ——— il tavolo in modalità codice: il testo del file .table, da leggere e cambiare ———
  /** Il testo che si sta scrivendo e quello salvato; null = chiuso */
  const [code, setCode] = useState<{ doc: string; text: string; saved: string } | null>(null)
  const openCode = (): void => {
    if (guest) return
    if (source?.kind !== 'table') return
    const text = (project.tables ?? []).find((f) => f.name === source.doc)?.text ?? ''
    setCode({ doc: source.doc, text, saved: text })
  }
  /** Le righe del tavolo aperto che non capisce (anche delle automazioni): un avviso nella barra */
  const sourceText =
    source?.kind === 'table'
      ? (project.tables ?? []).find((f) => f.name === source.doc)?.text
      : undefined
  const tableBad = useMemo(() => (sourceText ? tableBadLines(sourceText) : []), [sourceText])
  /**
   * Le carte dello schema che il tavolo non riesce a mettere (riga o valore che il set non ha) o
   * che chiede più volte delle copie, per i giocatori e le varianti di questa partita
   */
  const cardBad = useMemo(
    () => (sourceText ? tableCardProblems(sourceText, sets, choice) : []),
    [sourceText, sets, choice]
  )
  /** Le righe che il tavolo non capisce, da 1 */
  const codeBad = useMemo(() => {
    if (!code) return []
    return tableBadLines(code.text)
  }, [code])
  /** Le carte del codice che si sta scrivendo che il tavolo non riesce a mettere */
  const codeCards = useMemo(
    () => (code ? tableCardProblems(code.text, sets, choice) : []),
    [code, sets, choice]
  )
  const saveCode = (): void => {
    if (!code) return
    onSaveTable(code.doc, code.text.endsWith('\n') ? code.text : code.text + '\n')
    setSaved(code.doc)
    setCode({ ...code, saved: code.text })
  }
  const closeCode = async (): Promise<void> => {
    if (!code) return
    if (
      code.text !== code.saved &&
      !(await askConfirm({
        title: t('table.code.unsavedTitle'),
        message: t('table.code.unsavedMessage'),
        ok: t('table.code.discard')
      }))
    )
      return
    const doc = code.doc
    setCode(null)
    // si riparte con il tavolo come è adesso
    const i = sources.findIndex((x) => x.kind === 'table' && x.doc === doc)
    if (i >= 0) newGame(i)
    if (codeFromPrepare.current) {
      codeFromPrepare.current = false
      reopenAfterCode.current = true
    }
  }
  /** Il codice aperto da Prepara il tavolo: chiudendolo si torna lì */
  const codeFromPrepare = useRef(false)
  const reopenAfterCode = useRef(false)
  useEffect(() => {
    if (!reopenAfterCode.current || code || !game) return
    reopenAfterCode.current = false
    openEditor()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, game])
  /** "Riprendi da qui": una partita nuova da quel momento, con le mosse fino a lì */
  const resumeHere = async (): Promise<void> => {
    if (replayAt === null) return
    const after = actions.slice(replayAt)
    const later = after.filter((a) => !isRemark(a)).length
    if (
      later > 0 &&
      !(await askConfirm({
        title: t('table.replay.resumeTitle'),
        message: t('table.replay.resumeMessage', { n: later }),
        ok: t('table.replay.resume')
      }))
    )
      return
    undone.current = []
    // le note scritte dopo restano, in fondo
    setActions(
      [...actions.slice(0, replayAt), ...after.filter(isRemark)].map((a, k) => ({
        ...a,
        n: k + 1
      }))
    )
    // la partita salvata resta com'era: questa, se la si salva, ha un nome nuovo
    setGameName(null)
    setReplayAt(null)
  }
  const player = typeof role === 'number' ? Math.min(role, players - 1) : null
  const viewSeat = observer ? -1 : (player ?? Math.min(seat, players - 1))
  // l'amministratore vede la mano di chi è di turno: cambia da sola a ogni turno (si può ancora sceglierne un'altra)
  const activeSeat = state?.turn?.ended ? null : (state?.turn?.active ?? null)
  const [seenActive, setSeenActive] = useState(activeSeat)
  if (seenActive !== activeSeat) {
    setSeenActive(activeSeat)
    if (activeSeat !== null) setSeat(activeSeat)
  }
  type LaidButton = NonNullable<GameLayout['buttons']>[number]
  /** Se il pulsante si può premere adesso: null = sì, se no il perché */
  const buttonBlock = (b: LaidButton): string | null => {
    if (role === 'observer' || replayAt !== null) return t('table.button.notYours', { who: '—' })
    const tn = state?.turn
    const active = tn && !tn.ended ? tn.active : null
    if (role !== 'admin') {
      if (b.who === 'admin') return t('table.button.notYours', { who: t('table.button.admin') })
      if (b.who === 'active' && active !== role)
        return t('table.button.notYours', { who: t('table.button.active') })
      if (typeof b.who === 'number' && b.who - 1 !== role)
        return t('table.button.notYours', { who: seatName(b.who - 1) })
    }
    if (b.when) {
      const ph = state?.flow && tn ? flowPhases(state.flow)[tn.phase] : undefined
      const step = ph?.mode === 'turn' ? ph.steps[tn!.step] : undefined
      if (!tn || tn.ended || (ph?.name !== b.when && step !== b.when))
        return t('table.button.notNow', { when: b.when })
    }
    return null
  }
  const press = (b: LaidButton): void => {
    const auto = layout?.automations?.find((a) => a.name === b.run)
    if (!auto) {
      setGameNotice(t('table.button.noAuto', { name: b.run }))
      return
    }
    const why = buttonBlock(b)
    if (why) {
      setGameNotice(why)
      return
    }
    const tn = state?.turn
    const seat =
      b.seat ?? (tn && !tn.ended ? tn.active : null) ?? (typeof role === 'number' ? role : 0)
    setGameNotice(null)
    void runChain(null, { auto, seat })
  }
  // ——— i bot: un posto giocato da un profilo (tables/bot/*.bot) ———
  /** Il profilo che gioca un posto; un posto «Bot» in rete senza profilo prende il primo */
  const botOf = (k: number): BotProfile | null => {
    // in rete il posto è di un bot solo se lo tiene un bot
    if (hosting && reserved[k] !== 'bot') return null
    const name = seats[k]?.bot
    if (!name && !hosting) return null
    return botProfiles.find((b) => b.name === name) ?? botProfiles[0] ?? null
  }
  /** Il menu del profilo di un posto: una persona o uno dei bot */
  const botSelect = (k: number, person: boolean): React.ReactNode =>
    botProfiles.length > 0 && (
      <select
        className="table-bot-select"
        value={botOf(k)?.name ?? ''}
        aria-label={t('table.bot.profile', { n: k + 1 })}
        title={t('table.bot.profileHint')}
        onChange={(e) => setSeatField(k, 'bot', e.target.value)}
      >
        {person && <option value="">{t('table.bot.person')}</option>}
        {botProfiles.map((b) => (
          <option key={b.name} value={b.name}>
            {t('table.bot.option', { name: b.name })}
          </option>
        ))}
      </select>
    )
  /** I bot si fermano (Pausa, o dopo un annulla) */
  const [botPause, setBotPause] = useState(false)
  /** Una mossa sola anche in pausa (Una mossa) */
  const [botOnce, setBotOnce] = useState(0)
  /** Le righe di `cycle` di ogni posto */
  const botMem = useRef<Record<number, BotMemory>>({})
  /** Cosa ha fatto il bot nel passo in corso: quante regole, se l'ultima chiede di restare */
  const botDone = useRef<{
    key: string
    n: number
    again: boolean
    /** Dopo le mosse della regola: un pulsante da premere, poi passare o segnare Fatto */
    queue: ({ press: string } | { op: TurnOp })[]
  }>({
    key: '',
    n: 0,
    again: false,
    queue: []
  })
  /** Il posto bot che deve muovere adesso, se c'è */
  const botSeat = ((): number | null => {
    if (guest || editing || replayAt !== null || !state?.flow || !botProfiles.length) return null
    const tn = state.turn
    if (!tn || tn.ended) return null
    const ph = flowPhases(state.flow)[tn.phase]
    if (ph?.mode === 'turn') return tn.active !== null && botOf(tn.active) ? tn.active : null
    if (ph?.mode === 'simultaneous')
      for (let k = 0; k < (state.players ?? players); k++)
        if (!tn.done.includes(k) && botOf(k)) return k
    return null
  })()
  /** Una mossa del bot: una regola, un pulsante, un passo avanti; una cosa per volta */
  const botMove = async (seatN: number, bot: BotProfile): Promise<void> => {
    if (!state?.flow || !state.turn || !placesWorld || !scoreWorld) return
    const tn = state.turn
    const by = seatName(seatN)
    const key = `${tn.round}:${tn.phase}:${tn.active}:${tn.step}:${seatN}`
    const done = botDone.current
    if (done.key !== key) Object.assign(done, { key, n: 0, again: false, queue: [] })
    const ph = flowPhases(state.flow)[tn.phase]
    const advance = (): Promise<void> => {
      if (ph?.mode === 'simultaneous')
        return runChain({ type: 'turn', id: '', op: 'done', seat: seatN }, null, undefined, { by })
      // con order=choose il bot sceglie a caso chi gioca dopo
      const op: TurnOp = { op: 'step' }
      const choices = nextChoices(state.flow!, state.players ?? players, tn, op)
      const next = choices.length ? choices[Math.floor(Math.random() * choices.length)] : undefined
      return runChain(
        { type: 'turn', id: '', op: 'step', ...(next !== undefined ? { next } : {}) },
        null,
        undefined,
        { by }
      )
    }
    // prima ciò che la regola ha lasciato da fare: un pulsante, passare, segnare Fatto
    const queued = done.queue.shift()
    if (queued && 'op' in queued) {
      await runChain({ type: 'turn', id: '', ...queued.op } as TableActionBody, null, undefined, {
        by
      })
      return
    }
    if (queued) {
      const label = queued.press.toLowerCase()
      const b = layout?.buttons?.find(
        (x) => x.label.toLowerCase() === label && (x.seat === null || x.seat === seatN)
      )
      const auto = layout?.automations?.find(
        (a) => a.name === b?.run || a.name.toLowerCase() === label
      )
      if (auto) {
        const seatB = b?.seat ?? seatN
        // il pezzo di `pick`, per un bot: uno a caso fra quelli possibili
        let piece: string | undefined
        if (auto.pick && state && placesWorld) {
          const w: AutoWorld = { ...placesWorld, ...(scoreWorld ? { pieces: scoreWorld } : {}) }
          const c = pickCandidates(auto, state, w, seatB)
          if (c.length) piece = c[w.random(c.length)].id
        }
        await runChain(null, { auto, seat: seatB, ...(piece ? { piece } : {}) }, undefined, { by })
      } else setGameNotice(t('table.button.noAuto', { name: queued.press }))
      return
    }
    if (done.n > 0 && (!done.again || done.n >= 20)) return advance()
    const world: BotWorld = {
      ...placesWorld,
      pieces: scoreWorld,
      score: scoreOf,
      random: (n) => Math.floor(Math.random() * n)
    }
    const mem = (botMem.current[seatN] ??= newBotMemory())
    // pick=choose: una persona sceglie fra le mosse; confirm: la mossa si conferma prima
    if (bot.pick === 'choose' || bot.confirm) {
      const plays =
        bot.pick === 'choose'
          ? botChoices(bot, state, world, seatN, mem, true, true)
          : [botPick(bot, state, world, seatN, mem)].filter((p): p is BotChoice => !!p)
      if (!plays.length) return advance()
      setBotAsk({ seat: seatN, at: state, plays, sel: 0 })
      return
    }
    const play = botPlay(bot, state, world, seatN, mem)
    if (!play) return advance()
    return botRun(seatN, play)
  }
  /** Le partite fra soli bot: la finestra e una partita giocata in memoria */
  const [simOpen, setSimOpen] = useState(false)
  /** L'immagine di presentazione fatta con la disposizione che si vede */
  const [promoOpen, setPromoOpen] = useState(false)
  /** Il percorso a domande, per un tavolo ancora vuoto */
  const [wizOpen, setWizOpen] = useState(false)
  const simPlay = (
    bots: BotProfile[],
    first: number,
    change: BalanceChange | null,
    seed: number,
    trace?: (e: SimEvent) => void
  ): SimGame => {
    if (!baseLayout || !placesWorld || !scoreWorld) throw new Error('no table')
    // un esperimento: le stesse partite con un valore del foglio cambiato, solo in memoria
    const useSets = change
      ? sets.map((x) => {
          if (x.name !== change.set || !x.data) return x
          const rows = applyChange(x.data.headers, x.data.rows, change)
          return rows ? { ...x, data: { ...x.data, rows } } : x
        })
      : sets
    const pieces = change
      ? (makeScoreWorld(
          layout,
          placesWorld,
          useSets,
          templates,
          project.file.variables,
          tagTable
        ) ?? scoreWorld)
      : scoreWorld
    const sheet = (s: TableState): ScoreSheet | null =>
      !change
        ? sheetOf(s)
        : layout?.scores?.length || layout?.cardScores?.length
          ? scoreSheet(
              layout.scores ?? [],
              s,
              pieces,
              players,
              layout.cardScores?.length
                ? cardTotals(
                    cardPoints(layout.cardScores, s, pieces, players),
                    layout.cardScores,
                    players
                  )
                : undefined
            )
          : null
    const rand = seededRandom(seed ^ 0x9e3779b9)
    const world: BotWorld = {
      ...placesWorld,
      pieces,
      score: (s, seatN, label) => {
        const sh = sheet(s)
        if (!sh) return 0
        if (label === undefined) return sh.totals[seatN] ?? 0
        return sh.rows.find((r) => r.label === label)?.values[seatN] ?? 0
      },
      // tutto il caso della partita viene dal seme: la stessa partita si può rigiocare
      random: (n) => Math.floor(rand() * n)
    }
    const game = simulateGame(
      startTable(baseLayout, useSets, seed),
      {
        automations: baseLayout.automations ?? [],
        buttons: (baseLayout.buttons ?? []).map((b) => ({
          label: b.label,
          run: b.run,
          seat: b.seat
        })),
        world,
        sheet,
        players,
        bots,
        ...(trace ? { trace } : {})
      },
      first
    )
    return { ...game, seed }
  }
  /** Il nome di una carta dei set, per la storia di una partita fra bot */
  const simCardName = (c: { set: string; row: number }): string =>
    catalog.sets.find((x) => x.name === c.set)?.rows[c.row - 1]?.name || `${c.set} #${c.row}`
  /** Le righe dei set che la partita usa, com'erano adesso: vanno nei playtest */
  const usedData = (): PlaytestData => {
    const used = new Set(
      [
        ...(start?.pieces ?? []).flatMap((p) => p.cards),
        ...actions.flatMap((a) => (a.type === 'spawn' ? a.piece.cards : [])),
        // senza una partita sul tavolo (partite fra bot): i pezzi dello schema
        ...(baseLayout?.inits ?? []).flatMap((p) => [
          p.card,
          ...(p.with ?? []).map((set) => ({ set, row: 1 }))
        ])
      ].map((c) => c.set)
    )
    const data: PlaytestData = {}
    for (const name of used) {
      const d = project.sets.find((x) => x.name === name)?.data
      if (!d) continue
      const cs = catalog.sets.find((x) => x.name === name)
      data[name] = {
        headers: d.headers,
        rows: d.rows,
        names: d.rows.map((_, i) => cs?.rows[i]?.name ?? '')
      }
    }
    return data
  }
  const simSave = async (md: string, data: object): Promise<void> => {
    const name = `${playtestName(project.file.name, new Date())} bot`
    try {
      await window.api.writePlaytest(
        name,
        JSON.stringify({
          kind: 'Stella bot games',
          table: sourceName(source),
          started: new Date().toISOString(),
          ...data,
          data: usedData()
        }) + '\n',
        md
      )
      onPlaytest(name, md)
      setGameNotice(t('table.playtestWritten', { name }))
    } catch (err) {
      setGameNotice(t('table.game.saveFailed', { error: String(err) }))
    }
  }
  /** Fa la mossa scelta: le sue mosse sul tavolo, poi pulsanti e passi in coda */
  const botRun = async (seatN: number, play: BotPlay): Promise<void> => {
    const done = botDone.current
    const by = seatName(seatN)
    done.n++
    done.again = play.again
    if (play.press) done.queue.push({ press: play.press })
    if (play.turn) done.queue.push({ op: play.turn })
    if (play.steps.length)
      await runChain(null, null, undefined, { by, bot: { rule: play.rule, steps: play.steps } })
    // senza mosse (solo un pulsante o un passo): la volta dopo, subito
    else setBotOnce((n) => n + 1)
  }
  /** La mossa del bot che aspetta una persona (pick=choose o confirm) */
  const [botAsk, setBotAsk] = useState<{
    seat: number
    /** Lo stato su cui è stata calcolata: se cambia, la domanda decade */
    at: TableState
    plays: BotChoice[]
    sel: number
  } | null>(null)
  if (botAsk && (botAsk.at !== state || botSeat !== botAsk.seat)) setBotAsk(null)
  const botAnswer = (i: number): void => {
    const ask = botAsk
    if (!ask) return
    const play = ask.plays[i]
    setBotAsk(null)
    if (!play) return
    const mem = (botMem.current[ask.seat] ??= newBotMemory())
    void botRun(ask.seat, botCommit(play, mem))
  }
  const botArrowList = useMemo(
    () => (botAsk && state ? botArrows(state, botAsk.plays[botAsk.sel]?.steps ?? []) : []),
    [botAsk, state]
  )
  useEffect(() => {
    if (botAsk || botSeat === null || (botPause && !botOnce)) return
    const bot = botOf(botSeat)
    if (!bot) return
    const timer = window.setTimeout(
      () => {
        if (botOnce) setBotOnce(0)
        void botMove(botSeat, bot)
      },
      Math.max(0.2, bot.wait) * 1000
    )
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [botSeat, state, botPause, botOnce, botAsk])
  /** Dove stanno sul tavolo le mani degli altri posti: ci si lasciano le carte per darle */
  const otherHandBoxes = useMemo(() => {
    if (!layout || !state) return []
    const out: {
      hand: (typeof layout.hands)[number]
      x: number
      y: number
      w: number
      h: number
      /** Il posto non ha un'area sul tavolo: l'etichetta dice di chi è la mano */
      alone?: boolean
    }[] = []
    // una riga per mano, una sotto l'altra, alta quanto le sue carte rimpicciolite
    const next = new Map<number, number>()
    // in Prepara il tavolo la barra della mano non c'è: si vedono in miniatura anche le proprie
    const shown = layout.hands.filter((x) => x.seat !== viewSeat || !!editing)
    // i posti senza un'area del giocatore: le loro mani sotto il tavolo, una colonna per posto
    const alone = [
      ...new Set(shown.map((h) => h.seat).filter((n) => !layout.frames.some((f) => f.seat === n)))
    ]
    const measure = (h: (typeof layout.hands)[number]): { w: number; ch: number } => {
      const sizes = state.pieces
        .filter((p) => p.zone === h.zone)
        .map((p) => pieceSize(topCard(p), sets, templates))
      return {
        w: Math.max(
          40,
          sizes.reduce((n, z) => n + z.w * OTHER_HAND_SCALE + 1.5, 0)
        ),
        ch: Math.max(8, ...sizes.map((z) => z.h * OTHER_HAND_SCALE))
      }
    }
    // ogni colonna larga quanto la mano più larga del suo posto
    const colX = new Map<number, number>()
    let cx = layout.area.x
    for (const n of alone) {
      colX.set(n, cx)
      cx += Math.max(...shown.filter((h) => h.seat === n).map((h) => measure(h).w)) + 8
    }
    for (const h of shown) {
      const below = layout.frames.filter((f) => f.seat === h.seat)
      const f = below.length
        ? below.reduce((a, b) => (b.y + b.h > a.y + a.h ? b : a))
        : { x: colX.get(h.seat)!, y: layout.area.y, h: layout.area.h }
      const y = next.get(h.seat) ?? f.y + f.h + 4
      const { w, ch } = measure(h)
      out.push({ hand: h, x: f.x, y, w, h: ch + 6, alone: !below.length })
      next.set(h.seat, y + ch + 8)
    }
    return out
  }, [layout, state, viewSeat, sets, templates, editing])
  // le mani degli altri si vedono sotto le loro aree: la vista ne tiene conto
  /**
   * Le aree private che chi guarda non vede: degli altri giocatori e non mostrate da chi le
   * possiede (l'amministratore vede tutto, l'osservatore nessuna); i pezzi dentro non si disegnano
   */
  const covered = useMemo(
    () =>
      (layout?.frames ?? []).filter(
        (f) =>
          role !== 'admin' &&
          hiddenFrom(f, observer ? 'observer' : viewSeat) &&
          !state?.revealed?.includes(f.hidden!)
      ),
    [layout, role, observer, viewSeat, state?.revealed]
  )
  const coveredAt = (x: number, y: number): TableFrame | undefined =>
    covered.find((f) => x >= f.x && x <= f.x + f.w && y >= f.y && y <= f.y + f.h)
  const inCovered = (p: TablePiece): boolean => !p.zone && !!coveredAt(p.x, p.y)
  /**
   * Le zone nascoste (`zone … hidden`): fuori dal gioco, come i segnalini nascosti. Si vedono solo
   * mentre si prepara il tavolo; i pezzi che ci finiscono (le automazioni li portano lì e li
   * riprendono) non si vedono
   */
  const hiddenBoxes = useMemo(
    () => (editing ? [] : (layout?.targets ?? []).filter((tg) => tg.hidden)),
    [layout, editing]
  )
  const inHiddenZone = (p: TablePiece): boolean =>
    !p.zone &&
    hiddenBoxes.some((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h)
  /** Il testo che si sta scrivendo: in una casella scrivibile (la sua chiave) o su un segnalino */
  const [writing, setWriting] = useState<TableWriting | null>(null)
  /** Doppio clic: si scrive nel segnalino di testo o nella casella scrivibile sotto il puntatore */
  const startWriting = (e: React.MouseEvent): void => {
    if (!state || !layout || observer || editing) return
    // un doppio clic sui tasti − e + di un contatore li preme due volte e basta
    if ((e.target as Element).closest('[data-step]')) return
    const at = toTable(e.clientX, e.clientY)
    // quanti pixel fa un mm qui: il campo resta leggibile a ogni ingrandimento
    const pane = paneAt(e.clientX, e.clientY)
    const m = svgs.current[pane]?.getScreenCTM()
    const px = m ? Math.hypot(m.a, m.b) : 4
    // il segnalino di testo più in alto sotto il puntatore
    const p = [...state.pieces]
      .reverse()
      .find(
        (q) =>
          q.kind === 'note' &&
          !q.zone &&
          Math.abs(at.x - q.x) <= q.w / 2 &&
          Math.abs(at.y - q.y) <= q.h / 2
      )
    if (p) {
      const fill = genericOf(topCard(p))?.color || '#fff8d6'
      setWriting({
        id: p.id,
        x: p.x - p.w / 2,
        y: p.y - p.h / 2,
        w: p.w,
        h: p.h,
        text: p.text ?? '',
        note: { fill, ink: inkOn(fill) },
        px,
        pane
      })
      return
    }
    if (coveredAt(at.x, at.y)) return
    // una casella scrivibile di una carta: sotto il puntatore, anche con il puntatore catturato
    const cellEl = document
      .elementsFromPoint(e.clientX, e.clientY)
      .find((x) => x instanceof SVGElement && x.dataset.write) as SVGElement | undefined
    if (cellEl) {
      const r = cellEl.getBoundingClientRect()
      const a = toTable(r.left, r.top)
      const b = toTable(r.right, r.bottom)
      const key = cellEl.dataset.write!
      const was = cellEl.dataset.was
      const base = cellEl.dataset.base
      setWriting({
        id: key,
        x: a.x,
        y: a.y,
        w: b.x - a.x,
        h: b.y - a.y,
        text: state.writes?.[key] ?? (was ? state.writes?.[was] : undefined) ?? base ?? '',
        px,
        pane,
        was,
        base
      })
      return
    }
    const c = layout.targets.find(
      (tg) => tg.key && at.x >= tg.x && at.x <= tg.x + tg.w && at.y >= tg.y && at.y <= tg.y + tg.h
    )
    if (c?.key)
      setWriting({
        id: c.key,
        x: c.x,
        y: c.y,
        w: c.w,
        h: c.h,
        text: state.writes?.[c.key] ?? '',
        px,
        pane
      })
  }
  const commitWriting = (text: string): void => {
    if (!writing || !state) return
    const was = writing.was
    const now =
      pieceById(state, writing.id)?.text ??
      state.writes?.[writing.id] ??
      (was ? state.writes?.[was] : undefined) ??
      ''
    // un testo della carta lasciato com'era non diventa una scritta
    if (writing.base !== undefined && now === '' && text.trim() === writing.base.trim()) {
      setWriting(null)
      return
    }
    // una scritta con la chiave di prima passa alla nuova anche se il testo non cambia
    if (text.trim() !== now || (was && state.writes?.[was] !== undefined))
      act({ type: 'write', id: writing.id, text: text.trim(), ...(was ? { was } : {}) })
    setWriting(null)
  }
  /** Le righe del log per un'azione dei turni: chi ha fatto cosa, poi dove si è arrivati */
  const turnLog = (
    a: Extract<TableAction, { type: 'turn' }>,
    was: TurnState | undefined,
    now: TurnState | undefined,
    flow: TableFlow | undefined
  ): string[] => {
    if (!flow || !now || was === now) return []
    const out: string[] = []
    const ph = flowPhases(flow)
    if (a.op === 'start') out.push(t('table.turn.log.start', { who: seatName(now.first) }))
    else if (a.op === 'pass')
      out.push(t('table.turn.log.pass', { who: seatName(was!.active ?? 0) }))
    else if (a.op === 'done') out.push(t('table.turn.log.done', { who: seatName(a.seat) }))
    else if (a.op === 'end' && was?.active !== null && was?.active !== undefined)
      out.push(t('table.turn.log.end', { who: seatName(was.active) }))
    else if (a.op === 'set') out.push(t('table.turn.log.set', { who: a.by }))
    if (now.ended) {
      out.push(t('table.turn.log.ended'))
      return out
    }
    if (!was || was.round !== now.round)
      out.push(
        t('table.turn.log.round', { round: flow.roundLabel || t('table.turn.round'), n: now.round })
      )
    const phase = ph[now.phase]
    if ((!was || was.phase !== now.phase || was.round !== now.round) && phase.name)
      out.push(t('table.turn.log.phase', { name: phase.name }))
    if (phase.mode === 'turn' && now.active !== null) {
      const newTurn =
        !was || was.active !== now.active || was.phase !== now.phase || was.round !== now.round
      if (newTurn) out.push(t('table.turn.log.turn', { who: seatName(now.active) }))
      if (phase.steps.length && (newTurn || was?.step !== now.step))
        out.push(t('table.turn.log.step', { name: phase.steps[now.step] }))
    }
    return out
  }
  /**
   * Le righe del log come le vede un ruolo: nelle aree private coperte per lui non si dice cosa
   * succede, le note private le vedono chi le ha scritte (author) e gli amministratori
   */
  const buildLog = (
    viewRole: NetRole,
    author: string,
    cov: { x: number; y: number; w: number; h: number }[]
  ): { a: TableAction; text: string }[] => {
    if (!start) return []
    const covAt = (x: number, y: number): boolean =>
      cov.some((f) => x >= f.x && x <= f.x + f.w && y >= f.y && y <= f.y + f.h)
    const inCov = (p: TablePiece): boolean => !p.zone && covAt(p.x, p.y)
    /** Le righe del log, ognuna con la sua azione */
    const lines: { a: TableAction; text: string }[] = []
    /** L'azione di cui si scrivono le righe */
    const at: { cur: TableAction | null } = { cur: null }
    const push = (text: string): void => {
      if (at.cur) lines.push({ a: at.cur, text })
    }
    /**
     * Blocca, sblocca, ruota, porta su o giù: quando un'automazione lo fa a molti pezzi di fila
     * (`lock @table`), una riga sola con quanti sono
     */
    const many: { line: number; key: string; n: number } = { line: -1, key: '', n: 0 }
    const pushMany = (
      verb: 'lock' | 'unlock' | 'rotate' | 'raise' | 'lower',
      who: string,
      what: string
    ): void => {
      const cur = at.cur as (TableAction & { auto?: string }) | null
      const key = cur?.auto ? `${cur.n} ${cur.auto} ${verb}` : ''
      if (key && key === many.key && many.line === lines.length - 1) {
        many.n++
        lines[many.line] = {
          ...lines[many.line],
          text: t(`table.move.${verb}Many` as MessageKey, { who, n: many.n })
        }
        return
      }
      push(t(`table.move.${verb}` as MessageKey, { who, what }))
      Object.assign(many, { line: lines.length - 1, key, n: 1 })
    }
    let s = start
    /** Dove sta una casella scrivibile, per il log: il suo nome e l'area */
    const cellOf = (key: string): TableTarget | undefined =>
      layout?.targets.find((tg) => tg.key === key)
    const frameName = (hidden: string): string =>
      layout?.frames.find((f) => f.hidden === hidden)?.label ??
      layout?.hands.find((h) => h.zone === hidden)?.name ??
      ''
    // un'automazione: una riga col suo nome, poi le sue mosse come quelle di un giocatore
    const flat = actions.flatMap((a) =>
      // un bot: le sue mosse come quelle di un giocatore, senza dire perché (la regola va nel .jsonl)
      a.type === 'auto' && a.bot !== undefined
        ? a.steps.map(
            (b) => ({ ...b, n: a.n, at: a.at, by: a.by, botRule: a.bot }) as unknown as TableAction
          )
        : a.type === 'auto'
          ? [
              a,
              ...a.steps.map(
                (b) =>
                  ({
                    ...b,
                    n: a.n,
                    at: a.at,
                    by: t('table.auto.by', { name: a.name }),
                    // per il riassunto del playtest: una mossa dell'automazione, non di un giocatore
                    auto: a.name
                  }) as unknown as TableAction
              )
            ]
          : [a]
    )
    for (const a of flat) {
      at.cur = a
      if (a.type === 'auto') {
        push(t('table.auto.ran', { name: a.name }))
        for (const m of a.messages ?? []) push(`📣 ${m}`)
        for (const l of a.logs ?? []) push(l)
        continue
      }
      if (a.type === 'gather') {
        push(t('table.auto.gather', { who: a.by, deck: a.name }))
        s = applyAction(s, a)
        continue
      }
      const p = pieceById(s, a.id)
      const after = applyAction(s, a)
      // in un'area privata coperta per chi guarda non si dice cosa succede
      const before = p && inCov(p)
      const q0 = pieceById(after, a.id)
      const hiddenMove = before || (q0 && inCov(q0))
      if (a.type === 'turn') {
        for (const line of turnLog(a, s.turn, after.turn, after.flow)) push(line)
      } else if (a.type === 'feedback') {
        if (a.answers.length)
          push(
            t(layout?.questions?.length ? 'table.move.feedback' : 'table.move.freeNote', {
              who: a.by
            })
          )
      } else if (a.type === 'note') {
        // una nota privata la vedono chi l'ha scritta e gli amministratori
        if (a.shared || viewRole === 'admin' || a.by === author)
          push(
            t(a.shared ? 'table.move.noteShared' : 'table.move.notePrivate', {
              who: a.by,
              text: a.text
            })
          )
      } else if (a.type === 'reveal') {
        push(
          t(a.shown ? 'table.move.reveal' : 'table.move.unreveal', {
            who: a.by,
            area: frameName(a.id)
          })
        )
      } else if (a.type === 'write' && a.id.startsWith('card:')) {
        // una casella di una carta: la carta e il numero della casella
        const id = a.id.split(':')[1]
        const cell = a.id.slice(a.id.lastIndexOf(':') + 1)
        const q = pieceById(s, id)
        if (!q || inCov(q)) {
          s = after
          continue
        }
        // una forma o un testo scrivibile (una casella sola): il nome del livello
        const name = a.id.slice(`card:${id}:`.length, a.id.lastIndexOf(':'))
        const top = topCard(q)
        const set = top && sets.find((x) => x.name === top.set)
        const tpl = set && templates.find((x) => x.name === set.template)
        const layer = tpl && walkLayers([...tpl.front, ...tpl.back]).find((l) => l.name === name)
        const where =
          layer && layer.type !== 'grid'
            ? t('table.where.cardLayer', { card: what(q), layer: name })
            : t('table.where.cardCell', { card: what(q), n: Number(cell) + 1 })
        push(
          a.text
            ? t('table.move.write', { who: a.by, text: a.text, where })
            : t('table.move.erase', { who: a.by, where })
        )
      } else if (a.type === 'score') {
        const k = a.id.lastIndexOf(':')
        const label = a.id.slice(0, k)
        const whose = seatName(Number(a.id.slice(k + 1)))
        push(
          a.value === null
            ? t('table.move.scoreErase', { who: a.by, label, player: whose })
            : t('table.move.score', { who: a.by, label, player: whose, value: a.value })
        )
      } else if (a.type === 'write' && !p) {
        const c = cellOf(a.id)
        const f =
          c &&
          layout?.frames.find(
            (x) => c.cx >= x.x && c.cx <= x.x + x.w && c.cy >= x.y && c.cy <= x.y + x.h
          )
        const where = c ? `${c.name}${f && f.seat !== null ? ` (${f.label})` : ''}` : a.id
        // in un'area coperta per chi guarda: nel log non compare niente
        if (!(c && covAt(c.cx, c.cy)))
          push(
            a.text
              ? t('table.move.write', { who: a.by, text: a.text, where })
              : t('table.move.erase', { who: a.by, where })
          )
      } else if (hiddenMove) {
        // niente per chi non vede l'area: l'azione resta registrata e compare quando la si mostra
      } else if (a.type === 'remove' && p) {
        push(t('table.move.remove', { who: a.by, what: what(p) }))
      } else if (a.type === 'write' && p) {
        push(t('table.move.writeNote', { who: a.by, text: a.text }))
      } else if (a.type === 'spawn') {
        const q = pieceById(after, a.id)
        const where = whereIs(after, a.id)
        if (q)
          push(
            where
              ? t('table.move.spawnAt', { who: a.by, what: what(q), where })
              : t('table.move.spawn', { who: a.by, what: what(q) })
          )
      } else if (p) {
        const who = a.by
        const to = a.type === 'move' || a.type === 'moveGroup' ? whereIs(after, a.id) : ''
        const at = to ? ` ${to}` : ''
        if (a.type === 'move' && p.zone)
          push(
            t('table.move.play', { who, what: cardName(topCard(p)), hand: zoneName(p.zone) }) + at
          )
        else if (a.type === 'move') push(t('table.move.move', { who, what: what(p) }) + at)
        else if (a.type === 'stow' && p.zone !== a.zone)
          push(t('table.move.stow', { who, what: what(p), hand: zoneName(a.zone) }))
        else if (a.type === 'draw') {
          const n =
            after.pieces.filter((q) => q.zone === a.zone).length -
            s.pieces.filter((q) => q.zone === a.zone).length
          push(
            p.kind === 'card'
              ? t('table.move.stow', { who, what: what(p), hand: zoneName(a.zone) })
              : t('table.move.draw', { who, n, what: what(p), hand: zoneName(a.zone) })
          )
        } else if (a.type === 'stow' && p.zone === a.zone)
          push(t('table.move.reorder', { who, hand: zoneName(a.zone) }))
        else if (a.type === 'stack') {
          const o = pieceById(s, a.onto)
          push(
            t(a.bottom ? 'table.move.stackBottom' : 'table.move.stack', {
              who,
              what: what(p),
              onto: o ? what(o) : ''
            })
          )
        } else if (a.type === 'roll') {
          const q = pieceById(after, a.id)
          push(
            t(a.set ? 'table.move.setFace' : 'table.move.roll', {
              who,
              what: p.label || t('table.die'),
              face: q ? cardName(topCard(q)) : ''
            })
          )
        } else if (a.type === 'peek')
          push(t('table.move.peek', { who, what: what({ ...p, faceUp: true }) }))
        else if (a.type === 'count')
          push(
            t('table.move.count', { who, what: p.label || t('table.shape.counter'), n: a.value })
          )
        else if (a.type === 'lock') pushMany(a.locked ? 'lock' : 'unlock', who, what(p))
        else if (a.type === 'arrange') push(t('table.move.arrange', { who, n: a.places.length }))
        else if (a.type === 'group') {
          const q = pieceById(after, a.id)
          push(t('table.move.group', { who, n: a.ids.length, what: q ? what(q) : '' }))
        } else if (a.type === 'moveGroup')
          push(t('table.move.moveGroup', { who, what: what(p), n: a.ids.length - 1 }) + at)
        else if (a.type === 'flip') {
          const q = pieceById(after, a.id)
          push(t('table.move.flip', { who, what: q ? what(q) : what(p) }))
        } else if (a.type === 'rotate') pushMany('rotate', who, what(p))
        else if (a.type === 'shuffle')
          push(
            t('table.move.shuffle', {
              who,
              deck: p.label || (p.kind === 'bag' ? t('table.bag') : topCard(p).set)
            })
          )
        else if (a.type === 'raise') pushMany('raise', who, what(p))
        else if (a.type === 'lower') pushMany('lower', who, what(p))
        else if (a.type === 'search') {
          const n = a.picks.length
          const deck = p.label || (p.kind === 'bag' ? t('table.bag') : cardName(topCard(p)))
          // coperti, gli altri non sanno quali sono
          const names = a.picks.map((k) => cardName(p.cards[p.kind === 'supply' ? 0 : k]))
          const list = a.faceUp && !a.zone ? names.join(', ') : ''
          push(
            a.zone
              ? t('table.move.searchHand', { who, n, deck, hand: zoneName(a.zone) })
              : list
                ? t('table.move.search', { who, n, deck, what: list })
                : t('table.move.searchDown', { who, n, deck })
          )
        } else if (a.type === 'take') {
          const q = after.pieces[after.pieces.length - 1]
          push(
            t('table.move.take', {
              who,
              what: q.faceUp ? cardName(topCard(q)) : t('table.faceDown'),
              deck: p.kind === 'bag' ? p.label || t('table.bag') : p.label || topCard(p).set
            })
          )
        } else if (a.type === 'stackable')
          push(t(a.on ? 'table.move.stackOn' : 'table.move.stackOff', { who, what: what(p) }))
        else if (a.type === 'bagOrder')
          push(
            t(a.ordered ? 'table.move.bagOrdered' : 'table.move.bagRandom', { who, what: what(p) })
          )
        else if (a.type === 'limit')
          push(
            a.count === null
              ? t('table.move.limitEndless', { who, what: p.label || cardName(topCard(p)) })
              : t('table.move.limit', { who, what: p.label || cardName(topCard(p)), n: a.count })
          )
      }
      s = after
    }
    return lines
  }
  /** Il log che l'host manda all'ospite, già com'è per il suo posto */
  const guestLog = useMemo(
    () =>
      (guest?.game?.log ?? []).map((l) => ({
        a: {
          n: l.n,
          by: l.by,
          at: '',
          type: l.turn ? 'turn' : l.note ? 'note' : 'move',
          id: ''
        } as TableAction,
        text: l.text
      })),
    [guest?.game?.log]
  )
  const logEntries = useMemo(
    () => (guestView ? guestLog : buildLog(role, noteAuthor, [...covered])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [start, actions, catalog, layout, covered, role, noteAuthor, seatKey, guestLog, guestView]
  )
  const log = useMemo(() => logEntries.map((e) => e.text), [logEntries])
  /** Le facce chieste dagli ospiti (Safari) che la finestra dell'host deve disegnare, in fila */
  const [faceJobs, setFaceJobs] = useState<{ id: number; key: string }[]>([])
  /** Cambia con i set e i template: gli ospiti non tengono immagini di facce vecchie */
  const facesVersion = useMemo(() => {
    let h = 0
    const text = JSON.stringify([templates, sets.map((x) => [x.name, x.template, x.data])])
    for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0
    return (h >>> 0).toString(36)
  }, [sets, templates])
  /** Per l'ospite su Safari (o con ?faces=1): le facce delle carte come immagini dell'host */
  const guestFaces = guest?.game?.faces
  const faceUrl = useMemo(() => {
    const v = guestFaces
    const base = joinAddress()
    if (!v || !base || !wantsFaceImages()) return null
    return (src: string): string =>
      `${base}/api/face?v=${encodeURIComponent(v)}&key=${encodeURIComponent(src)}`
  }, [guestFaces])
  /** I ruoli di chi è collegato: per ognuno si prepara la sua vista */
  const netRoles = [...new Set(netPeople.map((p) => personKey(p)))].sort().join(',')
  /** Per ogni riga di ogni set la prima con lo stesso retro: le carte coperte agli ospiti */
  const backs = useMemo(() => {
    const out = new Map<string, number[]>()
    for (const st of sets)
      out.set(
        st.name,
        backRows(
          st.data,
          templates.find((x) => x.name === st.template)
        )
      )
    return out
  }, [sets, templates])
  // il tavolo copre tutta la finestra: lo dice alla pagina (si veda html.table-open in main.css)
  useEffect(() => {
    document.documentElement.classList.add('table-open')
    return () => document.documentElement.classList.remove('table-open')
  }, [])
  /**
   * Le facce delle carte come immagini, disegnate una volta (si veda faceBitmaps): valgono finché
   * non cambia qualcosa di ciò che le carte mostrano. I retri uguali di un set sono una sola
   * immagine. Gli ospiti che ricevono le facce dall'host (Safari) non le usano
   */
  const bindCtx = useBindContext()
  const faceStore = useMemo(() => {
    // di meta contano i valori: l'oggetto rinasce a ogni apertura del tavolo
    const store = faceBitmapsFor([
      sets,
      templates,
      meta.name,
      meta.author,
      meta.version,
      project.fonts,
      bindCtx.assets,
      bindCtx.styles,
      bindCtx.variables,
      bindCtx.hasFont,
      bindCtx.localization,
      JSON.stringify(bindCtx.numbers ?? null)
    ])
    store.backs = backs
    return store
  }, [sets, templates, meta, project.fonts, bindCtx, backs])
  useLayoutEffect(() => {
    setActiveFaces(faceUrl ? null : faceStore)
    return () => setActiveFaces(null)
  }, [faceStore, faceUrl])
  // le carte della partita che ancora non si vedono (nei mazzi, coperte) si preparano a tavolo
  // fermo, così girarle non fa aspettare
  const allPieces = state?.pieces
  useEffect(() => {
    if (!allPieces || faceUrl) return undefined
    const id = setTimeout(() => {
      const keys = new Set<string>()
      for (const p of allPieces)
        for (const c of p.cards) {
          if (genericOf(c)) continue
          keys.add(faceStore.keyOf(c, true))
          keys.add(faceStore.keyOf(c, false))
          if (keys.size > 600) break
        }
      faceStore.prepare([...keys])
    }, 1500)
    return () => clearTimeout(id)
  }, [allPieces, faceStore, faceUrl])
  /** Quello che vede ogni ruolo collegato: lo stato filtrato, il capo delle mosse, il log */
  const netViews = (): Record<string, NetView> => {
    const now = replayTable(start!, actions)
    const info: ViewInfo = {
      frames: layout?.frames ?? [],
      hands: layout?.hands ?? [],
      backOf: (c) => ({ set: c.set, row: backs.get(c.set)?.[c.row - 1] ?? 1 })
    }
    const heads = actions.map(
      (a) =>
        ({
          n: a.n,
          at: a.at,
          by: a.by,
          type: a.type,
          id: a.id,
          ...(a.type === 'roll' ? { set: a.set, value: a.value } : {}),
          ...(a.type === 'auto' ? { button: a.button, steps: [] } : {}),
          // chi ha già risposto alle domande di fine partita (le risposte restano all'host)
          ...(a.type === 'feedback' ? { seat: a.seat, answers: [] } : {})
        }) as TableAction
    )
    const sh = sheetOf(now)
    const out: Record<string, NetView> = {}
    for (const key of netRoles.split(',').filter(Boolean)) {
      const watcher = key.startsWith('observer@') ? key.slice(9) : null
      const r: NetRole =
        watcher !== null
          ? 'observer'
          : key.startsWith('seat:')
            ? Number(key.slice(5))
            : (key as NetRole)
      const author = watcher ?? (typeof r === 'number' ? seatName(r) : r === 'admin' ? you : '')
      out[key] = {
        start: viewState(now, r, info),
        actions: heads,
        log: buildLog(r, author, coveredFrames(now, r, info)).map((e) => ({
          n: e.a.n,
          by: e.a.by,
          ...(e.a.type === 'turn' ? { turn: true } : {}),
          ...(e.a.type === 'note' ? { note: true } : {}),
          text: e.text
        })),
        sheet: sh
      }
    }
    return out
  }
  // ——— le domande di fine partita (`question` del tavolo) ———
  const questions = layout?.questions ?? []
  /**
   * Il modulo di fine partita: le domande del tavolo o, se non ce ne sono, una sola nota libera
   * (il testo è dell'app, non del tavolo), che nel riassunto diventa una nota di chi la scrive
   */
  const freeNote = !questions.length
  const formQuestions: TableQuestion[] = freeNote
    ? [{ text: t('table.feedback.freeNote'), kind: 'text' }]
    : questions
  /** Le risposte già date, per posto: vale l'ultima */
  const answeredBySeat = useMemo(() => {
    const m = new Map<number, FeedbackAnswer[]>()
    // una mossa con il solo contatto (nessuna risposta) non conta come risposta
    for (const a of actions) if (a.type === 'feedback' && a.answers.length) m.set(a.seat, a.answers)
    return m
  }, [actions])
  /** Email o telefono lasciati per ricevere il questionario più tardi, per posto */
  const contactsBySeat = useMemo(() => {
    const m = new Map<number, string>()
    for (const a of actions)
      if (a.type === 'feedback' && a.contact !== undefined) {
        if (a.contact) m.set(a.seat, a.contact)
        else m.delete(a.seat)
      }
    return m
  }, [actions])
  // il link al questionario: legato all'inizio della partita, vale anche prima di «Fine test»
  const questionsLink =
    layout?.answersEmail && questions.length && actions[0]
      ? questionnaireUrl({
          id: actions[0].at,
          game: project.file.name,
          table: source ? sourceName(source) : '',
          to: layout.answersEmail,
          lang,
          questions
        })
      : undefined
  /** null = chiuso; 'answer' = rispondere; 'end' = con «Fine test», prima del riassunto */
  const [feedbackOpen, setFeedbackOpen] = useState<null | 'answer' | 'end'>(null)
  /** L'host ha chiesto agli ospiti di rispondere (dopo «Fine test») */
  const [feedbackAsk, setFeedbackAsk] = useState(false)
  /** L'ospite ha chiuso la finestra delle domande che l'host gli aveva aperto */
  const [askDismissed, setAskDismissed] = useState(false)
  /** I posti delle persone (non dei bot) */
  const humanSeats = Array.from({ length: players }, (_, k) => k)
    .filter((k) => !botOf(k))
    .map((k) => ({ seat: k, name: seatName(k) }))
  /** Per chi può rispondere chi guarda: l'ospite per sé, l'host per i posti senza un ospite */
  const answerSeats = guest
    ? typeof guest.you.role === 'number'
      ? humanSeats.filter((s) => s.seat === guest.you.role)
      : []
    : hosting
      ? humanSeats.filter((s) => {
          const h = seatHolder(s.seat)
          return h === null || h === 'host'
        })
      : humanSeats
  const guestAsked =
    !!guest &&
    !!guest.game?.ask &&
    !askDismissed &&
    answerSeats.length > 0 &&
    !answeredBySeat.has(answerSeats[0].seat)
  const answerFeedback = (k: number, answers: FeedbackAnswer[], contact?: string): void => {
    const body: TableActionBody = {
      type: 'feedback',
      id: '',
      seat: k,
      answers,
      ...(contact !== undefined ? { contact } : {})
    }
    if (guest) {
      guest.request({ kind: 'action', body })
      return
    }
    setActions((prev) => [
      ...prev,
      { ...body, n: prev.length + 1, at: new Date().toISOString(), by: seatName(k) } as TableAction
    ])
  }
  /**
   * «Fine partita»: il riassunto subito, poi il modulo (le domande o la nota libera); ogni risposta
   * aggiorna il riassunto
   */
  const askEndTest = (): void => {
    void endTest(freeNote)
    if (humanSeats.length) {
      if (hosting) setFeedbackAsk(true)
      setFeedbackOpen('end')
    }
  }
  const feedbackDialog = (feedbackOpen || guestAsked) && (
    <FeedbackDialog
      questions={formQuestions}
      title={freeNote ? t('table.feedback.freeTitle') : undefined}
      seats={answerSeats}
      answered={answeredBySeat}
      link={questionsLink}
      contacts={contactsBySeat}
      ending={feedbackOpen === 'end' ? { all: humanSeats } : undefined}
      onAnswer={answerFeedback}
      onContact={(k, contact) => answerFeedback(k, [], contact)}
      onClose={() => {
        if (feedbackOpen === 'end') setFeedbackAsk(false)
        setFeedbackOpen(null)
        if (guestAsked) setAskDismissed(true)
      }}
    />
  )

  // la partita va agli ospiti a ogni cambio
  useEffect(() => {
    if (!hosting || !start || source?.kind !== 'table' || editing) return
    window.api.tableNetPublish(
      {
        table: source.doc,
        players,
        ...(variants.length ? { picks } : {}),
        seats: Array.from({ length: players }, (_, n) => ({
          name: seatName(n),
          color: seatColor(n)
        })),
        // chi entra sceglie fra tutti i colori della tavolozza (e quelli dei posti, se diversi)
        palette: [
          ...new Set([
            ...palette.map((c) => c.toLowerCase()),
            ...Array.from({ length: players }, (_, n) => seatColor(n).toLowerCase())
          ])
        ],
        reserved,
        faces: facesVersion,
        ...(feedbackAsk ? { ask: true as const } : {}),
        // le parti che cambiano da un ruolo all'altro vanno in views
        start: { pieces: [], nextId: 0 },
        actions: []
      },
      netViews()
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    hosting,
    start,
    actions,
    players,
    seats,
    source,
    editing,
    netRoles,
    facesVersion,
    palette,
    feedbackAsk
  ])

  // ——— "End test": riassunto e log della partita in playtest/, come il registratore di TTS ———
  /** `noQuestions`: chi chiude il test (l'amministratore) legge che può aggiungere le domande */
  /** Chiude il tavolo; una partita con mosse e senza riassunto chiede prima se scriverlo */
  const closeTable = async (): Promise<void> => {
    const r = await leaveEditor()
    if (!r.ok) return
    if (
      !guest &&
      source &&
      replayAt === null &&
      actions.length > 0 &&
      summaryAt !== actions.length
    ) {
      const choice = await askChoice({
        title: t('table.closeSummary.title'),
        message: t('table.closeSummary.message'),
        ok: t('table.closeSummary.write'),
        alt: t('table.closeSummary.skip')
      })
      if (choice === 'cancel') return
      if (choice === 'ok') {
        // prima il modulo (le domande o la nota libera): il tavolo resta aperto
        if (humanSeats.length) {
          askEndTest()
          return
        }
        await endTest()
      }
    }
    onClose()
  }
  const endTest = async (noQuestions = false, quiet = false): Promise<void> => {
    if (guest) return
    if (!state || !actions.length || !source) return
    const kind = (a: TableAction): PlaytestActionKind => {
      switch (a.type) {
        case 'take':
        case 'draw':
        case 'search':
          return 'draw'
        case 'stow':
          return 'take'
        case 'flip':
          return 'flip'
        case 'shuffle':
          return 'shuffle'
        case 'roll':
          return 'roll'
        case 'note':
          return 'note'
        case 'feedback':
          return 'feedback'
        case 'turn':
          return 'turn'
        default:
          return 'move'
      }
    }
    /** Chi l'ha fatta: un giocatore, oppure un'automazione */
    const autoFields = (a: TableAction): { player?: string; auto?: string; bot?: string } => {
      const rule = (a as { botRule?: string }).botRule
      if (rule !== undefined) return { player: a.by, bot: rule }
      const name = a.type === 'auto' ? a.name : (a as { auto?: string }).auto
      return name ? { auto: name } : { player: a.by }
    }
    // senza domande la risposta al modulo è una nota libera: conta l'ultima di ogni posto, se scritta
    const lastFeedback = new Map<number, TableAction>()
    if (freeNote)
      for (const a of actions)
        if (a.type === 'feedback' && a.answers.length) lastFeedback.set(a.seat, a)
    const freeNoteOf = (a: TableAction): string | null => {
      if (a.type !== 'feedback' || lastFeedback.get(a.seat) !== a) return null
      const v = a.answers[0]
      return typeof v === 'string' && v.trim() ? v.trim() : null
    }
    const hands: Record<string, string[]> = {}
    for (const p of state.pieces)
      if (p.zone?.startsWith('hand:')) (hands[zoneName(p.zone)] ??= []).push(what(p))
    // i dati dei set usati, e che cosa è cambiato dalla partita precedente dello stesso tavolo
    const data = usedData()
    const tableBase = sourceName(source)
    const startTurn = actions.find(
      (a): a is TableAction & { type: 'turn'; op: 'start'; first: number } =>
        a.type === 'turn' && (a as { op?: string }).op === 'start'
    )
    const firstSeat = startTurn?.first
    let dataChanges: DataChanges | undefined
    const base = playtestName(project.file.name, new Date(actions[0].at))
    let name = base
    try {
      const logs = await window.api.readPlaytestLogs()
      // due partite iniziate nello stesso minuto: la seconda non copre la prima
      const taken = new Map(logs.map((l) => [l.name, tableRecordFromJsonl(l.text)?.started]))
      for (let k = 2; taken.has(name) && taken.get(name) !== actions[0].at; k++)
        name = `${base} (${k})`
      const prev = logs
        .map((l) => ({ name: l.name, r: tableRecordFromJsonl(l.text) }))
        .filter(
          (x): x is { name: string; r: PlaytestRecord & { data: PlaytestData } } =>
            !!x.r?.data && x.r.tableBase === tableBase && x.r.started < actions[0].at
        )
        .sort((x, y) => y.r.started.localeCompare(x.r.started))[0]
      if (prev) dataChanges = diffData(prev.r.data, data, prev.name)
    } catch {
      // senza i log di prima il riassunto non dice che cosa è cambiato
    }
    const now = new Date().toISOString()
    const record: PlaytestRecord = {
      game: project.file.name,
      started: actions[0].at,
      ended: now,
      actions: logEntries.map((e, i) => ({
        n: i + 1,
        time: e.a.at,
        ...autoFields(e.a),
        action: e.a.type === 'auto' ? 'auto' : freeNoteOf(e.a) !== null ? 'note' : kind(e.a),
        ...(e.a.type === 'note' ? { note: e.a.text, shared: e.a.shared } : {}),
        ...(freeNoteOf(e.a) !== null
          ? {
              player: seatName((e.a as { seat: number }).seat),
              note: freeNoteOf(e.a)!,
              shared: true
            }
          : {}),
        // il riassunto mette già il suo segno alle note
        text: e.text.replace(/^📝 /, '')
      })),
      names: {},
      hands,
      // con le varianti, quelle scelte accanto al nome del tavolo
      table: variantLabel ? `${sourceName(source)} (${variantLabel})` : sourceName(source),
      colors: Object.fromEntries(
        Array.from({ length: players }, (_, n) => [seatName(n), seatColor(n)])
      ),
      tableBase,
      data,
      ...(goal.trim() ? { goal: goal.trim() } : {}),
      ...(dataChanges ? { dataChanges } : {}),
      ...(firstSeat !== undefined ? { firstSeat } : {}),
      ...(state.turn ? { rounds: state.turn.round } : {}),
      ...(start ? { played: playedCards(start, actions) } : {}),
      ...(breaks.length ? { breaks } : {}),
      ...(contactsBySeat.size
        ? {
            contacts: Object.fromEntries(
              [...contactsBySeat].sort((x, y) => x[0] - y[0]).map(([k, c]) => [seatName(k), c])
            )
          }
        : {}),
      ...(questions.length && answeredBySeat.size
        ? {
            feedback: {
              questions,
              answers: [...answeredBySeat]
                .sort((x, y) => x[0] - y[0])
                .map(([k, values]) => ({ player: seatName(k), values }))
            }
          }
        : {}),
      ...(sheet
        ? {
            scores: {
              players: sheet.totals.map((_, n) => seatName(n)),
              rows: sheet.rows.map((r) => ({ label: r.label, values: r.values })),
              totals: sheet.totals
            }
          }
        : {})
    }
    const md = playtestMarkdown(record, `${name}.jsonl`, lang === 'it' ? 'it' : 'en')
    try {
      await window.api.writePlaytest(name, playtestJsonl(record, 'Stella table'), md)
      onPlaytest(name, md)
      setSummaryAt(actions.length)
      setSummaryLive(true)
      if (!quiet)
        setGameNotice(
          t('table.playtestWritten', { name }) +
            (noQuestions ? ` ${t('table.feedback.noQuestions')}` : '')
        )
    } catch (err) {
      setGameNotice(t('table.game.saveFailed', { error: String(err) }))
    }
  } // dopo Fine partita il riassunto segue la partita: una risposta (anche da un ospite) o una mossa
  // nuova lo riscrive, poco dopo
  useEffect(() => {
    if (!summaryLive || summaryAt === null || actions.length <= summaryAt) return
    const id = window.setTimeout(() => void endTest(false, true), 1500)
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summaryLive, summaryAt, actions.length])
  // anche l'obiettivo scritto o corretto dopo Fine partita entra nel riassunto
  useEffect(() => {
    if (!summaryLive || summaryAt === null) return
    const id = window.setTimeout(() => void endTest(false, true), 1500)
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal])

  // le mani dei posti senza un'area possono andare oltre il bordo destro del tavolo
  const handRoomW = layout
    ? Math.max(0, ...otherHandBoxes.map((b) => b.x + b.w - (layout.area.x + layout.area.w)))
    : 0
  const handRoom = layout
    ? Math.max(0, ...otherHandBoxes.map((b) => b.y + b.h + 4 - (layout.area.y + layout.area.h)))
    : 0
  const area = ((): { x: number; y: number; w: number; h: number } | null => {
    if (!layout) return null
    // un giocatore guarda le aree comuni e la sua
    const mine = layout.frames.filter((f) => f.seat === null || f.seat === player)
    const own = layout.frames.filter((f) => f.seat === player)
    if (player === null || !own.length)
      return { ...layout.area, w: layout.area.w + handRoomW, h: layout.area.h + handRoom }
    // centrata sulla propria area: quella comune le sta sopra
    const b = unionBox(mine)
    const o = unionBox(own)
    const cx = o.x + o.w / 2
    const half = Math.max(cx - b.x, b.x + b.w - cx)
    return { x: cx - half, y: b.y, w: half * 2, h: b.h + handRoom }
  })()
  /** Cosa inquadra un riquadro: con la vista divisa il primo le aree comuni, il secondo i giocatori */
  const paneArea = (i: number): typeof area => {
    if (split === 'single' || !layout) return area
    const common = layout.frames.filter((f) => f.seat === null)
    const own = layout.frames.filter(
      (f) => f.seat !== null && (player === null || f.seat === player)
    )
    const list = i === 0 ? common : own
    if (!list.length) return area
    const b = unionBox(list)
    return i === 0 ? b : { ...b, h: b.h + handRoom }
  }
  /** La vista che inquadra un riquadro; `whole` = in vista unica tutto il tavolo, tutti i posti */
  const fitView = (i: number, whole = false): ViewBox | null => {
    const a =
      // in Prepara il tavolo «Adatta» mostra sempre tutto il tavolo, con tutte le aree
      ((whole && split === 'single') || editing) && layout
        ? { ...layout.area, w: layout.area.w + handRoomW, h: layout.area.h + handRoom }
        : paneArea(Math.min(i, panes.length - 1))
    const r = rooms[Math.min(i, panes.length - 1)]
    return a
      ? {
          cx: a.x + a.w / 2,
          cy: a.y + a.h / 2,
          k: Math.min(
            MAX_K,
            Math.max(MIN_K, Math.min(r.w / (a.w + FIT_MARGIN * 2), r.h / (a.h + FIT_MARGIN * 2)))
          )
        }
      : null
  }
  const [vbs, setVbs] = useState<(ViewBox | null)[]>([null, null])
  /** Cambia la vista del riquadro attivo (l'ultimo cliccato) o di quello indicato */
  // finché nessuno sposta o ingrandisce la vista, segue le dimensioni dei riquadri
  const touched = useRef(false)
  const setVb = (
    u: ViewBox | null | ((v: ViewBox | null) => ViewBox | null),
    pane = paneRef.current
  ): void => {
    touched.current = true
    const i = Math.min(pane, panes.length - 1)
    setVbs((prev) => {
      const next = [...prev]
      next[i] = typeof u === 'function' ? u(prev[i]) : u
      return next
    })
  }
  // la prima vista, e una nuova a ogni schema, si adatta all'area
  const fitted = useRef<string>('')
  useEffect(() => {
    const sizes = panes.map((i) => `${rooms[i].w}x${rooms[i].h}`).join(',')
    const key = `${game.source}:${players}:${role}:${split}:${sizes}`
    if (!area || fitted.current === key) return
    if (touched.current && fitted.current.startsWith(`${game.source}:${players}:${role}:${split}:`))
      return
    fitted.current = key
    touched.current = false
    setVbs([fitView(0), fitView(1)])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [area, rooms, game.source, players, role, split])
  /** «Tutto il tavolo»: in vista unica tutto il tavolo, centrato sul tavolo e non sulla propria area */
  const fitAll = (): void => {
    touched.current = false
    setVbs([fitView(0, true), fitView(1, true)])
  }
  const viewOf = (i: number): ViewBox => vbs[i] ?? fitView(i) ?? { cx: 0, cy: 0, k: 1 }
  const view = viewOf(active)
  const viewBoxOf = (i: number): string => {
    const v = viewOf(i)
    const r = rooms[i]
    return `${v.cx - r.w / 2 / v.k} ${v.cy - r.h / 2 / v.k} ${r.w / v.k} ${r.h / v.k}`
  }
  /**
   * Quanto si guarda da vicino ogni riquadro, a vista ferma da un quarto di secondo: le carte che
   * si vedono più grandi della loro immagine tornano al disegno dal vivo
   */
  const [sharps, setSharps] = useState<(FaceSharp | null)[]>([null, null])
  const sharpKey = [0, 1]
    .map((i) => {
      const v = viewOf(i)
      const r = rooms[i]
      return r ? `${v.cx} ${v.cy} ${v.k} ${r.w} ${r.h}` : ''
    })
    .join('|')
  useEffect(() => {
    const id = setTimeout(() => {
      const dpr = window.devicePixelRatio || 1
      setSharps(
        sharpKey.split('|').map((part) => {
          if (!part) return null
          const [cx, cy, k, w, h] = part.split(' ').map(Number)
          return {
            res: k * dpr,
            x0: cx - w / 2 / k,
            y0: cy - h / 2 / k,
            x1: cx + w / 2 / k,
            y1: cy + h / 2 / k
          }
        })
      )
    }, 250)
    return () => clearTimeout(id)
  }, [sharpKey])
  /** Due dita sul tavolo: il gesto del primo dito si ferma */
  const pinching = useRef(false)
  const zoomBy = (f: number, at?: { x: number; y: number }, pane = paneRef.current): void =>
    setVb((v) => {
      const cur = v ?? viewOf(Math.min(pane, panes.length - 1))
      const k = Math.min(MAX_K, Math.max(MIN_K, cur.k * f))
      if (!at) return { ...cur, k }
      // il punto sotto il puntatore resta fermo
      return {
        k,
        cx: at.x - ((at.x - cur.cx) * cur.k) / k,
        cy: at.y - ((at.y - cur.cy) * cur.k) / k
      }
    }, pane)
  /**
   * La misura dei riquadri del tavolo e della mano, tenuta finché qualcosa può spostarli (un clic,
   * la rotella, la finestra che cambia misura): durante un trascinamento si chiede a ogni movimento
   * del puntatore, e leggerla dopo un disegno costringe il browser a ricalcolare tutta la pagina
   */
  const rects = useRef(new Map<Element, DOMRect>())
  useEffect(() => {
    const clear = (): void => rects.current.clear()
    const opts = { capture: true, passive: true }
    window.addEventListener('pointerdown', clear, opts)
    window.addEventListener('wheel', clear, opts)
    window.addEventListener('resize', clear, opts)
    window.addEventListener('scroll', clear, opts)
    window.addEventListener('keydown', clear, opts)
    return () => {
      window.removeEventListener('pointerdown', clear, opts)
      window.removeEventListener('wheel', clear, opts)
      window.removeEventListener('resize', clear, opts)
      window.removeEventListener('scroll', clear, opts)
      window.removeEventListener('keydown', clear, opts)
    }
  }, [])
  const rectOf = (el: Element | null | undefined): DOMRect | undefined => {
    if (!el) return undefined
    let r = rects.current.get(el)
    if (!r) {
      r = el.getBoundingClientRect()
      rects.current.set(el, r)
    }
    return r
  }
  /** Il riquadro sotto un punto dello schermo, o quello attivo */
  const paneAt = (x: number, y: number): number => {
    for (const i of panes) {
      const r = rectOf(stages.current[i])
      if (r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return i
    }
    return Math.min(paneRef.current, panes.length - 1)
  }
  /** Da un punto dello schermo ai mm del tavolo, nel riquadro che sta sotto */
  const toTable = (clientX: number, clientY: number): { x: number; y: number } => {
    const m = svgs.current[paneAt(clientX, clientY)]?.getScreenCTM()
    if (!m) return { x: 0, y: 0 }
    const p = new DOMPoint(clientX, clientY).matrixTransform(m.inverse())
    return { x: p.x, y: p.y }
  }
  useEffect(() => {
    const offs = panes.map((i) => {
      const el = svgs.current[i]
      if (!el) return () => {}
      const onWheel = (e: WheelEvent): void => {
        e.preventDefault()
        // la rotella ingrandisce il riquadro sotto il puntatore, ma non lo rende quello attivo
        zoomBy(Math.exp(-e.deltaY * 0.0015), toTable(e.clientX, e.clientY), i)
      }
      // due dita: si ingrandisce e si sposta il tavolo (telefoni e tablet)
      let last: { d: number; mx: number; my: number } | null = null
      const onTouch = (e: TouchEvent): void => {
        if (e.touches.length !== 2) {
          last = null
          if (!e.touches.length) pinching.current = false
          return
        }
        e.preventDefault()
        const [a, b] = [e.touches[0], e.touches[1]]
        const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
        const mx = (a.clientX + b.clientX) / 2
        const my = (a.clientY + b.clientY) / 2
        pinching.current = true
        if (last && d > 0 && last.d > 0) {
          const p0 = toTable(last.mx, last.my)
          const p1 = toTable(mx, my)
          setVb((v) => {
            const cur = v ?? viewOf(i)
            return { ...cur, cx: cur.cx - (p1.x - p0.x), cy: cur.cy - (p1.y - p0.y) }
          }, i)
          zoomBy(d / last.d, p1, i)
        }
        last = { d, mx, my }
      }
      el.addEventListener('wheel', onWheel, { passive: false })
      el.addEventListener('touchstart', onTouch, { passive: false })
      el.addEventListener('touchmove', onTouch, { passive: false })
      el.addEventListener('touchend', onTouch)
      return () => {
        el.removeEventListener('wheel', onWheel)
        el.removeEventListener('touchstart', onTouch)
        el.removeEventListener('touchmove', onTouch)
        el.removeEventListener('touchend', onTouch)
      }
    })
    return () => offs.forEach((off) => off())
  })

  const [notes, setNotes] = useState(false)
  /** Il foglio dei punteggi aperto; si apre da solo a fine partita */
  const [scoresOpen, setScoresOpen] = useState(false)
  const ended = !!state?.turn?.ended
  const [seenEnded, setSeenEnded] = useState(ended)
  if (seenEnded !== ended) {
    setSeenEnded(ended)
    if (ended && sheet) setScoresOpen(true)
  }
  /** Scrive un punteggio a mano (chi guarda soltanto non può) */
  const writeScore = (label: string, seatN: number, raw: string): void => {
    const v = raw.trim() === '' ? null : Number(raw.replace(',', '.'))
    if (v !== null && !Number.isFinite(v)) return
    const id = scoreKey(label, seatN)
    if ((state?.scores?.[id] ?? null) === v) return
    act({ type: 'score', id, value: v })
  }
  /** Chi può scrivere i punteggi a mano di un posto: l'amministratore o quel giocatore */
  const canScore = (seatN: number): boolean => !observer && (player === null || player === seatN)
  // ——— mani: si vede quella del posto scelto (per ora chi gioca guarda un posto alla volta) ———
  const seatHands = (layout?.hands ?? []).filter((h) => h.seat === viewSeat)
  const [handTab, setHandTab] = useState(0)
  const handRef = useRef<HTMLDivElement>(null)
  // altezza delle carte nella mano, trascinando il bordo in alto; resta per la volta dopo
  const [handH, setHandH] = useState(
    () => Number(localStorage.getItem('stella.tableHand')) || HAND_DEFAULT
  )
  useEffect(() => localStorage.setItem('stella.tableHand', String(Math.round(handH))), [handH])
  /** Come si vedono le carte nella mano: in fila o a capo (ogni `perRow`), e quanto si coprono */
  const [handView, setHandView] = useState<HandView>(() => {
    try {
      return { ...HAND_VIEW, ...JSON.parse(localStorage.getItem('stella.tableHandView') ?? '{}') }
    } catch {
      return HAND_VIEW
    }
  })
  useEffect(
    () => localStorage.setItem('stella.tableHandView', JSON.stringify(handView)),
    [handView]
  )
  /** La mano sotto il tavolo o a lato, e quanto è larga a lato; restano per la volta dopo */
  const [handPlace, setHandPlace] = useState<HandPlace>(() => {
    const v = localStorage.getItem('stella.tableHandPlace')
    return v === 'left' || v === 'right' ? v : 'bottom'
  })
  useEffect(() => localStorage.setItem('stella.tableHandPlace', handPlace), [handPlace])
  const [handW, setHandW] = useState(
    () => Number(localStorage.getItem('stella.tableHandW')) || HAND_W_DEFAULT
  )
  useEffect(() => localStorage.setItem('stella.tableHandW', String(Math.round(handW))), [handW])
  /** Una carta trascinata sta sopra la mano */
  const [handHot, setHandHot] = useState(false)
  /** L'ultima carta della mano cliccata: da lei parte la scelta di un intervallo (⌥/Alt+clic) */
  const handAnchor = useRef<string | null>(null)
  /** Il riquadro che si trascina sullo spazio vuoto della mano per scegliere più carte */
  const [handBand, setHandBand] = useState<{
    x0: number
    y0: number
    x1: number
    y1: number
  } | null>(null)
  const startHandBand = (e: React.PointerEvent): void => {
    if (e.button !== 0 || (e.target as Element).closest('[data-hand-piece]')) return
    e.preventDefault()
    const x0 = e.clientX
    const y0 = e.clientY
    const add = e.metaKey || e.ctrlKey
    let band = { x0, y0, x1: x0, y1: y0 }
    const move = (ev: PointerEvent): void => {
      band = { x0, y0, x1: ev.clientX, y1: ev.clientY }
      setHandBand(band)
    }
    const up = (): void => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      setHandBand(null)
      const l = Math.min(band.x0, band.x1)
      const r = Math.max(band.x0, band.x1)
      const t0 = Math.min(band.y0, band.y1)
      const b = Math.max(band.y0, band.y1)
      // un clic sul vuoto toglie la scelta
      if (r - l < 3 && b - t0 < 3) {
        // doppio clic: le carte scelte sul tavolo vengono nella mano, in quel punto
        const cards = tapMovable().filter((p) => p.kind === 'card')
        if (cards.length && hand && !add) {
          if (!doubleEmpty(x0, y0)) return
          let index = handIndex(x0, y0)
          for (const c of cards) act({ type: 'stow', id: c.id, zone: hand.zone, index: index++ })
          setSelected([])
          return
        }
        if (!add) setSelected([])
        return
      }
      const ids = [...(handRef.current?.querySelectorAll<SVGElement>('[data-hand-piece]') ?? [])]
        .filter((el) => {
          const q = el.getBoundingClientRect()
          return q.right > l && q.left < r && q.bottom > t0 && q.top < b
        })
        .map((el) => el.dataset.handPiece!)
      setSelected((s) => (add ? [...new Set([...s, ...ids])] : ids))
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  /** Dove andrebbe nella mano la carta trascinata: il posto tra quelle che restano */
  const [handDrop, setHandDrop] = useState<number | null>(null)
  const hand = seatHands[Math.min(handTab, seatHands.length - 1)] ?? null
  /** La linguetta di una mano sotto il puntatore: una carta lasciata lì passa in quella mano */
  const [tabHot, setTabHot] = useState<string | null>(null)
  const tabAt = (x: number, y: number): string | null => {
    for (const el of handRef.current?.querySelectorAll<HTMLElement>('[data-hand-tab]') ?? []) {
      const r = el.getBoundingClientRect()
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return el.dataset.handTab!
    }
    return null
  }
  const handCards = state && hand ? state.pieces.filter((p) => p.zone === hand.zone) : []
  /**
   * Una carta presa fuori dal tavolo (dalla mano o dal vassoio) e trascinata: segue il puntatore
   * finché si lascia sul tavolo
   */
  const [outDrag, setOutDrag] = useState<{
    card: TableCard
    faceUp: boolean
    id?: string
    /** Quante altre carte vanno con lei */
    more?: number
    x: number
    y: number
  } | null>(null)
  const dragOut = (
    e: React.PointerEvent,
    ghost: { card: TableCard; faceUp: boolean; id?: string; more?: number },
    drop: (at: { x: number; y: number }) => void,
    /** Lasciata sulla mano: il posto tra le carte */
    toHand?: (index: number) => void,
    /** Premuta e lasciata senza trascinare */
    click?: (ev: PointerEvent) => void
  ): void => {
    if (e.button !== 0) return
    e.preventDefault()
    const sx = e.clientX
    const sy = e.clientY
    let started = false
    const move = (ev: PointerEvent): void => {
      if (!started && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 4) return
      started = true
      setOutDrag({ ...ghost, x: ev.clientX, y: ev.clientY })
      const inHand = overHand(ev.clientX, ev.clientY)
      setHandHot(inHand)
      setHandDrop(inHand && toHand ? handIndex(ev.clientX, ev.clientY, ghost.id) : null)
      setGiveHot(ghost.id ? otherHandAt(toTable(ev.clientX, ev.clientY)) : null)
      setTabHot(ghost.id ? tabAt(ev.clientX, ev.clientY) : null)
    }
    const up = (ev: PointerEvent): void => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      setOutDrag(null)
      setHandHot(false)
      setHandDrop(null)
      setGiveHot(null)
      setTabHot(null)
      if (!started) {
        click?.(ev)
        return
      }
      const tab = ghost.id ? tabAt(ev.clientX, ev.clientY) : null
      if (tab) {
        act({ type: 'stow', id: ghost.id!, zone: tab })
        return
      }
      if (overHand(ev.clientX, ev.clientY)) {
        toHand?.(handIndex(ev.clientX, ev.clientY, ghost.id))
        return
      }
      const r = panesBox.current?.getBoundingClientRect()
      if (
        !r ||
        ev.clientX < r.left ||
        ev.clientX > r.right ||
        ev.clientY < r.top ||
        ev.clientY > r.bottom
      )
        return
      drop(toTable(ev.clientX, ev.clientY))
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  /** Da un sacchetto si pesca a caso, chi pesca sceglie (così il replay non tira a sorte) */
  const bagPick = (p: TablePiece): { pick?: number } =>
    p.kind === 'bag' && !p.ordered && p.cards.length ? { pick: randomIndex(p.cards.length) } : {}
  const bagPicks = (p: TablePiece, n: number): { picks?: number[] } => {
    if (p.kind !== 'bag' || p.ordered) return {}
    const picks: number[] = []
    for (let k = 0; k < Math.min(n, p.cards.length); k++)
      picks.push(randomIndex(p.cards.length - k))
    return { picks }
  }
  /**
   * La pila dove torna una carta lasciata in x, y: il mazzo, la riserva dello stesso pezzo o la
   * carta della stessa misura più in alto che contiene il punto. Lasciata sopra, una carta non si
   * impila da sola: solo con G (in cima) o B (in fondo) tenuti, o con `explicit`; nei sacchetti sì
   */
  const stackOnto = (
    id: string,
    x: number,
    y: number,
    skip: string[] = [],
    explicit = false
  ): TablePiece | null => {
    const p = state && pieceById(state, id)
    if (!state || !p || (p.kind !== 'card' && p.kind !== 'deck')) return null
    const c = topCard(p)
    const probe = { ...p, x, y }
    for (const q of [...state.pieces].reverse()) {
      if (q.id === id || q.zone || skip.includes(q.id)) continue
      // in un sacchetto entra qualunque pezzo, anche un mazzo intero: basta che lo copra in parte
      if (q.kind === 'bag') {
        if (Math.abs(x - q.x) < (q.w + p.w) / 2 - 2 && Math.abs(y - q.y) < (q.h + p.h) / 2 - 2)
          return q
        continue
      }
      if (!centerOn(probe, q)) continue
      // la pila prende ciò che ci si lascia sopra solo se lo vuole (stack), o con G / B tenuti
      if (p.kind === 'deck' || (!explicit && !stackKey && !q.stack)) return null
      if (q.kind === 'supply') {
        if (q.cards[0].set === c.set && q.cards[0].row === c.row) return q
        continue
      }
      // i pezzi generici tornano solo nella loro riserva, non fanno mazzi
      if (genericOf(c) || q.kind === 'die' || q.kind === 'counter') return null
      if (Math.abs(q.w - p.w) < 0.5 && Math.abs(q.h - p.h) < 0.5) return q
      // sopra un pezzo più grande (una plancia, una carta di un'altra misura) la carta si posa e basta
      return null
    }
    return null
  }
  /** Dove si posa una carta lasciata in un punto: al centro di una casella che la accetta */
  const landing = (
    card: TableCard,
    at: { x: number; y: number }
  ): { x: number; y: number; rotate?: number; faceUp?: boolean } => {
    const tg = targetAt(at.x, at.y, card)
    if (!tg?.ok || !tg.target.snap) return gridSpot(at)
    return {
      x: tg.target.cx,
      y: tg.target.cy,
      ...(tg.target.rule.locked ? { rotate: tg.target.rotate } : {}),
      // face=up|down: la carta si gira da sola come vuole la casella
      ...(tg.target.rule.face !== 'any' ? { faceUp: tg.target.rule.face === 'up' } : {})
    }
  }
  /**
   * Le carte della mano che si muovono insieme: quelle scelte, se la carta presa è tra loro,
   * nell'ordine della mano; altrimenti solo lei
   */
  const handGroup = (p: TablePiece): TablePiece[] => {
    const selectedSet = new Set(selected)
    const inHand = (state?.pieces ?? []).filter((c) => c.zone === p.zone && selectedSet.has(c.id))
    return inHand.length > 1 && inHand.some((c) => c.id === p.id) ? inHand : [p]
  }
  /** Una carta della mano (con le altre scelte insieme) posata sul tavolo in quel punto */
  const playFromHand = (p: TablePiece, at: { x: number; y: number }): void => {
    const group = handGroup(p)
    const other = otherHandAt(at)
    if (other) {
      for (const g of group) act({ type: 'stow', id: g.id, zone: other })
      setSelected([])
      return
    }
    if (group.length > 1) {
      // più carte: in fila verso destra dal punto dove si lasciano
      let x = at.x
      for (const g of group) {
        const { w } = pieceSize(topCard(g), sets, templates)
        const spot = landing(topCard(g), { x, y: at.y })
        act({ type: 'move', id: g.id, x: spot.x, y: spot.y, rotate: spot.rotate })
        if (spot.faceUp !== undefined && spot.faceUp !== g.faceUp) act({ type: 'flip', id: g.id })
        x += w + 3
      }
      setSelected(group.map((g) => g.id))
      return
    }
    const onto = stackOnto(p.id, at.x, at.y)
    const spot = landing(topCard(p), at)
    act({ type: 'move', id: p.id, x: spot.x, y: spot.y, rotate: spot.rotate })
    if (spot.faceUp !== undefined && spot.faceUp !== p.faceUp) act({ type: 'flip', id: p.id })
    if (onto) act({ type: 'stack', id: p.id, onto: onto.id, bottom: bHeld.current })
    setSelected([onto ? onto.id : p.id])
  }
  const startFromHand = (e: React.PointerEvent, p: TablePiece): void => {
    const group = handGroup(p)
    dragOut(
      e,
      { card: topCard(p), faceUp: p.faceUp, id: p.id, more: group.length - 1 },
      (at) => playFromHand(p, at),
      (index) => {
        if (!hand) return
        // il posto conta le carte che restano: si mettono tutte prima della carta che era lì
        const moving = group.map((g) => g.id)
        const before = handCards.filter((c) => !moving.includes(c.id))[index]?.id
        const order = handCards.map((c) => c.id)
        for (const g of group) {
          order.splice(order.indexOf(g.id), 1)
          const at = before ? order.indexOf(before) : order.length
          order.splice(at, 0, g.id)
          act({ type: 'stow', id: g.id, zone: hand.zone, index: before ? at : undefined })
        }
      },
      (ev) => {
        // clic: sceglie la carta; con ⌘/Ctrl la aggiunge o la toglie dalla scelta; con ⌥/Alt
        // sceglie tutte quelle tra l'ultima cliccata e questa (⇧ serve a sbirciare)
        const anchor = handAnchor.current
        handAnchor.current = p.id
        if (ev.altKey && anchor) {
          const ids = handCards.map((c) => c.id)
          const a = ids.indexOf(anchor)
          const b = ids.indexOf(p.id)
          if (a >= 0 && b >= 0) {
            const range = ids.slice(Math.min(a, b), Math.max(a, b) + 1)
            setSelected((s) => (ev.metaKey || ev.ctrlKey ? [...new Set([...s, ...range])] : range))
            handAnchor.current = anchor
            return
          }
        }
        if (ev.metaKey || ev.ctrlKey || handMulti)
          setSelected((s) => {
            // con la scelta multipla a un clic, le carte del tavolo scelte prima escono dalla scelta
            const base = handMulti ? s.filter((x) => handCards.some((c) => c.id === x)) : s
            return base.includes(p.id) ? base.filter((x) => x !== p.id) : [...base, p.id]
          })
        else setSelected((s) => (s.length === 1 && s[0] === p.id ? [] : [p.id]))
      }
    )
  }
  /** Dal vassoio: il mazzo intero del set (mescolato, coperto) o una carta sola, scoperta */
  const trayAlt = useRef(false)
  const pickFromTray = (e: React.PointerEvent, pick: TrayPick): void => {
    // in Prepara il tavolo il componente diventa una riga dell'area dove lo si lascia
    trayAlt.current = e.altKey
    if (editing) {
      dragOut(e, { card: pick.card, faceUp: pick.kind !== 'deck' }, (at) => trayToSchema(pick, at))
      return
    }
    dragOut(e, { card: pick.card, faceUp: pick.kind === 'card' }, (at) => {
      if (!state) return
      const id = takenId(state)
      const size = pieceSize(pick.card, sets, templates)
      if (pick.kind === 'bag') {
        // un sacchetto vuoto: ci si lasciano sopra i pezzi
        act({
          type: 'spawn',
          id,
          piece: {
            kind: 'bag',
            cards: [],
            sizes: [],
            w: BAG_SIZE,
            h: BAG_SIZE,
            x: at.x,
            y: at.y,
            rotate: 0,
            faceUp: true,
            color: genericOf(pick.card)?.color ?? ''
          }
        })
      } else if (pick.kind === 'note') {
        act({
          type: 'spawn',
          id,
          piece: {
            kind: 'note',
            cards: [pick.card],
            ...size,
            x: at.x,
            y: at.y,
            rotate: 0,
            faceUp: true,
            text: ''
          }
        })
      } else if (pick.kind === 'die' || pick.kind === 'counter') {
        act({
          type: 'spawn',
          id,
          piece: {
            kind: pick.kind,
            cards: pick.faces ?? [pick.card],
            ...size,
            x: at.x,
            y: at.y,
            rotate: 0,
            faceUp: true,
            value: 0
          }
        })
      } else if (pick.kind === 'card' && genericOf(pick.card) && trayAlt.current) {
        // Alt: una riserva senza fine di quel pezzo
        act({
          type: 'spawn',
          id,
          piece: {
            kind: 'supply',
            cards: [pick.card],
            count: null,
            ...size,
            x: at.x,
            y: at.y,
            rotate: 0,
            faceUp: true
          }
        })
      } else if (pick.kind === 'card') {
        const spot = landing(pick.card, at)
        act({
          type: 'spawn',
          id,
          piece: {
            kind: 'card',
            cards: [pick.card],
            ...size,
            x: spot.x,
            y: spot.y,
            rotate: spot.rotate ?? 0,
            faceUp: spot.faceUp ?? true
          }
        })
      } else {
        const all = setCopies(sets)(pick.card.set)
        const order = shuffledOrder(all.length, seededRandom(randomSeed()))
        const cards = order.map((k) => all[k])
        if (!cards.length) return
        act({
          type: 'spawn',
          id,
          piece: {
            kind: cards.length > 1 ? 'deck' : 'card',
            cards,
            ...size,
            x: at.x,
            y: at.y,
            rotate: 0,
            faceUp: false
          }
        })
      }
      setSelected([id])
    })
  }
  /**
   * Le mani degli altri posti, piccole sotto le loro aree: l'amministratore le vede come chi le
   * tiene, un giocatore secondo la regola della mano (niente, retri, fronti o faccia opposta)
   */
  /** La mano di un altro posto sotto un punto del tavolo, se c'è */
  const otherHandAt = (at: { x: number; y: number }): string | null =>
    otherHandBoxes.find((b) => at.x >= b.x && at.x <= b.x + b.w && at.y >= b.y && at.y <= b.y + b.h)
      ?.hand.zone ?? null
  const [giveHot, setGiveHot] = useState<string | null>(null)
  const otherHands = (): React.ReactNode => {
    if (!layout || !state) return null
    return otherHandBoxes.map((box) => {
      const h = box.hand
      const f = { x: box.x }
      const cards = state.pieces.filter((p) => p.zone === h.zone)
      const y = box.y
      // una mano mostrata agli altri si vede come la vede chi la tiene
      const show = role === 'admin' || state.revealed?.includes(h.zone) ? 'owner' : h.others
      let x = f.x
      return (
        <g key={h.zone} className="table-other-hand">
          {giveHot === h.zone && (
            <rect
              x={box.x - 1}
              y={box.y - 1}
              width={box.w + 2}
              height={box.h + 2}
              rx={1.5}
              className="table-give-hot"
            />
          )}
          <text
            x={f.x}
            y={y + 3}
            fontSize={4}
            className="table-piece-name"
            style={{ pointerEvents: 'none', fontSize: labelFont(4) }}
          >
            {box.alone ? `${seatName(h.seat)} · ` : ''}
            {h.name} · {cards.length}
          </text>
          {show !== 'none' &&
            cards.map((p) => {
              const c = topCard(p)
              const { w, h: ch } = pieceSize(c, sets, templates)
              const faceUp =
                show === 'owner'
                  ? p.faceUp
                  : show === 'front'
                    ? true
                    : show === 'back'
                      ? false
                      : !p.faceUp
              const at = x
              x += w * OTHER_HAND_SCALE + 1.5
              return (
                <g
                  key={p.id}
                  transform={`translate(${at} ${y + 5}) scale(${OTHER_HAND_SCALE})`}
                  data-other={p.id}
                  data-face={faceUp ? 'up' : 'down'}
                >
                  <TableFace
                    card={c}
                    faceUp={faceUp}
                    w={w}
                    h={ch}
                    sets={sets}
                    templates={templates}
                    project={meta}
                  />
                  {eyes.has(p.id) && (
                    <EyeMark x={w / 2} y={ch / 2} w={w} h={ch} who={eyes.get(p.id)!} />
                  )}
                </g>
              )
            })}
        </g>
      )
    })
  }
  /** Quante carte ha in mano ogni posto, per le etichette delle aree */
  const handCount = (s: number): number =>
    state ? state.pieces.filter((p) => p.zone?.startsWith(`hand:${s}:`)).length : 0
  // ——— vassoio dei componenti e salvataggio dello schema ———
  // sul telefono i componenti coprirebbero il tavolo: si aprono dalla scheda in fondo
  // solo in Prepara il tavolo: lì ogni componente finisce in un'area dello schema
  const [tray, setTray] = useState(false)
  const [saved, setSaved] = useState<string | null>(null)
  const saveSchema = async (): Promise<void> => {
    if (!state) return
    const pieces = state.pieces
      .filter((p) => !p.zone)
      .map((p) => ({
        kind: p.kind,
        set: topCard(p).set,
        row: topCard(p).row,
        x: p.x,
        y: p.y,
        w: p.w,
        h: p.h,
        rotate: p.rotate,
        faceUp: p.faceUp,
        ...(p.scale !== undefined ? { scale: p.scale } : {}),
        ...(p.kind === 'supply' ? { count: p.count ?? null } : {}),
        ...(p.kind === 'deck' ? { cards: p.cards.length } : {}),
        ...(p.kind === 'die' ? { die: Math.floor((p.cards[0].row - 1) / p.cards.length) + 1 } : {}),
        ...(p.kind === 'counter' ? { value: p.value ?? 0 } : {}),
        ...(p.kind === 'note' ? { text: p.text ?? '' } : {}),
        ...(p.label &&
        (p.kind === 'counter' || p.kind === 'die' || p.kind === 'bag' || p.kind === 'note')
          ? { label: p.label }
          : {}),
        ...(p.kind === 'bag'
          ? {
              contents: bagContents(p),
              ...(p.color ? { color: p.color } : {}),
              ...(p.ordered ? { ordered: true } : {})
            }
          : {})
      }))
    const body = writeTableSchema(pieces, players, t('table.title'), tableColor ?? undefined)
    const name = await onCreateTable(body + '\n')
    if (name) setSaved(name)
  }
  useEffect(() => {
    if (!saved) return undefined
    const id = setTimeout(() => setSaved(null), 5000)
    return () => clearTimeout(id)
  }, [saved])
  // ——— gesti ———
  const [selected, setSelected] = useState<string[]>([])
  const [hovered, setHovered] = useState<string | null>(null)
  const [gesture, setGesture] = useState<Gesture>(null)
  /** Si gioca col dito: la carta della mano scelta si posa toccando il tavolo */
  const [touching, setTouching] = useState(false)
  useEffect(() => {
    const on = (e: PointerEvent): void => setTouching(e.pointerType === 'touch')
    window.addEventListener('pointerdown', on, true)
    return () => window.removeEventListener('pointerdown', on, true)
  }, [])
  /** Mano, opzioni: un clic aggiunge o toglie una carta dalla scelta (senza ⌘/Ctrl) */
  const [handMulti, setHandMulti] = useState(() => localStorage.getItem('stella.handMulti') === '1')
  useEffect(() => localStorage.setItem('stella.handMulti', handMulti ? '1' : '0'), [handMulti])
  /** La carta della mano scelta: un doppio clic (o doppio tocco) sul tavolo la posa lì */
  const armedCard = observer ? undefined : handCards.find((c) => selected.includes(c.id))
  /** L'ultimo clic sul tavolo vuoto, per riconoscere il doppio clic (o doppio tocco) che sposta */
  const lastEmpty = useRef<{ x: number; y: number; t: number } | null>(null)
  const deselectLater = useRef<number | undefined>(undefined)
  /** Doppio clic sul vuoto? Altrimenti lo ricorda come primo */
  const doubleEmpty = (x: number, y: number): boolean => {
    const l = lastEmpty.current
    const now = Date.now()
    if (l && now - l.t < DOUBLE_MS && Math.hypot(x - l.x, y - l.y) < 24) {
      lastEmpty.current = null
      return true
    }
    lastEmpty.current = { x, y, t: now }
    return false
  }
  /** Doppio clic sul vuoto: le carte scelte della mano o i pezzi scelti del tavolo vanno lì */
  const moveChosenHere = (at: { x: number; y: number }): boolean => {
    if (observer || !state) return false
    const fromHand = handCards.find((c) => selected.includes(c.id))
    if (fromHand) {
      playFromHand(fromHand, at)
      return true
    }
    const ps = state.pieces.filter((p) => selected.includes(p.id) && !p.zone && !p.locked)
    if (!ps.length) return false
    moveChosenTo(ps, at)
    return true
  }
  const tapStart = useRef<{ x: number; y: number } | null>(null)
  /** I pezzi scelti sul tavolo che si possono spostare (doppio clic sul vuoto o sulla mano) */
  const tapMovable = (): TablePiece[] =>
    state && !observer
      ? state.pieces.filter((p) => selected.includes(p.id) && !p.zone && !p.locked)
      : []
  /** Sposta i pezzi scelti in quel punto: l'ultimo scelto ci va, gli altri lo seguono */
  const moveChosenTo = (ps: TablePiece[], at: { x: number; y: number }): void => {
    const anchor = ps.find((p) => p.id === selected[selected.length - 1]) ?? ps[0]
    // da un mazzo, una riserva o un sacchetto si prende solo il pezzo in cima; la pila resta scelta
    const pile =
      ps.length === 1 &&
      (anchor.kind === 'deck' ||
        anchor.kind === 'supply' ||
        (anchor.kind === 'bag' && anchor.cards.length > 0))
    if (pile && state) {
      const nid = takenId(state)
      const spot = landing(topCard(anchor), at)
      act({ type: 'take', id: anchor.id, x: spot.x, y: spot.y, ...bagPick(anchor) })
      if (spot.rotate !== undefined)
        act({ type: 'move', id: nid, x: spot.x, y: spot.y, rotate: spot.rotate })
      if (spot.faceUp !== undefined && anchor.kind === 'deck' && spot.faceUp !== anchor.faceUp)
        act({ type: 'flip', id: nid })
      return
    }
    if (ps.length === 1) {
      const spot = landing(topCard(anchor), at)
      act({ type: 'move', id: anchor.id, x: spot.x, y: spot.y, rotate: spot.rotate })
      if (spot.faceUp !== undefined && spot.faceUp !== anchor.faceUp)
        act({ type: 'flip', id: anchor.id })
      return
    }
    const dx = at.x - anchor.x
    const dy = at.y - anchor.y
    for (const p of ps) act({ type: 'move', id: p.id, x: p.x + dx, y: p.y + dy })
  }
  const holdTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(holdTimer.current), [])
  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>): void => {
    if (!state || e.button > 2) return
    if (editing) {
      editPointerDown(e)
      return
    }
    // il secondo dito (pizzico) non comincia un altro gesto
    if (e.pointerType === 'touch' && !e.isPrimary) return
    const el = (e.target as Element).closest('[data-piece]')
    // la scelta di un pezzo per un'automazione (pick): un clic su uno di quelli evidenziati; sul
    // vuoto il tavolo si sposta ancora, gli altri pezzi non si muovono
    if (picking) {
      const id = el?.getAttribute('data-piece')
      if (id && picking.ids.includes(id)) {
        e.preventDefault()
        picking.resolve(id)
        return
      }
      if (el || (!spaceHeld && e.button === 0 && e.pointerType !== 'touch')) return
    }
    // i tasti − e + di un contatore: cambiano il valore senza prendere il pezzo
    const step = e.button === 0 && (e.target as Element).closest('[data-step]')
    if (step && !observer && !spaceHeld) {
      const [by, id] = step.getAttribute('data-step')!.split(/:(.*)/s)
      const p = pieceById(state, id)
      if (p) {
        e.preventDefault()
        e.stopPropagation()
        tally([p], Number(by))
        return
      }
    }
    const at = toTable(e.clientX, e.clientY)
    e.currentTarget.setPointerCapture(e.pointerId)
    const add = e.metaKey || e.ctrlKey
    // Spazio tenuto, o il tasto centrale o destro: si sposta il tavolo (Maiusc no: fa sbirciare il
    // retro); l'osservatore lo sposta e basta; col dito sul vuoto si sposta il tavolo
    if (
      spaceHeld ||
      e.button !== 0 ||
      observer ||
      (e.pointerType === 'touch' && !el && !(e.target as Element).closest('[data-resize]'))
    ) {
      setGesture({ kind: 'pan', sx: e.clientX, sy: e.clientY, cx: view.cx, cy: view.cy, k: view.k })
      return
    }
    const rz = (e.target as Element).closest('[data-resize]')
    const rp = rz && pieceById(state, rz.getAttribute('data-resize')!)
    if (rp) {
      setGesture({
        kind: 'resize',
        id: rp.id,
        x: rp.x - rp.w / 2,
        y: rp.y - rp.h / 2,
        w: rp.w,
        h: rp.h,
        ...(rp.kind !== 'note' ? { ratio: rp.w / rp.h } : {})
      })
      return
    }
    if (!el) {
      // tocca e posa: la scelta resta finché non si vede se è un clic (sposta) o un riquadro
      // la scelta resta finché non si vede se è un clic, un doppio clic (sposta) o un riquadro
      window.clearTimeout(deselectLater.current)
      const keep = !add && selected.length > 0 && !observer
      tapStart.current = keep ? { x: e.clientX, y: e.clientY } : null
      if (!add && !keep) setSelected([])
      setGesture({
        kind: 'box',
        sx: at.x,
        sy: at.y,
        x: at.x,
        y: at.y,
        base: add ? selected : []
      })
      return
    }
    const id = el.getAttribute('data-piece')!
    const p = pieceById(state, id)
    if (!p) return
    if (add) {
      setSelected((sel) => (sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]))
      return
    }
    // un oggetto bloccato non si sposta: si sceglie, e trascinando si disegna il riquadro
    if (p.locked) {
      setSelected([id])
      setGesture({ kind: 'box', sx: at.x, sy: at.y, x: at.x, y: at.y, base: [id] })
      return
    }
    // si trascina tutta la selezione se l'oggetto ne fa parte, altrimenti lui solo
    const ids = (selected.includes(id) ? selected : [id]).filter(
      (x) => x === id || !pieceById(state, x)?.locked
    )
    // un mazzo o una riserva: si prende il pezzo in cima e si trascina quello (Alt sposta tutta la pila)
    const inGroup = selected.length > 1 && selected.includes(id)
    const fromBag = p.kind === 'bag' && p.cards.length > 0
    if (!e.altKey && !inGroup && (p.kind === 'deck' || p.kind === 'supply' || fromBag)) {
      // si decide dopo: trascinando subito si prende il pezzo in cima, tenendo premuto si sceglie
      // tutta la pila (come con Alt)
      window.clearTimeout(holdTimer.current)
      holdTimer.current = window.setTimeout(() => {
        setGesture((g) => (g?.kind === 'drag' && g.pending ? { ...g, pending: undefined } : g))
        setSelected([id])
      }, HOLD_MS)
      setGesture({
        kind: 'drag',
        id,
        ids: [id],
        moving: [id, ...riders(state, p).map((r) => r.id)],
        dx: at.x - p.x,
        dy: at.y - p.y,
        x: p.x,
        y: p.y,
        moved: false,
        pending: { sx: e.clientX, sy: e.clientY }
      })
      return
    }
    setSelected(ids)
    const moving = new Set(ids)
    for (const q of state.pieces)
      if (ids.includes(q.id)) for (const r of riders(state, q)) moving.add(r.id)
    setGesture({
      kind: 'drag',
      id,
      ids,
      moving: [...moving],
      dx: at.x - p.x,
      dy: at.y - p.y,
      x: p.x,
      y: p.y,
      moved: false
    })
  }
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>): void => {
    if (pinching.current) return
    if (!gesture) return
    if (gesture.kind === 'pan') {
      setVb({
        k: gesture.k,
        cx: gesture.cx - (e.clientX - gesture.sx) / gesture.k,
        cy: gesture.cy - (e.clientY - gesture.sy) / gesture.k
      })
      return
    }
    const at = toTable(e.clientX, e.clientY)
    if (gesture.kind === 'resize') {
      if (gesture.ratio) {
        const r = gesture.ratio
        const w = Math.max(PIECE_MIN, at.x - gesture.x, (at.y - gesture.y) * r)
        setGesture({ ...gesture, w, h: w / r })
      } else
        setGesture({
          ...gesture,
          w: Math.max(NOTE_MIN, at.x - gesture.x),
          h: Math.max(NOTE_MIN, at.y - gesture.y)
        })
      return
    }
    if (gesture.kind === 'edit') {
      setGesture({ ...gesture, x: at.x, y: at.y })
      return
    }
    if (gesture.kind === 'box') {
      setGesture({ ...gesture, x: at.x, y: at.y })
      return
    }
    if (gesture.pending) {
      // trascinamento rapido: si prende il pezzo in cima e si trascina quello
      if (!state) return
      const pd = gesture.pending
      if (Math.hypot(e.clientX - pd.sx, e.clientY - pd.sy) <= HOLD_SLOP) return
      window.clearTimeout(holdTimer.current)
      const p = pieceById(state, gesture.id)
      if (!p) return
      const nid = takenId(state)
      act({ type: 'take', id: p.id, x: p.x, y: p.y, ...bagPick(p) })
      setSelected([nid])
      setGesture({
        ...gesture,
        pending: undefined,
        id: nid,
        ids: [nid],
        moving: [nid],
        x: at.x - gesture.dx,
        y: at.y - gesture.dy,
        moved: true
      })
      return
    }
    setHandHot(gesture.moved && overHand(e.clientX, e.clientY))
    setGiveHot(gesture.moved ? otherHandAt(at) : null)
    setTabHot(gesture.moved ? tabAt(e.clientX, e.clientY) : null)
    const p = state && pieceById(state, gesture.id)
    const x = at.x - gesture.dx
    const y = at.y - gesture.dy
    const moved =
      gesture.moved || (!!p && Math.hypot(x - p.x, y - p.y) > DRAG_SLOP / Math.min(1, view.k))
    setGesture({ ...gesture, x, y, moved })
  }
  /** Il puntatore sta sopra la mano in basso? */
  const overHand = (x: number, y: number): boolean => {
    const r = rectOf(handRef.current)
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
  }
  /** Il posto nella mano dove cade una carta lasciata in x: prima della prima carta più a destra */
  /**
   * Il posto nella mano sotto il puntatore: le carte prima di lui sono quelle delle file sopra e,
   * nella sua fila, quelle a sinistra (della parte che si vede, se le carte si coprono)
   */
  const handIndex = (x: number, y: number, skip?: string): number => {
    const cards = [...(handRef.current?.querySelectorAll<SVGElement>('[data-hand-piece]') ?? [])]
    // le carte che si spostano insieme a quella presa non contano
    const moving = skip && selected.includes(skip) ? [...selected] : skip ? [skip] : []
    const seen = 1 - handView.overlap / 100
    return cards
      .filter((el) => !moving.includes(el.dataset.handPiece ?? ''))
      .filter((el) => {
        const r = el.getBoundingClientRect()
        if (r.bottom < y) return true
        if (r.top > y) return false
        return r.left + (r.width * seen) / 2 < x
      }).length
  }
  const onPointerUp = (e: React.PointerEvent): void => {
    window.clearTimeout(holdTimer.current)
    if (gesture?.kind === 'drag' && gesture.pending) {
      // clic veloce senza trascinare: si sceglie la pila, senza prendere niente
      setSelected([gesture.id])
      setGesture(null)
      return
    }
    setHandHot(false)
    setGiveHot(null)
    setTabHot(null)
    if (editing) {
      editPointerUp()
      return
    }
    const give =
      gesture?.kind === 'drag' && gesture.moved && state
        ? tabAt(e.clientX, e.clientY) || otherHandAt(toTable(e.clientX, e.clientY))
        : null
    if (give && gesture?.kind === 'drag' && state) {
      // lasciate sulla linguetta di un'altra mano o sulla mano di un altro giocatore (solo le carte sole)
      for (const id of gesture.ids)
        if (pieceById(state, id)?.kind === 'card') act({ type: 'stow', id, zone: give })
      setSelected([])
    } else if (
      gesture?.kind === 'drag' &&
      gesture.moved &&
      state &&
      hand &&
      overHand(e.clientX, e.clientY)
    ) {
      // nella mano vanno le carte sole; mazzi e riserve restano dove sono
      let index = handIndex(e.clientX, e.clientY)
      for (const id of gesture.ids)
        if (pieceById(state, id)?.kind === 'card')
          act({ type: 'stow', id, zone: hand.zone, index: index++ })
      setSelected([])
    } else if (gesture?.kind === 'drag' && gesture.moved && state) {
      const p = pieceById(state, gesture.id)
      if (gesture.ids.length === 1 || !p) {
        const h = hot
        const tg = h && allTargets[h.index]
        const onto = stackOnto(gesture.id, gesture.x, gesture.y, gesture.moving)
        // un pezzo molto più piccolo della casella (una star) resta dove lo si lascia
        const small = !!p && !!tg && p.w * p.h < 0.5 * tg.w * tg.h
        if (onto) act({ type: 'stack', id: gesture.id, onto: onto.id, bottom: bHeld.current })
        else if (tg && h.ok && tg.snap && !small) {
          act({
            type: 'move',
            id: gesture.id,
            x: tg.cx,
            y: tg.cy,
            ...(tg.rule.locked ? { rotate: tg.rotate } : {})
          })
          // face=up|down: una carta si gira da sola come vuole la casella
          if (p?.kind === 'card' && tg.rule.face !== 'any' && p.faceUp !== (tg.rule.face === 'up'))
            act({ type: 'flip', id: gesture.id })
        } else act({ type: 'move', id: gesture.id, ...gridSpot(gesture) })
      } else
        act({
          type: 'moveGroup',
          id: gesture.id,
          ids: gesture.ids,
          dx: gesture.x - p.x,
          dy: gesture.y - p.y
        })
    } else if (gesture?.kind === 'drag' && gesture.ids.length > 1) {
      // un clic senza trascinare su un oggetto della selezione sceglie lui solo
      setSelected([gesture.id])
    } else if (gesture?.kind === 'resize') {
      act({
        type: 'resize',
        id: gesture.id,
        w: gesture.w,
        h: gesture.h,
        x: gesture.x + gesture.w / 2,
        y: gesture.y + gesture.h / 2
      })
    } else if (
      gesture?.kind === 'pan' &&
      e.pointerType === 'touch' &&
      Math.hypot(e.clientX - gesture.sx, e.clientY - gesture.sy) < 10 &&
      doubleEmpty(e.clientX, e.clientY)
    ) {
      // col dito: doppio tocco sul vuoto sposta lì i pezzi scelti
      moveChosenHere(toTable(e.clientX, e.clientY))
    } else if (
      gesture?.kind === 'box' &&
      tapStart.current &&
      Math.hypot(e.clientX - tapStart.current.x, e.clientY - tapStart.current.y) < 6
    ) {
      tapStart.current = null
      const at = toTable(e.clientX, e.clientY)
      if (doubleEmpty(e.clientX, e.clientY)) moveChosenHere(at)
      // un clic solo sul vuoto toglie la scelta, ma dopo: potrebbe arrivare il secondo clic
      else deselectLater.current = window.setTimeout(() => setSelected([]), DOUBLE_MS)
    } else if (gesture?.kind === 'box' && state) {
      const x0 = Math.min(gesture.sx, gesture.x)
      const x1 = Math.max(gesture.sx, gesture.x)
      const y0 = Math.min(gesture.sy, gesture.y)
      const y1 = Math.max(gesture.sy, gesture.y)
      const inside = state.pieces
        .filter(
          (p) =>
            !p.zone &&
            !inCovered(p) &&
            !inHiddenZone(p) &&
            (!p.hidden || !!editing) &&
            p.x >= x0 &&
            p.x <= x1 &&
            p.y >= y0 &&
            p.y <= y1
        )
        .map((p) => p.id)
      setSelected([...new Set([...gesture.base, ...inside])])
    }
    setGesture(null)
  }

  // ——— editor dello schema ———
  /** Gli elementi che si spostano: della prima copia di ogni area, in mm del tavolo */
  const handles = useMemo(() => {
    if (!editing || !layout?.placed) return []
    const out: { ref: ElementRef; box: { x: number; y: number; w: number; h: number } }[] = []
    const seen = new Set<number>()
    for (const pl of layout.placed) {
      if (seen.has(pl.area) || !editing.areas[pl.area]) continue
      seen.add(pl.area)
      // con {seat} i riquadri si misurano sul primo posto
      const a = editing.areas[pl.area]
      const shown = a.kind === 'common' ? a : seatArea(a, 0, '')
      for (const e of areaElements(shown, pl.area, sets, templates))
        out.push({ ref: e.ref, box: { ...e.box, x: e.box.x + pl.dx, y: e.box.y + pl.dy } })
    }
    return out
  }, [editing, layout, sets, templates])
  // l'area che si modifica resta ferma sullo schermo anche se il tavolo si ricentra
  const anchorPlace = useRef<{ area: number; dx: number; dy: number } | null>(null)
  useEffect(() => {
    if (!editing || !layout?.placed) {
      anchorPlace.current = null
      return
    }
    const area = Math.min(editArea, editing.areas.length - 1)
    const pl = layout.placed.find((p) => p.area === area)
    const prev = anchorPlace.current
    anchorPlace.current = pl ? { area, dx: pl.dx, dy: pl.dy } : null
    if (!pl || !prev || prev.area !== area) return
    const ddx = pl.dx - prev.dx
    const ddy = pl.dy - prev.dy
    if (!ddx && !ddy) return
    setVbs((vs) => vs.map((v) => (v ? { ...v, cx: v.cx + ddx, cy: v.cy + ddy } : v)))
  }, [layout, editing, editArea])
  const placedOf = (area: number): { dx: number; dy: number } | undefined =>
    layout?.placed?.find((p) => p.area === area)
  /** Le caselle della griglia scelta, in mm del tavolo */
  const editGridCells = useMemo(() => {
    if (!editing || editSel?.kind !== 'grid') return []
    const g = editing.areas[editSel.area]?.grids[editSel.index]
    const pl = layout?.placed?.find((p) => p.area === editSel.area)
    if (!g || !pl) return []
    return gridCells(g, sets, templates, editing.areas[editSel.area]).map((c) => ({
      row: c.row,
      col: c.col,
      x: c.box.x + pl.dx,
      y: c.box.y + pl.dy,
      w: c.box.w,
      h: c.box.h
    }))
  }, [editing, editSel, layout, sets, templates])
  const openEditor = (): void => {
    if (guest) return
    // sul telefono Prepara il tavolo non c'è: si prepara su tablet o computer
    if (window.innerWidth < MEDIUM_FROM) return
    if (!source) return
    const schema: TableSchema =
      source.kind === 'table'
        ? structuredClone(tableSchema ?? source.schema)
        : source.kind === 'setup'
          ? {
              ...emptySchema(''),
              areas: [{ ...emptySchema('').areas[0], setup: structuredClone(source.setup) }]
            }
          : emptySchema('')
    // un tavolo appena creato non ha ancora aree: se ne parte con una comune
    if (!schema.areas.length) schema.areas.push(emptySchema('').areas[0])
    // con le varianti ogni elemento sa in che caso vale («Solo se…»)
    if (source.kind === 'table' && hasVariants(source.text)) {
      const conds = conditionsOf(source.text, choice)
      for (const a of schema.areas)
        for (const e of areaElementLines(a)) {
          const obj = elementObject(a, e.kind, e.index)
          if (obj) obj.onlyIf = conditionOf(e.line, conds)
        }
    }
    markElements(schema)
    editOrig.current = structuredClone(schema)
    setEditTarget(source.kind === 'table' ? { doc: source.doc, index: source.index } : null)
    setEditing(schema)
    setEditHistory([])
    setEditFuture([])
    setEditSaved(true)
    setEditArea(0)
    setEditSel(null)
    setEditCells([])
    setSelected([])
    // su un tavolo ancora vuoto i componenti del progetto sono la prima cosa che serve
    if (!schema.areas.some((a) => areaElementLines(a).length > 0)) setTray(true)
  }
  // aperto da Gestisci il progetto › Bot: si entra subito in Prepara il tavolo, scheda Bot
  const botOpened = useRef(false)
  useEffect(() => {
    if (botOpened.current || !initialBot || source?.kind !== 'table') return
    botOpened.current = true
    openEditor()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialBot, source])
  /**
   * «Vedi come» in Prepara il tavolo: un altro numero di giocatori o altre varianti. Le modifiche si
   * salvano prima (o si lasciano), poi l'editor si riapre sul caso scelto.
   */
  const reopenAs = useRef<string | null>(null)
  const viewAs = async (n: number, p: Record<string, string | boolean>): Promise<void> => {
    const { ok } = await leaveEditor()
    if (!ok) return
    reopenAs.current = JSON.stringify({ n, p: cleanPicks(variants, p) })
    setEditCtx(null)
    newGame(game.source, n, p)
  }
  useEffect(() => {
    if (!reopenAs.current || !editing) return
    if (reopenAs.current !== JSON.stringify({ n: players, p: picks })) return
    reopenAs.current = null
    openEditor()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableSchema, players, picks])
  /** Cambia dove vanno le modifiche: quelle non salvate si salvano prima, nel caso di prima */
  const changeCtx = async (next: string | null): Promise<void> => {
    if (!editSaved) {
      const { ok } = await leaveEditor()
      if (!ok) return
      reopenAs.current = JSON.stringify({ n: players, p: picks })
    } else if (editing) editOrig.current = structuredClone(editing)
    setEditCtx(next)
  }
  /**
   * Lo schema si salva da solo: uscendo, le modifiche non ancora scritte si scrivono subito.
   * false = non si è potuto salvare e si resta nell'editor
   */
  const leaveEditor = async (): Promise<{ ok: boolean; target: typeof editTarget }> => {
    if (!editing || editSaved) return { ok: true, target: editTarget }
    const target = await saveEditor()
    return { ok: !!target, target }
  }
  /** La scheda del pannello di destra sotto l'anteprima: mosse, note, tasti */
  // la barra in alto: se il turno non ci sta fra i pulsanti, va su una seconda riga tutta sua
  const barRef = useRef<HTMLElement>(null)
  const [barStacked, setBarStacked] = useState(false)
  useLayoutEffect(() => {
    const bar = barRef.current
    if (!bar) return
    const measure = (): void => {
      const turn = bar.querySelector<HTMLElement>('.table-bar-turn > *')
      if (!turn) {
        setBarStacked(false)
        return
      }
      const style = getComputedStyle(bar)
      const gap = parseFloat(style.columnGap) || 0
      const room = bar.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      let used = 0
      let n = 0
      for (const el of Array.from(bar.children) as HTMLElement[]) {
        if (el.classList.contains('spacer') || el.classList.contains('table-bar-turn')) continue
        if (!el.offsetParent && getComputedStyle(el).display === 'none') continue
        used += el.offsetWidth
        n++
      }
      // il turno, gli altri e lo spazio fra tutti, con un po' di margine
      // sul telefono il turno ha sempre la sua riga
      // (in orizzontale, col poco spazio in altezza, si prova a stare su una riga)
      const short = window.innerHeight < 500 && window.innerWidth > window.innerHeight
      const phone = window.innerWidth < 760 && !short
      // il turno e quello che gli sta accanto (Fine partita), con i loro margini
      let turnW = 0
      for (const el of Array.from(turn.parentElement!.children) as HTMLElement[]) {
        const cs = getComputedStyle(el)
        turnW += el.offsetWidth + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight)
      }
      setBarStacked(phone || used + turnW + gap * n + 24 > room)
    }
    // si misura quando la barra o un suo pulsante cambiano misura, o cambia quello che contiene;
    // non a ogni disegno del tavolo: leggere le misure costringe il browser a ricalcolare tutta
    // la pagina, e durante un trascinamento succederebbe a ogni movimento del puntatore
    let frame = 0
    const later = (): void => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    const ro = new ResizeObserver(later)
    const watch = (): void => {
      ro.disconnect()
      ro.observe(bar)
      for (const el of Array.from(bar.children)) ro.observe(el)
      for (const el of Array.from(bar.querySelectorAll('.table-bar-turn > *'))) ro.observe(el)
    }
    const mo = new MutationObserver(() => {
      watch()
      later()
    })
    mo.observe(bar, { childList: true, subtree: true, characterData: true })
    watch()
    measure()
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      mo.disconnect()
    }
  }, [])
  /** L'elenco delle aree da inquadrare: si apre con la telecamera, chiuso di base */
  const [framing, setFraming] = useState(false)
  useEffect(() => {
    if (!framing) return
    const close = (e: PointerEvent): void => {
      if (!(e.target as Element).closest?.('.table-view-frames, .table-view-camera'))
        setFraming(false)
    }
    window.addEventListener('pointerdown', close, true)
    return () => window.removeEventListener('pointerdown', close, true)
  }, [framing])
  const [sideTab, setSideTab] = useState<'moves' | 'notes' | 'people' | 'keys'>(() => {
    const v = localStorage.getItem('stella.tableSideTab')
    return v === 'notes' || v === 'keys' || v === 'people' ? v : 'moves'
  })
  useEffect(() => localStorage.setItem('stella.tableSideTab', sideTab), [sideTab])
  /** Il menu Partita: si chiude dopo aver scelto un comando */
  const gameMenu = useRef<HTMLDetailsElement>(null)
  const closeGameMenu = (e: React.MouseEvent): void => {
    // Nomi e colori resta aperto mentre si sceglie (anche quando il pulsante premuto sparisce,
    // come un colore tolto dalla tavolozza)
    const el = e.target as HTMLElement
    if (!el.isConnected || el.closest('.table-seats')) return
    if (el.closest('button')) gameMenu.current?.removeAttribute('open')
  }
  // un clic fuori dal menu Partita lo chiude (non dentro le finestre che apre, come i colori)
  useEffect(() => {
    const down = (e: PointerEvent): void => {
      const menu = gameMenu.current
      if (!menu?.open) return
      const el = e.target as HTMLElement | null
      if (!el || menu.contains(el) || el.closest('.color-popover, .dialog-backdrop')) return
      menu.removeAttribute('open')
    }
    window.addEventListener('pointerdown', down, true)
    return () => window.removeEventListener('pointerdown', down, true)
  }, [])
  const closeEditor = async (): Promise<boolean> => {
    const { ok, target } = await leaveEditor()
    if (!ok) return false
    // si torna a giocare con lo schema salvato
    if (target) {
      const i = sources.findIndex(
        (x) => x.kind === 'table' && x.doc === target.doc && x.index === target.index
      )
      if (i >= 0) newGame(i)
    }
    setEditing(null)
    setEditSel(null)
    setEditCells([])
    setEditCtx(null)
    return true
  }
  /** Salva lo schema; dà dove l'ha scritto, null se non l'ha salvato */
  const saveEditor = async (): Promise<typeof editTarget> => {
    if (!editing) return null
    // modifiche fatte dentro un caso: le versioni comuni restano per gli altri casi
    const neg = editCtx ? negateCondition(editCtx) : null
    const src =
      editCtx && neg && editOrig.current
        ? splitForContext(editOrig.current, editing, editCtx, neg)
        : editing
    let body = schemaSource(src)
    let target = editTarget
    // con le varianti si è lavorato su un caso: le righe tornano nei loro blocchi `when`
    const file = target ? (project.tables ?? []).find((f) => f.name === target!.doc) : undefined
    // «Solo se…» degli elementi: la riga va nel blocco `when` della sua condizione
    const only = new Map<string, string | null>()
    for (const a of src.areas)
      for (const e of areaElementLines(a)) {
        const c = elementObject(a, e.kind, e.index)?.onlyIf
        if (c !== undefined) only.set(lineKey(e.line), c)
      }
    const place = (line: string): string | null | undefined => {
      const c = only.get(lineKey(line))
      return c === undefined ? undefined : c ? `when ${c}` : null
    }
    // dentro un caso anche le righe senza «Solo se…» (turni, regole delle caselle…) valgono solo lì
    const inCase =
      editCtx && neg
        ? {
            cond: editCtx,
            neg,
            ...(editOrig.current ? { base: schemaSource(editOrig.current) } : {})
          }
        : undefined
    if (file && (hasVariants(file.text) || [...only.values()].some(Boolean) || inCase))
      body = mergeEdited(file.text, choice, body, place, inCase)
    else if (!file && [...only.values()].some(Boolean))
      body = mergeEdited(body, choice, body, place)
    // varianti aggiunte, rinominate o tolte nella scheda Giocatori
    if (
      editing.variants &&
      (file ? variantsChanged(file.text, editing.variants) : editing.variants.length)
    )
      body = applyVariants(body, editing.variants)
    if (target) {
      // salvato da solo a ogni modifica: lo dice la barra, senza avvisi
      onSaveTable(target.doc, body + '\n')
    } else {
      const name = await onCreateTable(body + '\n')
      if (!name) return null
      target = { doc: name, index: 0 }
      setEditTarget(target)
      setSaved(name)
    }
    setEditSaved(true)
    // dentro un caso l'editor si riapre sul file salvato: le versioni nuove e quelle di prima
    if (editCtx) reopenAs.current = JSON.stringify({ n: players, p: picks })
    return target
  }
  const undoEditor = (): void => {
    const prev = editHistory[editHistory.length - 1]
    if (!prev || !editing) return
    const now = editing
    setEditHistory((h) => h.slice(0, -1))
    setEditFuture((f) => [...f, now])
    setEditing(prev)
    setEditSaved(false)
    setEditSel(null)
  }
  const redoEditor = (): void => {
    const next = editFuture[editFuture.length - 1]
    if (!next || !editing) return
    const now = editing
    setEditFuture((f) => f.slice(0, -1))
    setEditHistory((h) => [...h.slice(-49), now])
    setEditing(next)
    setEditSaved(false)
    setEditSel(null)
  }
  // lo schema si salva da solo poco dopo l'ultima modifica, come documenti, note e bot. Dentro un
  // caso (un numero di giocatori, una variante) si salva uscendo dal caso: salvare lì riapre
  // l'editor sul file scritto
  const saveEditorRef = useRef(saveEditor)
  saveEditorRef.current = saveEditor
  useEffect(() => {
    if (!editing || editSaved || editCtx) return
    const id = setTimeout(() => void saveEditorRef.current(), 600)
    return () => clearTimeout(id)
  }, [editing, editSaved, editCtx])
  const [newSet, setNewSet] = useState('')
  /** I set da cui si aggiungono componenti: con righe, senza le pagine dei documenti avanzati */
  const tableSets = useMemo(
    () => sets.filter((x) => (x.data?.rows.length ?? 0) > 0 && !isPageSet(x, templates)),
    [sets, templates]
  )
  const editClip = useRef<ElementClip | null>(null)
  const addToSchema = (kind: NewKind): void => {
    if (!editing) return
    const area = Math.min(editArea, editing.areas.length - 1)
    const pl = placedOf(area) ?? { dx: 0, dy: 0 }
    const set = newSet || tableSets[0]?.name || null
    // al centro della vista, nelle coordinate dell'area
    const at = { x: view.cx - pl.dx - 15, y: view.cy - pl.dy - 15 }
    const r = addElement(
      editing,
      area,
      kind,
      at,
      set,
      PIECE_COLORS[0],
      t('table.edit.newHand'),
      t('table.edit.newText')
    )
    if (r.schema === editing) return
    changeSchema(r.schema)
    if (r.area !== undefined) setEditArea(r.area)
    setEditSel(r.ref)
    setEditCells([])
  }
  /** Un componente lasciato dal vassoio: va nell'area sotto il puntatore (o in quella scelta) */
  const trayToSchema = (pick: TrayPick, at: { x: number; y: number }): void => {
    if (!editing) return
    const fr = layout?.frames.find(
      (f) =>
        f.row !== undefined && at.x >= f.x && at.x <= f.x + f.w && at.y >= f.y && at.y <= f.y + f.h
    )
    const area = fr?.row ?? Math.min(editArea, editing.areas.length - 1)
    const pl = placedOf(area)
    const o = fr?.origin ?? (pl ? { x: pl.dx, y: pl.dy } : { x: 0, y: 0 })
    const size =
      pick.kind === 'bag' ? { w: BAG_SIZE, h: BAG_SIZE } : pieceSize(pick.card, sets, templates)
    const r = addTrayElement(
      editing,
      area,
      {
        kind: pick.kind,
        card: pick.card,
        ...(pick.die ? { die: pick.die } : {}),
        ...(trayAlt.current ? { supply: true } : {})
      },
      { x: at.x - o.x, y: at.y - o.y },
      size
    )
    if (!r.ref) return
    changeSchema(r.schema)
    setEditArea(area)
    setEditSel(r.ref)
    setEditCells([])
  }
  const editPointerDown = (e: React.PointerEvent<SVGSVGElement>): void => {
    const at = toTable(e.clientX, e.clientY)
    e.currentTarget.setPointerCapture(e.pointerId)
    if (spaceHeld || e.button !== 0) {
      setGesture({ kind: 'pan', sx: e.clientX, sy: e.clientY, cx: view.cx, cy: view.cy, k: view.k })
      return
    }
    const cell = (e.target as Element).closest('[data-cell]')
    if (cell) {
      const [row, col] = cell.getAttribute('data-cell')!.split(',').map(Number)
      // trascinando si sposta la griglia
      const index = handles.findIndex((hd) => sameRef(hd.ref, editSel))
      setGesture({
        kind: 'edit',
        index,
        sx: at.x,
        sy: at.y,
        x: at.x,
        y: at.y,
        cell: { row, col, add: e.metaKey || e.ctrlKey }
      })
      return
    }
    const h = (e.target as Element).closest('[data-handle]')
    if (h) {
      const index = Number(h.getAttribute('data-handle'))
      const ref = handles[index].ref
      if (!sameRef(ref, editSel)) setEditCells([])
      setEditSel(ref)
      setEditArea(ref.area)
      setGesture({ kind: 'edit', index, sx: at.x, sy: at.y, x: at.x, y: at.y })
      return
    }
    // sul vuoto: l'area sotto il puntatore diventa quella dove si aggiunge; il tavolo si sposta
    setEditSel(null)
    setEditCells([])
    const f = layout?.frames.find(
      (b) => at.x >= b.x && at.x <= b.x + b.w && at.y >= b.y && at.y <= b.y + b.h
    )
    const pl = f && layout?.placed?.[layout.frames.indexOf(f)]
    if (pl) setEditArea(pl.area)
    setGesture({ kind: 'pan', sx: e.clientX, sy: e.clientY, cx: view.cx, cy: view.cy, k: view.k })
  }
  const editPointerUp = (): void => {
    if (gesture?.kind === 'edit' && editing) {
      const dx = gesture.x - gesture.sx
      const dy = gesture.y - gesture.sy
      const c = gesture.cell
      if (c && Math.hypot(dx, dy) <= DRAG_SLOP / view.k) {
        const has = editCells.some((x) => x.row === c.row && x.col === c.col)
        if (c.add)
          setEditCells(
            has
              ? editCells.filter((x) => x.row !== c.row || x.col !== c.col)
              : [...editCells, { row: c.row, col: c.col }]
          )
        else setEditCells([{ row: c.row, col: c.col }])
      } else if (gesture.index >= 0 && Math.hypot(dx, dy) > 0.5) {
        // vicino a uno snap point (di una plancia o dello schema) si centra lì, se no sulla griglia
        const b = handles[gesture.index].box
        const kind = handles[gesture.index].ref.kind
        const c = { x: b.x + b.w / 2 + dx, y: b.y + b.h / 2 + dy }
        const g = kind === 'grid' || kind === 'button' ? c : gridSpot(c)
        const sn = editSnap(gesture.index, dx, dy) ?? {
          dx: dx + g.x - c.x,
          dy: dy + g.y - c.y
        }
        changeSchema(moveElement(editing, handles[gesture.index].ref, sn?.dx ?? dx, sn?.dy ?? dy))
      }
    }
    setGesture(null)
  }
  const editKey = (e: React.KeyboardEvent): boolean => {
    if (!editing) return false
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      if (e.shiftKey) redoEditor()
      else undoEditor()
      return true
    }
    if (e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'y') {
      e.preventDefault()
      redoEditor()
      return true
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault()
      void saveEditor()
      return true
    }
    // ⌘C / Ctrl+C copia l'elemento scelto, ⌘V / Ctrl+V ne mette una copia sotto il puntatore
    if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'c') {
      const hd = editSel && handles.find((x) => sameRef(x.ref, editSel))
      const pl = editSel && placedOf(editSel.area)
      if (hd && pl) {
        e.preventDefault()
        // il riquadro nelle coordinate dell'area
        editClip.current = copyElement(editing, editSel!, {
          ...hd.box,
          x: hd.box.x - pl.dx,
          y: hd.box.y - pl.dy
        })
      }
      return true
    }
    if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'v') {
      const clip = editClip.current
      if (!clip) return true
      e.preventDefault()
      const at = mouse.current ? toTable(mouse.current.x, mouse.current.y) : null
      const f =
        at &&
        layout?.frames.findIndex(
          (b) => at.x >= b.x && at.x <= b.x + b.w && at.y >= b.y && at.y <= b.y + b.h
        )
      const fp = f !== null && f !== undefined && f >= 0 ? layout?.placed?.[f] : undefined
      const area = fp ? fp.area : Math.min(editArea, editing.areas.length - 1)
      const pl = placedOf(area) ?? { dx: 0, dy: 0 }
      const d = at
        ? {
            x: at.x - pl.dx - clip.box.w / 2 - clip.box.x,
            y: at.y - pl.dy - clip.box.h / 2 - clip.box.y
          }
        : { x: 10, y: 10 }
      const r = pasteElement(editing, clip, area, d.x, d.y)
      if (r.ref) {
        changeSchema(r.schema)
        setEditArea(area)
        setEditSel(r.ref)
        setEditCells([])
      }
      return true
    }
    if ((e.key === 'Delete' || e.key === 'Backspace') && editSel) {
      e.preventDefault()
      changeSchema(removeElement(editing, editSel))
      setEditSel(null)
      return true
    }
    if (e.key === 'Escape') {
      if (editSel) setEditSel(null)
      return true
    }
    // nell'editor non si gioca: restano solo i tasti della vista
    const viewKey =
      /^(Key[WASD]|Arrow|Equal|Minus|NumpadAdd|NumpadSubtract)/.test(e.code) ||
      e.code === 'Digit0' ||
      (e.shiftKey && /^Digit\d$/.test(e.code))
    return !viewKey
  }
  /** Il suggerimento di un elemento in Prepara il tavolo: tipo e nome */
  const KNOWN_KINDS = [
    'grid',
    'deck',
    'card',
    'zone',
    'supply',
    'bag',
    'piece',
    'die',
    'counter',
    'snap',
    'hand',
    'note',
    'button'
  ]
  const handleTitle = (ref: ElementRef, obj: unknown): string => {
    const o = (obj ?? {}) as {
      kind?: string
      name?: string
      label?: string
      card?: string
      run?: string
    }
    const sub =
      (ref.kind === 'item' || ref.kind === 'token') && o.kind && KNOWN_KINDS.includes(o.kind)
        ? o.kind
        : ref.kind
    const kind = KNOWN_KINDS.includes(sub)
      ? t(`table.edit.kind.${sub}` as 'table.edit.kind.grid')
      : t('table.edit.kind.item')
    const set = o.card ? decodeURIComponent(o.card.split(/[/?]/)[0]) : ''
    const name = [
      o.label,
      o.name && o.name !== o.label ? `@${o.name}` : '',
      set && set !== o.name ? set : ''
    ]
      .filter(Boolean)
      .join(' · ')
    return name ? `${kind}: ${name}` : kind
  }
  const editOverlay = (): React.ReactNode => {
    if (!editing) return null
    const drag = gesture?.kind === 'edit' ? gesture : null
    return (
      <g className="table-edit-overlay">
        {handles.map((hd, i) => {
          const on = sameRef(hd.ref, editSel)
          const off =
            drag && drag.index === i ? { x: drag.x - drag.sx, y: drag.y - drag.sy } : { x: 0, y: 0 }
          const obj = elementObject(editing.areas[hd.ref.area], hd.ref.kind, hd.ref.index)
          // un elemento nuovo, fatto dentro un caso, varrà solo lì
          const cond = obj?.onlyIf ?? (editCtx && obj?.uid === undefined ? editCtx : undefined)
          const x = hd.box.x + off.x
          const y = hd.box.y + off.y
          return (
            <g key={i}>
              <rect
                data-handle={i}
                className={`table-edit-handle${on ? ' active' : ''}${cond ? ' cond' : ''}`}
                x={x}
                y={y}
                width={hd.box.w}
                height={hd.box.h}
                strokeWidth={(on ? 2 : 1) / view.k}
              >
                <title>{handleTitle(hd.ref, obj)}</title>
              </rect>
              {cond && (
                <text
                  className="table-edit-cond"
                  x={x + 2 / view.k}
                  y={y - 3 / view.k}
                  fontSize={11 / view.k}
                >
                  {conditionLabel(cond)}
                </text>
              )}
            </g>
          )
        })}
        {editGridCells.map((c) => {
          const on = editCells.some((x) => x.row === c.row && x.col === c.col)
          return (
            <rect
              key={`${c.row},${c.col}`}
              data-cell={`${c.row},${c.col}`}
              className={`table-edit-cell${on ? ' active' : ''}`}
              x={c.x}
              y={c.y}
              width={c.w}
              height={c.h}
              strokeWidth={1 / view.k}
            />
          )
        })}
      </g>
    )
  }

  /** Il menu dei comandi del pezzo scelto (coordinate dello schermo) e il pulsante ⋯ accanto */
  const [menuAt, setMenuAt] = useState<{ x: number; y: number } | null>(null)
  const [dotAt, setDotAt] = useState<{ x: number; y: number } | null>(null)
  const pieceMenu = useRef<HTMLDivElement>(null)
  // il ⋯ segue l'ultimo pezzo scelto (zoom, spostamenti, mosse degli altri): si misura dopo il disegno
  const lastChosen = selected[selected.length - 1]
  const dragging = gesture?.kind === 'drag' && !!gesture.moved
  useLayoutEffect(() => {
    // mentre si trascina il ⋯ non serve: niente misure a ogni movimento del puntatore
    if (dragging) return
    const measure = (): void => {
      // sul tavolo si calcola dalla posizione del pezzo (Safari sbaglia i riquadri dei gruppi SVG)
      const p = lastChosen && state ? pieceById(state, lastChosen) : undefined
      if (p && !p.zone) {
        const box = rotatedSize(p.w, p.h, p.rotate)
        const hw = box.w / 2
        const hh = box.h / 2
        // vista divisa: prima il riquadro dove si è appena toccato o puntato, poi quello dove il pezzo si vede
        const order = [active, ...panes.filter((i) => i !== active)]
        for (const margin of [0, 40]) {
          for (const i of order) {
            const svg = svgs.current[i]
            const vb = svg?.viewBox.baseVal
            if (!svg || !vb || !vb.width || !vb.height) continue
            // dal viewBox e dal riquadro dell'svg, senza getScreenCTM (Safari lo sbaglia nel secondo riquadro)
            const r = rectOf(svg)!
            const k = Math.min(r.width / vb.width, r.height / vb.height)
            const ox = r.left + (r.width - vb.width * k) / 2
            const oy = r.top + (r.height - vb.height * k) / 2
            const at = (x: number, y: number): DOMPoint =>
              new DOMPoint(ox + (x - vb.x) * k, oy + (y - vb.y) * k)
            const corner = at(p.x + hw, p.y - hh)
            const centre = at(p.x, p.y)
            const box = rectOf(stages.current[i] ?? svg)!
            const inside = (q: DOMPoint): boolean =>
              q.x >= box.left - margin &&
              q.x <= box.right + margin &&
              q.y >= box.top - margin &&
              q.y <= box.bottom + margin
            if (!inside(margin ? corner : centre)) continue
            const next = {
              x: Math.round(Math.min(corner.x + 4, box.right - 8)),
              y: Math.round(Math.max(corner.y - 4, box.top + 8))
            }
            setDotAt((cur) => (cur?.x === next.x && cur?.y === next.y ? cur : next))
            return
          }
        }
      }
      const el = lastChosen
        ? (stages.current[active]?.querySelector(`[data-piece="${CSS.escape(lastChosen)}"]`) ??
          document.querySelector(
            `.table-stage [data-piece="${CSS.escape(lastChosen)}"], [data-hand-piece="${CSS.escape(lastChosen)}"]`
          ))
        : null
      const r = el?.getBoundingClientRect()
      const next = r && r.width ? { x: Math.round(r.right + 4), y: Math.round(r.top - 4) } : null
      setDotAt((cur) => (cur?.x === next?.x && cur?.y === next?.y ? cur : next))
    }
    measure()
    // un pezzo che scivola al suo posto: si misura di nuovo quando è arrivato
    const id = window.setTimeout(measure, 400)
    return () => window.clearTimeout(id)
  }, [lastChosen, state, vbs, dragging, handH, handView, active, split, ratio])
  // il menu resta dentro la finestra (vicino alla mano in basso si apre verso l'alto)
  useLayoutEffect(() => {
    const r = pieceMenu.current?.getBoundingClientRect()
    if (!r || !menuAt) return
    const x = Math.max(4, Math.min(menuAt.x, window.innerWidth - r.width - 4))
    const y = Math.max(4, Math.min(menuAt.y, window.innerHeight - r.height - 4))
    if (x !== menuAt.x || y !== menuAt.y) setMenuAt({ x, y })
  }, [menuAt])
  /** Col dito: il pezzo tenuto premuto, per aprire il menu quando lo si lascia senza muoverlo */
  const longPress = useRef<{ x: number; y: number; id: string; t: number } | null>(null)
  // tasto destro su un pezzo (senza trascinare: trascinare col destro sposta la vista)
  useEffect(() => {
    let down: { x: number; y: number; id: string } | null = null
    const onDown = (e: PointerEvent): void => {
      const target = e.target as Element
      if (menuAt && !pieceMenu.current?.contains(target)) setMenuAt(null)
      if (e.pointerType === 'touch') {
        const el = target.closest?.('.table-stage [data-piece], [data-hand-piece]')
        const id = el?.getAttribute('data-piece') ?? el?.getAttribute('data-hand-piece')
        longPress.current = id ? { x: e.clientX, y: e.clientY, id, t: Date.now() } : null
        return
      }
      if (e.button !== 2) return
      // un pezzo sul tavolo o una carta della propria mano
      const el = target.closest?.('.table-stage [data-piece], [data-hand-piece]')
      const id = el?.getAttribute('data-piece') ?? el?.getAttribute('data-hand-piece')
      down = id ? { x: e.clientX, y: e.clientY, id } : null
    }
    const onMove = (e: PointerEvent): void => {
      const p = longPress.current
      if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) longPress.current = null
    }
    const onUp = (e: PointerEvent): void => {
      if (e.pointerType === 'touch') {
        const p = longPress.current
        longPress.current = null
        if (!p || Date.now() - p.t < LONG_PRESS_MS) return
        if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) return
        // dopo il tavolo, che intanto ha già deciso la sua scelta
        window.setTimeout(() => {
          setSelected((s) => (s.includes(p.id) ? s : [p.id]))
          setMenuAt({ x: e.clientX + 8, y: e.clientY + 8 })
        }, 0)
        return
      }
      if (e.button !== 2 || !down) return
      const d = down
      down = null
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5) return
      if (!selected.includes(d.id)) setSelected([d.id])
      setMenuAt({ x: e.clientX, y: e.clientY })
    }
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && menuAt) {
        e.stopPropagation()
        setMenuAt(null)
      }
    }
    window.addEventListener('pointerdown', onDown, true)
    window.addEventListener('pointerup', onUp, true)
    window.addEventListener('pointermove', onMove, true)
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('pointerup', onUp, true)
      window.removeEventListener('pointermove', onMove, true)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [menuAt, selected])

  // ——— comandi: sull'oggetto sotto il puntatore se non è nella selezione, se no sulla selezione ———
  const chosen = state ? state.pieces.filter((p) => selected.includes(p.id)) : []
  const chosenInHand = chosen.length > 0 && chosen.every((p) => p.zone)
  const targets = (): TablePiece[] => {
    const h = state && hovered ? pieceById(state, hovered) : undefined
    return h && !selected.includes(h.id) ? [h] : chosen
  }
  const flip = (ps: TablePiece[]): void => ps.forEach((p) => act({ type: 'flip', id: p.id }))
  /**
   * Di quanti gradi girano i pezzi con Q ed E: lo schema (`rotation`, di base 90) dà il valore di
   * partenza, e ogni giocatore lo cambia per sé durante la partita dal menu del pezzo
   */
  const tableRotation = layout?.rotation ?? 90
  const [myRotation, setMyRotation] = useState<number | null>(null)
  const rotationStep = myRotation ?? tableRotation
  const rotate = (ps: TablePiece[], deg: number): void =>
    ps.forEach((p) => act({ type: 'rotate', id: p.id, deg }))
  const take = (ps: TablePiece[]): void => {
    const decks = ps.filter(
      (p) => p.kind === 'deck' || p.kind === 'supply' || (p.kind === 'bag' && p.cards.length)
    )
    if (!state || !decks.length) return
    let next = state.nextId
    const taken: string[] = []
    for (const p of decks) {
      act({ type: 'take', id: p.id, x: p.x + p.w + 6, y: p.y, ...bagPick(p) })
      taken.push(`p${next++}`)
    }
    setSelected(taken)
  }
  // ——— Cerca: i pezzi scelti da un mazzo, un sacchetto o una riserva, poi un clic dove lasciarli ———
  /** L'oggetto in cui si sta cercando (la finestra aperta) */
  const [searching, setSearching] = useState<string | null>(null)
  /** I pezzi scelti che aspettano il clic sul tavolo o sulla mano */
  const [placing, setPlacing] = useState<{ id: string; picks: number[]; faceUp: boolean } | null>(
    null
  )
  /** Dove cadrebbero adesso, sotto il puntatore: le sagome sul tavolo */
  const [placeAt, setPlaceAt] = useState<{ x: number; y: number } | null>(null)
  // i segreti di un mazzo non arrivano agli ospiti: cerca chi ha tutto il tavolo
  const canSearch = !guest && !observer
  const search = (ps: TablePiece[]): void => {
    const p = ps.find(searchable)
    if (!canSearch || !p) return
    setPlacing(null)
    setSearching(p.id)
  }
  /** Dove vanno i pezzi scelti lasciati nel punto `at` del tavolo: caselle, griglia quadrata o mano */
  const searchPlan = (
    p: TablePiece,
    picks: number[],
    at: { x: number; y: number }
  ): { zone: string } | { places: SearchPlace[] } => {
    const other = otherHandAt(at)
    if (other) return { zone: other }
    const cardOf = (k: number): TableCard => p.cards[p.kind === 'supply' ? 0 : k]
    const sizes = picks.map((k) => {
      const z = searchSize(p, k)
      const side = p.kind !== 'bag' && p.rotate % 180 !== 0
      return side ? { w: z.h, h: z.w } : z
    })
    const square = (center: { x: number; y: number }): SearchPlace[] =>
      squarePlaces(sizes, center).map((c) => gridSpot(c))
    const tg = targetAt(at.x, at.y, cardOf(picks[0]))
    // una griglia: i pezzi vanno nelle caselle libere che li accettano, dalla casella scelta in avanti
    if (tg?.target.grid && tg.target.cell && tg.target.r !== undefined) {
      const first = tg.target
      const cells = allTargets
        .filter(
          (c) =>
            c.cell &&
            c.grid === first.grid &&
            c.seat === first.seat &&
            c.frame === first.frame &&
            c.r !== undefined
        )
        .sort((a, b) => a.r! - b.r! || a.c! - b.c!)
      const from = Math.max(0, cells.indexOf(first))
      const ordered = [...cells.slice(from), ...cells.slice(0, from)]
      const busy = (c: TableTarget): boolean =>
        (state?.pieces ?? []).some(
          (q) =>
            !q.zone &&
            q.id !== p.id &&
            q.w * q.h <= c.w * c.h * 2 &&
            q.x >= c.x &&
            q.x <= c.x + c.w &&
            q.y >= c.y &&
            q.y <= c.y + c.h
        )
      const used = new Set<TableTarget>()
      const places: (SearchPlace | null)[] = picks.map((k) => {
        const card = cardOf(k)
        const c = ordered.find(
          (x) =>
            !used.has(x) &&
            !busy(x) &&
            accepts(x.rule, card, tagTable.get(`${card.set}/${card.row}`))
        )
        if (!c) return null
        used.add(c)
        return {
          x: c.cx,
          y: c.cy,
          ...(c.rule.locked ? { rotate: c.rotate } : {}),
          ...(c.rule.face !== 'any' ? { faceUp: c.rule.face === 'up' } : {})
        }
      })
      if (places.some((x) => x)) {
        // quelli senza casella: in un blocco quadrato a destra della griglia
        const left = sizes.filter((_, i) => !places[i])
        if (left.length) {
          const right = Math.max(...cells.map((c) => c.x + c.w))
          const top = Math.min(...cells.map((c) => c.y))
          const block = squarePlaces(left, { x: 0, y: 0 })
          const x0 = Math.min(...block.map((b, i) => b.x - left[i].w / 2))
          const y0 = Math.min(...block.map((b, i) => b.y - left[i].h / 2))
          let j = 0
          for (let i = 0; i < places.length; i++)
            if (!places[i]) {
              places[i] = { x: block[j].x - x0 + right + 6, y: block[j].y - y0 + top }
              j++
            }
        }
        return { places: places as SearchPlace[] }
      }
    }
    // un pezzo solo su una casella o uno snap point: come quando lo si lascia lì
    if (picks.length === 1) return { places: [landing(cardOf(picks[0]), at)] }
    return { places: square(at) }
  }
  /** I pezzi scelti escono dall'oggetto: sul tavolo (posti già calcolati) o in una mano */
  const searchDone = (
    id: string,
    picks: number[],
    faceUp: boolean,
    to: { zone: string } | { places: SearchPlace[] }
  ): void => {
    if (!state) return
    const first = state.nextId
    act({ type: 'search', id, picks, faceUp, ...to })
    setSelected('zone' in to ? [] : picks.map((_, i) => `p${first + i}`))
    setPlacing(null)
    setPlaceAt(null)
  }
  // mentre si sceglie dove lasciarli, un clic sul tavolo o sulla mano decide; Esc annulla.
  // Gli ascoltatori restano gli stessi finché si sceglie (rimetterli a ogni disegno, nel mezzo di
  // un clic, li farebbe saltare): leggono le funzioni di adesso da qui
  const placingNow = useRef<{
    down(e: PointerEvent): void
    move(e: PointerEvent): void
    key(e: KeyboardEvent): void
  } | null>(null)
  placingNow.current = (() => {
    if (!placing) return null
    const inTable = (x: number, y: number): boolean => {
      const r = panesBox.current?.getBoundingClientRect()
      return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
    }
    const down = (e: PointerEvent): void => {
      if (e.button !== 0) return
      const el = e.target as Element
      if (el.closest?.('.table-placing-banner')) return
      const p = state && pieceById(state, placing.id)
      const tab = tabAt(e.clientX, e.clientY)
      const zone = tab ?? (overHand(e.clientX, e.clientY) && hand ? hand.zone : null)
      if (!zone && !inTable(e.clientX, e.clientY)) return
      e.preventDefault()
      e.stopImmediatePropagation()
      if (!p) {
        setPlacing(null)
        return
      }
      searchDone(
        p.id,
        placing.picks,
        placing.faceUp,
        zone ? { zone } : searchPlan(p, placing.picks, toTable(e.clientX, e.clientY))
      )
    }
    const move = (e: PointerEvent): void =>
      setPlaceAt(inTable(e.clientX, e.clientY) ? toTable(e.clientX, e.clientY) : null)
    const key = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopImmediatePropagation()
      setPlacing(null)
      setPlaceAt(null)
    }
    return { down, move, key }
  })()
  const isPlacing = !!placing
  useEffect(() => {
    if (!isPlacing) return undefined
    const down = (e: PointerEvent): void => placingNow.current?.down(e)
    const move = (e: PointerEvent): void => placingNow.current?.move(e)
    const key = (e: KeyboardEvent): void => placingNow.current?.key(e)
    window.addEventListener('pointerdown', down, true)
    window.addEventListener('pointermove', move, true)
    window.addEventListener('keydown', key, true)
    return () => {
      window.removeEventListener('pointerdown', down, true)
      window.removeEventListener('pointermove', move, true)
      window.removeEventListener('keydown', key, true)
    }
  }, [isPlacing])
  /** Le sagome dei pezzi dove cadrebbero, sotto il puntatore */
  const placeGhosts = (): { x: number; y: number; w: number; h: number }[] | null => {
    const p = placing && placeAt && state ? pieceById(state, placing.id) : undefined
    if (!p || !placing || !placeAt) return null
    const plan = searchPlan(p, placing.picks, placeAt)
    if ('zone' in plan) return null
    return plan.places.map((c, i) => {
      const z = searchSize(p, placing.picks[i])
      const rot = c.rotate ?? (p.kind === 'bag' ? 0 : p.rotate)
      const side = rot % 180 !== 0
      return { x: c.x, y: c.y, w: side ? z.h : z.w, h: side ? z.w : z.h }
    })
  }
  const arrange = (ps: TablePiece[], rows: number): void => {
    const places = arrangePlaces(ps, rows)
    if (places.length) act({ type: 'arrange', id: places[0].id, places })
  }
  const lock = (ps: TablePiece[]): void => {
    const on = !ps.every((p) => p.locked)
    ps.forEach((p) => act({ type: 'lock', id: p.id, locked: on }))
  }
  const raise = (ps: TablePiece[]): void => ps.forEach((p) => act({ type: 'raise', id: p.id }))
  /** Canc: gli oggetti escono dal tavolo (non quelli bloccati) */
  const remove = (ps: TablePiece[]): void => {
    ps.filter((p) => !p.locked).forEach((p) => act({ type: 'remove', id: p.id }))
    setSelected([])
  }
  /** G: le carte e i mazzi scelti della stessa misura diventano un mazzo, al posto di quello più in basso */
  const group = (ps: TablePiece[]): void => {
    if (!state) return
    const ids = ps
      .filter((p) => !p.zone && (p.kind === 'card' || p.kind === 'deck'))
      .map((p) => p.id)
    const base = state.pieces.find((p) => ids.includes(p.id))
    if (!base || ids.length < 2) return
    act({ type: 'group', id: base.id, ids })
    setSelected([base.id])
  }
  // si porta sotto partendo dall'ultimo, così la selezione resta nel suo ordine
  const lower = (ps: TablePiece[]): void =>
    [...ps].reverse().forEach((p) => act({ type: 'lower', id: p.id }))
  /** B: una carta posata su un mazzo (o sulla sua riserva) va in fondo alla pila; il resto scende di livello */
  const toBottom = (ps: TablePiece[]): void => {
    const loose: TablePiece[] = []
    for (const p of ps) {
      const onto = stackOnto(p.id, p.x, p.y, [], true)
      if (onto) act({ type: 'stack', id: p.id, onto: onto.id, bottom: true })
      else loose.push(p)
    }
    if (loose.length) lower(loose)
  }
  /** R: i dadi si tirano, i mazzi si mescolano */
  const roll = (ps: TablePiece[]): void =>
    ps
      .filter((p) => p.kind === 'die')
      .forEach((p) =>
        act({ type: 'roll', id: p.id, value: Math.floor(Math.random() * p.cards.length) })
      )
  // i dadi appena tirati si scuotono e si illuminano per un momento (anche quelli tirati da altri)
  const [rolled, setRolled] = useState<{ ids: string[]; n: number }>({ ids: [], n: 0 })
  useEffect(() => {
    // anche i mazzi mescolati
    const fresh = actions.filter(
      (a) => ((a.type === 'roll' && !a.set) || a.type === 'shuffle') && a.n > rolled.n
    )
    if (!fresh.length) return
    const n = actions[actions.length - 1].n
    const start = setTimeout(() => setRolled({ ids: fresh.map((a) => a.id), n }), 0)
    const timer = setTimeout(() => setRolled((r) => ({ ids: [], n: r.n })), 900)
    return () => {
      clearTimeout(start)
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actions])
  /** + e −: il numero dei segnalini */
  const tally = (ps: TablePiece[], by: number): void =>
    ps
      .filter((p) => p.kind === 'counter')
      .forEach((p) => act({ type: 'count', id: p.id, value: (p.value ?? 0) + by }))
  const shuffle = (ps: TablePiece[]): void =>
    ps
      .filter((p) => p.kind === 'deck' || (p.kind === 'bag' && p.cards.length > 1))
      .forEach((p) =>
        act({
          type: 'shuffle',
          id: p.id,
          order: shuffledOrder(p.cards.length, seededRandom(randomSeed()))
        })
      )
  // il colore del piano: quello scelto qui (resta per la volta dopo), se no quello dello schema
  const [ownColor, setOwnColor] = useState<string | null>(() =>
    localStorage.getItem('stella.tableColor')
  )
  useEffect(() => {
    if (ownColor) localStorage.setItem('stella.tableColor', ownColor)
    else localStorage.removeItem('stella.tableColor')
  }, [ownColor])
  const tableColor = ownColor ?? layout?.color ?? null
  // su un piano scuro le scritte delle aree diventano chiare
  const darkTable = !!tableColor && /^#[0-9a-f]{6}$/i.test(tableColor) && !lightColor(tableColor)
  // larghezza della barra a destra, trascinando il bordo; resta per la volta dopo
  /**
   * Il pannello di destra (anteprima, mosse, note): si apre e si chiude col pulsante Pannello; di
   * base aperto con la finestra ampia, chiuso con quella media, stretta o bassa (lì sopra il tavolo)
   */
  const [sideOpen, setSideOpen] = useState(() => sizeNow() === 'wide')
  /** Il pannello di Prepara il tavolo: si chiude per avere più tavolo */
  const [editPanel, setEditPanel] = useState(true)
  const size = useTableSize()
  // cambiando spazio della finestra il pannello torna come è di base per quello spazio
  const sizeWas = useRef(size)
  useEffect(() => {
    if (sizeWas.current === size) return
    sizeWas.current = size
    setSideOpen(size === 'wide')
  }, [size])
  // sul telefono un pannello alla volta: aprendo mosse, note, punteggi o inquadrature si chiudono
  // i componenti
  useEffect(() => {
    if ((size === 'narrow' || size === 'short') && (sideOpen || scoresOpen || framing))
      setTray(false)
  }, [size, sideOpen, scoresOpen, framing])
  /** Con poca altezza la mano sta a lato, in colonna */
  const handSide = size === 'short'
  /**
   * La mano a lato scelta da chi gioca (non sul telefono): una colonna larga quanto si vuole, con le
   * carte che vanno a capo
   */
  const handAside = !handSide && size !== 'narrow' && handPlace !== 'bottom'
  const handWrap = handView.layout === 'wrap' || handAside
  const [side, setSide] = useState(
    () => Number(localStorage.getItem('stella.tableSide')) || SIDE_DEFAULT
  )
  useEffect(() => localStorage.setItem('stella.tableSide', String(Math.round(side))), [side])
  // B tenuto mentre si lascia una carta su un mazzo: va in fondo invece che in cima
  const bHeld = useRef(false)
  /** G o B tenuti: la carta lasciata su un mazzo, una carta uguale o la sua riserva si impila */
  const [stackKey, setStackKey] = useState(false)
  useEffect(() => {
    const on = (e: KeyboardEvent): void => {
      if (e.code === 'KeyB') bHeld.current = e.type === 'keydown'
      if ((e.code === 'KeyB' || e.code === 'KeyG') && !e.metaKey && !e.ctrlKey)
        setStackKey(e.type === 'keydown')
    }
    const off = (): void => {
      bHeld.current = false
      setStackKey(false)
    }
    window.addEventListener('keydown', on)
    window.addEventListener('keyup', on)
    window.addEventListener('blur', off)
    return () => {
      window.removeEventListener('keydown', on)
      window.removeEventListener('keyup', on)
      window.removeEventListener('blur', off)
    }
  }, [])
  // Maiusc tenuto: l'anteprima mostra l'altra faccia (solo a chi guarda)
  const [flipPeek, setFlipPeek] = useState(false)
  /** ⌘ / Ctrl tenuto quando si lascia un pezzo: niente griglia */
  const noGrid = useRef(false)
  useEffect(() => {
    const mark = (e: PointerEvent): void => {
      noGrid.current = e.metaKey || e.ctrlKey
    }
    window.addEventListener('pointerup', mark, true)
    window.addEventListener('pointermove', mark, true)
    return () => {
      window.removeEventListener('pointerup', mark, true)
      window.removeEventListener('pointermove', mark, true)
    }
  }, [])
  /** Spazio tenuto: trascinando si sposta il tavolo (come in Figma) */
  const [spaceHeld, setSpaceHeld] = useState(false)
  useEffect(() => {
    const typing = (e: KeyboardEvent): boolean =>
      !!(e.target as HTMLElement | null)?.closest?.('input, select, textarea, [contenteditable]')
    const down = (e: KeyboardEvent): void => {
      if (e.code !== 'Space' || typing(e)) return
      // niente scorrimento della pagina né clic sul pulsante che ha il fuoco
      e.preventDefault()
      setSpaceHeld(true)
    }
    const up = (e: KeyboardEvent): void => {
      if (e.code === 'Space') setSpaceHeld(false)
    }
    const off = (): void => setSpaceHeld(false)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', off)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', off)
    }
  }, [])
  useEffect(() => {
    const on = (e: KeyboardEvent): void => setFlipPeek(e.shiftKey)
    const off = (): void => setFlipPeek(false)
    window.addEventListener('keydown', on)
    window.addEventListener('keyup', on)
    window.addEventListener('blur', off)
    return () => {
      window.removeEventListener('keydown', on)
      window.removeEventListener('keyup', on)
      window.removeEventListener('blur', off)
    }
  }, [])
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => root.current?.focus(), [])
  // Z tenuto: la lente, uno zoom attorno al puntatore che segue il mouse; al rilascio torna la vista di prima
  const mouse = useRef<{ x: number; y: number } | null>(null)
  /** Gli oggetti copiati con ⌘C / Ctrl+C */
  const clip = useRef<TablePiece[]>([])
  const lens = useRef<ViewBox | null>(null)
  const viewNow = useRef(view)
  useEffect(() => {
    viewNow.current = view
  })
  useEffect(() => {
    /** La vista ingrandita: il punto sotto il puntatore nella vista di partenza resta sotto il puntatore */
    const zoomed = (base: ViewBox, k: number, cx: number, cy: number): ViewBox | null => {
      const r = stages.current[paneRef.current]?.getBoundingClientRect()
      if (!r) return null
      const dx = cx - r.left - r.width / 2
      const dy = cy - r.top - r.height / 2
      return { k, cx: base.cx + dx / base.k - dx / k, cy: base.cy + dy / base.k - dy / k }
    }
    const move = (e: PointerEvent): void => {
      mouse.current = { x: e.clientX, y: e.clientY }
      const base = lens.current
      if (!base) return
      const next = zoomed(base, Math.min(MAX_K, base.k * LENS_ZOOM), e.clientX, e.clientY)
      if (next) setVb(next)
    }
    const down = (e: KeyboardEvent): void => {
      if (e.code !== 'KeyZ' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as HTMLElement).closest?.('input, select, textarea')) return
      if (lens.current || !mouse.current) return
      const base = viewNow.current
      const next = zoomed(
        base,
        Math.min(MAX_K, base.k * LENS_ZOOM),
        mouse.current.x,
        mouse.current.y
      )
      if (!next) return
      lens.current = base
      setVb(next)
    }
    const up = (e: KeyboardEvent | FocusEvent): void => {
      if (e instanceof KeyboardEvent && e.code !== 'KeyZ') return
      const base = lens.current
      if (!base) return
      lens.current = null
      setVb(base)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', up)
    }
  }, [])
  /** Lo zoom su un riquadro del tavolo, con un po' di margine */
  const zoomTo = (
    b: { x: number; y: number; w: number; h: number },
    seat?: number | null
  ): void => {
    // con la vista divisa, un'area comune va nel primo riquadro, quella di un giocatore nel secondo
    const pane =
      split !== 'single' && seat !== undefined ? (seat === null ? 0 : 1) : paneRef.current
    const room = rooms[Math.min(pane, panes.length - 1)]
    setVb(
      {
        cx: b.x + b.w / 2,
        cy: b.y + b.h / 2,
        k: Math.min(
          MAX_K,
          Math.max(MIN_K, Math.min(room.w / (b.w + FIT_MARGIN), room.h / (b.h + FIT_MARGIN)))
        )
      },
      pane
    )
  }
  const frames = layout?.frames ?? []
  const frameName = (f: (typeof frames)[number]): string =>
    f.seat === null ? f.label || t('table.commonArea') : f.hidden ? f.label : seatName(f.seat)
  /** Il testo del pulsante di zoom su un'area: di chi è e quale area, se ce n'è più d'una */
  const frameButton = (f: (typeof frames)[number]): string => {
    if (f.seat === null || f.hidden) return frameName(f)
    const area = f.area?.trim()
    if (!area) return seatName(f.seat)
    // senza un nome scelto basta «G1»: il nome dell'area dice il resto
    const who = seats[f.seat]?.name?.trim() || t('table.seatShort', { n: f.seat + 1 })
    return players > 1 ? `${who} · ${area}` : area
  }
  const onKeyDown = (e: React.KeyboardEvent): void => {
    if ((e.target as HTMLElement).closest('input, select, textarea')) return
    if (editKey(e)) return
    // il tasto di un pulsante sul tavolo vince sugli altri tasti del tavolo
    if (!e.metaKey && !e.ctrlKey && !e.altKey && !editing && layout?.buttons?.length) {
      const k = e.key.length === 1 ? e.key.toUpperCase() : e.key
      const mine = layout.buttons.filter((b) => b.key === k)
      const b =
        mine.find((x) => x.seat === (typeof role === 'number' ? role : state?.turn?.active)) ??
        mine.find((x) => !buttonBlock(x)) ??
        mine[0]
      if (b) {
        e.preventDefault()
        press(b)
        return
      }
    }
    // ⏎ passo successivo (o fine turno all'ultimo passo), Maiusc+⏎ fine turno
    if (e.key === 'Enter' && !e.metaKey && !e.ctrlKey && !e.altKey && state?.flow && !editing) {
      const r = turnRights(state.flow, state.turn, role, observer || replayAt !== null)
      const ph = state.turn ? flowPhases(state.flow)[state.turn.phase] : null
      const last = !ph || ph.mode !== 'turn' || (state.turn?.step ?? 0) >= ph.steps.length - 1
      if (!e.shiftKey && r.step && !last) turnAct({ op: 'step' })
      else if (r.end) turnAct({ op: 'end' })
      else return
      e.preventDefault()
      return
    }
    // Maiusc+1-9: lo zoom su un'area; Maiusc+0 tutto il tavolo
    const digit = /^Digit(\d)$/.exec(e.code)
    if (digit && e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const n = Number(digit[1])
      if (n === 0) fitAll()
      else if (frames[n - 1]) zoomTo(frames[n - 1], frames[n - 1].seat)
      else return
      e.preventDefault()
      return
    }
    if (e.key === 'Escape') {
      if (selected.length) setSelected([])
      else void closeTable()
      return
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a' && state) {
      e.preventDefault()
      setSelected(
        state.pieces
          .filter((p) => !p.zone && !inCovered(p) && !inHiddenZone(p) && (!p.hidden || !!editing))
          .map((p) => p.id)
      )
      return
    }
    // ⌘C / Ctrl+C copia gli oggetti scelti, ⌘V / Ctrl+V li rimette sotto il mouse (copie nuove)
    if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'c' && chosen.length) {
      e.preventDefault()
      clip.current = chosen.filter((p) => !p.zone)
      return
    }
    if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'v' && state) {
      const items = clip.current
      if (!items.length || observer) return
      e.preventDefault()
      const cx = (Math.min(...items.map((p) => p.x)) + Math.max(...items.map((p) => p.x))) / 2
      const cy = (Math.min(...items.map((p) => p.y)) + Math.max(...items.map((p) => p.y))) / 2
      const at = mouse.current
        ? toTable(mouse.current.x, mouse.current.y)
        : { x: cx + 10, y: cy + 10 }
      let next = state.nextId
      const ids: string[] = []
      for (const p of items) {
        const id = `p${next++}`
        const piece: Omit<TablePiece, 'id'> = { ...p, x: p.x - cx + at.x, y: p.y - cy + at.y }
        delete (piece as Partial<TablePiece>).id
        delete piece.locked
        act({ type: 'spawn', id, piece })
        ids.push(id)
      }
      setSelected(ids)
      return
    }
    // ⌘Z / Ctrl+Z annulla l'ultima azione, ⇧⌘Z / Ctrl+Y la rifà
    if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      if (e.shiftKey) redo()
      else undo()
      return
    }
    if (e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'y') {
      e.preventDefault()
      redo()
      return
    }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      remove(targets())
      return
    }
    if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 's') {
      e.preventDefault()
      void saveGame()
      return
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return
    // W A S D e le frecce scorrono la vista, come in Tabletop Simulator (tenute premute, di continuo)
    const pan: Record<string, [number, number]> = {
      KeyW: [0, -1],
      ArrowUp: [0, -1],
      KeyS: [0, 1],
      ArrowDown: [0, 1],
      KeyA: [-1, 0],
      ArrowLeft: [-1, 0],
      KeyD: [1, 0],
      ArrowRight: [1, 0]
    }
    const dir = pan[e.code]
    if (dir && !e.shiftKey) {
      e.preventDefault()
      const step = PAN_STEP / view.k
      setVb((v) => {
        const cur = v ?? view
        return { ...cur, cx: cur.cx + dir[0] * step, cy: cur.cy + dir[1] * step }
      })
      return
    }
    const k = e.key.toLowerCase()
    if (k === 'f') flip(targets())
    else if (k === 'q') rotate(targets(), -rotationStep)
    else if (k === 'e') rotate(targets(), rotationStep)
    else if (k === 't') take(targets())
    else if (k === 'i') search(targets())
    else if (k === 'r') {
      roll(targets())
      shuffle(targets())
    } else if (k === 'u') raise(targets())
    else if (k === 'b') {
      // durante un trascinamento B decide solo dove va la carta lasciata su un mazzo
      if (gesture?.kind === 'drag' || outDrag) return
      toBottom(targets())
    } else if (k === 'h' && anyNotes) setNotes((v) => !v)
    else if (k === 'l') lock(targets())
    else if (k === 'g') {
      // durante un trascinamento G tenuto fa solo impilare la carta dove la si lascia
      if (gesture?.kind === 'drag' || outDrag) return
      group(chosen)
    } else if (/^[1-9]$/.test(k)) {
      // sopra un mazzo, una riserva o una carta (fuori da una selezione di più pezzi): in mano
      const h = state && hovered ? pieceById(state, hovered) : undefined
      const many = selected.length > 1
      if (h && !h.zone && !(many && selected.includes(h.id)) && hand)
        act({
          type: 'draw',
          id: h.id,
          zone: hand.zone,
          count: Number(k),
          ...bagPicks(h, Number(k))
        })
      else if (targets().length > 1) arrange(targets(), Number(k))
      else if (chosen.length === 1 && !chosen[0].zone && hand)
        act({
          type: 'draw',
          id: chosen[0].id,
          zone: hand.zone,
          count: Number(k),
          ...bagPicks(chosen[0], Number(k))
        })
      else return
    } else if ((k === '+' || k === '=') && targets().some((p) => p.kind === 'counter'))
      tally(targets(), 1)
    else if (k === '-' && targets().some((p) => p.kind === 'counter')) tally(targets(), -1)
    else if (k === '+' || k === '=') zoomBy(1.25)
    else if (k === '-') zoomBy(1 / 1.25)
    else if (k === '0') setVb(fitView(paneRef.current))
    else return
    e.preventDefault()
  }

  /** La casella sotto il pezzo trascinato (uno solo), e se lo accetta */
  /** La casella più piccola che contiene il punto (uno snap point dentro una zona vince), e se accetta la carta */
  function targetAt(
    x: number,
    y: number,
    card: TableCard
  ): { index: number; target: TableTarget; ok: boolean } | null {
    let best = -1
    allTargets.forEach((c, i) => {
      if (x < c.x || x > c.x + c.w || y < c.y || y > c.y + c.h) return
      if (best < 0 || c.w * c.h < allTargets[best].w * allTargets[best].h) best = i
    })
    if (best < 0) return null
    const target = allTargets[best]
    return {
      index: best,
      target,
      ok: accepts(target.rule, card, tagTable.get(`${card.set}/${card.row}`))
    }
  }
  /**
   * Il punto dove va il centro di un pezzo lasciato in `at`: sulla griglia dell'area (snapgrid) se
   * l'area ne ha una; ⌘ / Ctrl tenuto mentre si lascia il pezzo la ignora
   */
  function gridSpot(at: { x: number; y: number }): { x: number; y: number } {
    if (noGrid.current) return { x: at.x, y: at.y }
    const f = layout?.frames.find(
      (b) => b.grid && at.x >= b.x && at.x <= b.x + b.w && at.y >= b.y && at.y <= b.y + b.h
    )
    if (!f?.grid || !f.origin) return { x: at.x, y: at.y }
    const p = snapToGrid(f.grid, { x: at.x - f.origin.x, y: at.y - f.origin.y })
    return { x: p.x + f.origin.x, y: p.y + f.origin.y }
  }
  /**
   * Nell'editor: lo snap (di un componente o dello schema) dove si aggancia l'elemento spostato di
   * dx, dy, e lo spostamento che lo centra lì; null se non ce n'è
   */
  function editSnap(
    index: number,
    dx: number,
    dy: number
  ): { index: number; dx: number; dy: number } | null {
    const hd = handles[index]
    const a = hd && editing?.areas[hd.ref.area]
    if (!a) return null
    const { kind, index: k } = hd.ref
    let card: TableCard | null = null
    if (kind === 'token') card = { set: a.tokens[k]?.ref ?? '', row: 1 }
    else if (kind === 'supply') card = { set: a.supplies[k]?.card ?? '', row: 1 }
    else if (kind === 'bag') card = { set: '@bag', row: 1 }
    else if (kind === 'item') {
      const it = a.setup.items[k]
      if (it?.kind !== 'card' && it?.kind !== 'deck') return null
      const m = /^([^/?]+)(?:\/(\d+))?/.exec(it.card)
      card = { set: decodeURIComponent(m?.[1] ?? ''), row: Number(m?.[2] ?? 1) }
    }
    if (!card) return null
    if (card.set.startsWith('@')) card.set = card.set.split(':')[0]
    const b = hd.box
    const cx = b.x + b.w / 2 + dx
    const cy = b.y + b.h / 2 + dy
    const same = (o: { x: number; y: number; w: number; h: number }): boolean =>
      Math.abs(o.x - b.x) < 0.5 &&
      Math.abs(o.y - b.y) < 0.5 &&
      Math.abs(o.w - b.w) < 0.5 &&
      Math.abs(o.h - b.h) < 0.5
    let best = -1
    allTargets.forEach((c, i) => {
      if (!c.snap || cx < c.x || cx > c.x + c.w || cy < c.y || cy > c.y + c.h) return
      // non su sé stesso: i propri snap point o la propria zona
      if (same(c.owner ?? c)) return
      if (!accepts(c.rule, card, tagTable.get(`${card.set}/${card.row}`))) return
      if (best < 0 || c.w * c.h < allTargets[best].w * allTargets[best].h) best = i
    })
    if (best < 0) return null
    const t = allTargets[best]
    return { index: best, dx: dx + t.cx - cx, dy: dy + t.cy - cy }
  }
  const hot = ((): { index: number; ok: boolean } | null => {
    const g = gesture
    if (g?.kind === 'edit' && g.index >= 0 && !g.cell) {
      const sn = editSnap(g.index, g.x - g.sx, g.y - g.sy)
      return sn ? { index: sn.index, ok: true } : null
    }
    if (g?.kind !== 'drag' || !g.moved || g.ids.length !== 1 || !state) return null
    const p = pieceById(state, g.id)
    return p ? targetAt(g.x, g.y, topCard(p)) : null
  })()
  const anyNotes = (layout?.layers ?? []).some((l) => hasNotes(l.setup))
  /** La pila dove tornerebbe la carta trascinata */
  const stackHot =
    gesture?.kind === 'drag' && gesture.moved && gesture.ids.length === 1
      ? (stackOnto(gesture.id, gesture.x, gesture.y, gesture.moving)?.id ?? null)
      : null

  // durante il trascinamento gli oggetti che si spostano stanno sopra a tutto
  const drawOrder = useMemo(() => {
    if (!state) return []
    // i segnalini nascosti (`counter … hidden`) si vedono solo mentre si prepara il tavolo
    const onTable = state.pieces.filter(
      (p) => !p.zone && !inCovered(p) && !inHiddenZone(p) && (!p.hidden || !!editing)
    )
    if (gesture?.kind !== 'drag' || !gesture.moved) return onTable
    const moving = new Set(gesture.moving)
    return [...onTable.filter((p) => !moving.has(p.id)), ...onTable.filter((p) => moving.has(p.id))]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, gesture, covered, editing, hiddenBoxes])
  /** I punti dei componenti (righe `card score`) nello stato mostrato */
  const points = useMemo(
    () => (state ? pointsOf(state) : new Map<string, CardPoints>()),
    [state, pointsOf]
  )
  /** I numerini dei punti sui componenti (Vista), spenti all'inizio */
  const [showPoints, setShowPoints] = useState(
    () => localStorage.getItem('stella.tableCardPoints') === '1'
  )
  useEffect(
    () => localStorage.setItem('stella.tableCardPoints', showPoints ? '1' : '0'),
    [showPoints]
  )
  /** I testi scritti sulle carte, per carta (chiave `card:<id>:<casella>`) */
  const cardWrites = useMemo(() => {
    const out = new Map<string, Record<string, string>>()
    for (const [key, text] of Object.entries(state?.writes ?? {})) {
      if (!key.startsWith('card:')) continue
      const id = key.split(':')[1]
      out.set(id, { ...out.get(id), [key]: text })
    }
    return out
  }, [state?.writes])
  const [peekOther, setPeekOther] = useState<{ id: string; faceUp: boolean } | null>(null)
  const otherPiece = state && peekOther ? pieceById(state, peekOther.id) : undefined
  // l'anteprima segue il puntatore quando si ferma su un pezzo: passandoci sopra non ridisegna ogni
  // carta incontrata (un tabellone pieno di testi costa decine di millisecondi)
  const [restHover, setRestHover] = useState<string | null>(null)
  useEffect(() => {
    const timer = setTimeout(() => setRestHover(hovered), hovered ? 120 : 60)
    return () => clearTimeout(timer)
  }, [hovered])
  const peek = otherPiece
    ? { ...otherPiece, faceUp: peekOther!.faceUp }
    : state
      ? (pieceById(state, restHover ?? '') ?? chosen[0] ?? null)
      : null
  // Maiusc svela la faccia nascosta di ogni pezzo, sul tavolo o nella propria mano, ma non delle
  // carte in mano agli altri né di ciò che sta in un'area coperta; l'osservatore non sbircia
  const peekFlip =
    flipPeek &&
    !otherPiece &&
    !!peek &&
    (role === 'admin' ||
      (player !== null &&
        (!peek.zone || peek.zone.startsWith(`hand:${player}:`)) &&
        !inCovered(peek)))
  // guardare la faccia nascosta di una carta coperta resta nel registro: niente sbirciate di nascosto
  const peekedId = peekFlip && peek && !genericOf(topCard(peek)) ? peek.id : null
  useEffect(() => {
    if (peekedId) act({ type: 'peek', id: peekedId })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peekedId])
  // l'occhio sulle carte guardate: mentre si guarda e per qualche secondo dopo
  const [peeked, setPeeked] = useState<{ ids: [string, string][]; n: number }>({ ids: [], n: 0 })
  useEffect(() => {
    const fresh = actions.filter((a) => a.type === 'peek' && a.n > peeked.n)
    if (!fresh.length) return
    const n = actions[actions.length - 1].n
    const start = setTimeout(
      () =>
        setPeeked({
          ids: fresh.map((a) => [(a as { id: string }).id, a.by ?? ''] as [string, string]),
          n
        }),
      0
    )
    const timer = setTimeout(() => setPeeked((r) => ({ ids: [], n: r.n })), 3000)
    return () => {
      clearTimeout(start)
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actions])
  /** Chi guarda: il nome e il colore del posto (grigio per chi non ha un posto) */
  const peeker = (name: string): Peeker => {
    const k = Array.from({ length: players }, (_, n) => n).find((n) => seatName(n) === name)
    return { name, color: k === undefined ? '#5b5b63' : seatColor(k) }
  }
  const eyes = new Map<string, Peeker>([
    ...peeked.ids.map(([id, by]) => [id, peeker(by)] as [string, Peeker]),
    ...(peekedId
      ? [
          [
            peekedId,
            peeker(actions.findLast((a) => a.type === 'peek' && a.id === peekedId)?.by ?? you)
          ] as [string, Peeker]
        ]
      : [])
  ])
  const layers = useMemo(() => {
    const make = (which: 'background' | 'notes'): Layer[] =>
      (layout?.layers ?? []).flatMap((l) => {
        const setup = tableLayer(l.setup, which, !!editing)
        return setup.items.length
          ? [
              {
                setup,
                dx: l.dx,
                dy: l.dy,
                view: setupView(setup, sets, templates, 100000, TABLE_FONT)
              }
            ]
          : []
      })
    return { bg: make('background'), notes: make('notes') }
  }, [layout, sets, templates, editing])
  const drawLayer = (l: Layer, key: number): React.JSX.Element => (
    <g
      key={key}
      transform={`translate(${l.view.area.x + l.dx} ${l.view.area.y + l.dy})`}
      style={{ pointerEvents: 'none' }}
    >
      <SetupDiagram
        setup={l.setup}
        view={l.view}
        sets={sets}
        templates={templates}
        project={meta}
        unit={1}
        maxWidth={100000}
        width={l.view.area.w}
      />
    </g>
  )
  // l'ospite non ha la faccia nascosta: gliela manda l'host quando la guarda (e lo registra)
  const peekHidden = !!peek && guestView && peekFlip && !peek.faceUp
  const peekReal = peekHidden ? guest?.faces[peek.id] : undefined
  const peekWaiting = peekHidden && !peekReal
  const peekCard = peek ? (peekReal ?? topCard(peek)) : null
  const peekSize = peekCard ? pieceSize(peekCard, sets, templates) : null

  // le richieste degli ospiti (qui in fondo: usano undo e runChain)
  /** Le carte della mano che si stanno trascinando */
  const draggedHand = outDrag?.id
    ? outDrag.more && selected.includes(outDrag.id)
      ? selected
      : [outDrag.id]
    : []
  // tolti i posti liberi la partita riparte con meno posti: allora si inizia davvero
  const startPending = useEffectEvent((): void => {
    const pending = startAfter.current
    if (!pending || players !== pending.players || !state || actions.length) return
    startAfter.current = null
    const op = pending.op
    void runTurn({ type: 'turn', id: '', ...op })
  })
  useEffect(() => startPending(), [state, players])
  // Tab tenuto premuto col mouse sul tavolo: una freccia che vedono tutti (non è una mossa)
  const pointers = usePointers()
  const mouseAt = useRef<{ x: number; y: number } | null>(null)
  const pointedAt = useRef(0)
  const tabHeld = useRef(false)
  /** Mostra e manda la freccia dove sta il mouse, se è sul tavolo; false se non c'è */
  const point = useEffectEvent((): boolean => {
    const m = mouseAt.current
    const over =
      m &&
      panes.some((i) => {
        const r = stages.current[i]?.getBoundingClientRect()
        return r && m.x >= r.left && m.x <= r.right && m.y >= r.top && m.y <= r.bottom
      })
    if (!m || !over || !source) return false
    const now = Date.now()
    if (now - pointedAt.current < 120) return true
    pointedAt.current = now
    const at = toTable(m.x, m.y)
    const name = guest
      ? guest.you.name
      : typeof role === 'number'
        ? seatName(role)
        : t('table.admin')
    const color = guest ? guest.you.color : typeof role === 'number' ? seatColor(role) : '#e0a030'
    showPointer({ who: 'me', name, color, x: at.x, y: at.y })
    if (guest) guest.request({ kind: 'point', x: at.x, y: at.y })
    else if (hosting) window.api.tableNetPoint({ who: 'host', name, color, x: at.x, y: at.y })
    return true
  })
  useEffect(() => {
    const move = (e: PointerEvent): void => {
      mouseAt.current = { x: e.clientX, y: e.clientY }
      // con Tab tenuto la freccia segue il mouse
      if (tabHeld.current) point()
    }
    const down = (e: KeyboardEvent): void => {
      if (e.key !== 'Tab' || e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as HTMLElement | null)?.closest?.('input, select, textarea')) return
      if (!point()) return
      e.preventDefault()
      tabHeld.current = true
    }
    const up = (e: KeyboardEvent | FocusEvent): void => {
      if (e instanceof KeyboardEvent && e.key !== 'Tab') return
      tabHeld.current = false
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', up)
    }
  }, [])
  const onNet = useEffectEvent((e: NetHostEvent): void => {
    if (e.type === 'people') {
      setNetPeople(e.people)
      setSeats((prev) => seatsFrom(e.people, prev, players))
      // chi si scollega non risponde più: la sua domanda si annulla, come con Esc
      for (const a of [...guestAsks.current.values()])
        if (!e.people.some((p) => p.id === a.person && p.online)) a.done(null)
      return
    }
    if (e.type === 'faceWanted') {
      // la chiave è versione|faccia: la versione serve solo alla cache degli ospiti
      const key = e.key.slice(e.key.indexOf('|') + 1)
      setFaceJobs((jobs) => [...jobs, { id: e.id, key }])
      return
    }
    if (e.type === 'point') {
      showPointer(e.pointer)
      return
    }
    if (e.type === 'tunnel') {
      if (e.closed) {
        setHosting((h) => h && { ...h, tunnel: null, tunnelPage: null, tunnelOutdated: false })
        setNetError(t('table.net.tunnelClosed'))
      } else if (e.attempt) {
        setTunnelAttempt(e.attempt)
        if (e.slow) setTunnelSlow(true)
      }
      return
    }
    const from = { by: signature(e.from, seatName), id: e.from.id }
    const r = e.request
    if (r.kind === 'action') {
      if (r.body.type === 'feedback') {
        // ognuno risponde per il suo posto (alle domande o con la nota libera)
        if (typeof e.from.role !== 'number') return
        void runChain({ ...r.body, seat: e.from.role }, null, from)
        return
      }
      void runChain(r.body, null, from)
      // chi guarda una carta coperta (Maiusc) ne riceve la faccia, solo lui: dove può guardare
      const role = e.from.role
      const p = r.body.type === 'peek' && state ? pieceById(state, r.body.id) : undefined
      if (
        p &&
        typeof role === 'number' &&
        (!p.zone || p.zone.startsWith(`hand:${role}:`)) &&
        !coveredFrames(state!, role, { frames: layout?.frames ?? [] }).some(
          (f) => !p.zone && p.x >= f.x && p.x <= f.x + f.w && p.y >= f.y && p.y <= f.y + f.h
        )
      )
        window.api.tableNetFace(e.from.id, p.id, topCard(p))
    } else if (r.kind === 'press') {
      const auto = layout?.automations?.find((a) => a.name === r.auto)
      if (auto)
        void runChain(null, { auto, seat: r.seat, ...(r.piece ? { piece: r.piece } : {}) }, from)
    } else if (r.kind === 'undo') undo(from.by)
    else if (r.kind === 'answer') {
      // solo chi ha ricevuto la domanda risponde, e con uno dei pezzi proposti
      const a = guestAsks.current.get(r.ask)
      if (!a || a.person !== e.from.id) return
      if (!r.ok) a.done(null)
      else if (!a.ids) a.done({})
      else a.done(r.piece && a.ids.includes(r.piece) ? { piece: r.piece } : null)
    }
  })
  useEffect(() => (hosting ? window.api.onTableNet((e) => onNet(e)) : undefined), [hosting])
  /** Fine partita: sempre in vista (con i turni accanto al turno, se no nella barra in alto) */
  const endButton = source && !guest && !editing && actions.length > 0 && (
    <button
      className={`table-iconable table-btn-end${state?.turn?.ended ? ' ready' : ''}`}
      onClick={askEndTest}
      title={t('table.endTestHint')}
    >
      <TableIcon n="endTest" />
      <span className="table-btn-label">{t('table.endTestShort')}</span>
    </button>
  )
  return {
    act,
    actions,
    active,
    addBot,
    addNote,
    addToSchema,
    allTargets,
    answerSeats,
    anyNotes,
    armedCard,
    askEndTest,
    barRef,
    barStacked,
    blocksOff,
    botAnswer,
    botArrowList,
    botAsk,
    botOf,
    botPause,
    botProfiles,
    botSelect,
    buttonBlock,
    calcFields,
    canScore,
    canSearch,
    cardBad,
    cardName,
    cardNames,
    cardPreview,
    cardWrites,
    changeCtx,
    changeSchema,
    choice,
    chosen,
    chosenInHand,
    closeCode,
    closeEditor,
    closeGameMenu,
    closeTable,
    code,
    codeBad,
    codeCards,
    codeFromPrepare,
    commitWriting,
    copiedLink,
    covered,
    coveredAt,
    darkTable,
    diskBots,
    dotAt,
    doubleEmpty,
    draggedHand,
    drawLayer,
    drawOrder,
    editArea,
    editCells,
    editCtx,
    editFuture,
    editHistory,
    editOverlay,
    editPanel,
    editSaved,
    editSel,
    editSetup,
    editTarget,
    editing,
    endButton,
    ended,
    eyes,
    faceJobs,
    faceStore,
    faceUrl,
    feedbackDialog,
    firstFrame,
    fitAll,
    fitView,
    flip,
    frameButton,
    frames,
    framing,
    game,
    gameMenu,
    gameName,
    gameNotice,
    gesture,
    group,
    guest,
    guestAsks,
    guestWait,
    hand,
    handAside,
    handBand,
    handCards,
    handCount,
    handDrop,
    handH,
    handHot,
    handMulti,
    handPlace,
    handRef,
    handSide,
    handView,
    handW,
    handWrap,
    holdSeat,
    hosting,
    hot,
    initialBot,
    labelMin,
    layers,
    layout,
    loadGame,
    lock,
    log,
    logChips,
    logEntries,
    logSeatStyle,
    menuAt,
    meta,
    msgLook,
    myRotation,
    netError,
    netOpen,
    netPeople,
    netPin,
    netWhere,
    newGame,
    newSet,
    nextPick,
    noteFlash,
    noteShared,
    goal,
    setGoal,
    noteText,
    notes,
    observer,
    onHelp,
    onKeyDown,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onRenameTable,
    onSaveTable,
    online,
    openCode,
    openEditor,
    openPublic,
    otherHands,
    outDrag,
    palette,
    paneRef,
    panes,
    panesBox,
    peek,
    peekCard,
    peekFlip,
    peekSize,
    peekWaiting,
    peopleNow,
    pickFromTray,
    picking,
    picks,
    pieceMenu,
    placeGhosts,
    placing,
    playFromHand,
    player,
    players,
    pointers,
    points,
    prefsOpen,
    press,
    project,
    questions,
    raise,
    range,
    ratio,
    redo,
    redoEditor,
    refreshGames,
    remove,
    reopenAfterCode,
    replayAt,
    reservedNow,
    resumeHere,
    role,
    roleKey,
    roll,
    rolled,
    rooms,
    root,
    rotate,
    rotationStep,
    saveCode,
    saveGame,
    saveSchema,
    saved,
    savedGames,
    scoresOpen,
    search,
    searchDone,
    searching,
    seatAt,
    seatColor,
    seatHands,
    seatHolder,
    seatName,
    seats,
    selected,
    setActions,
    setBlocksOff,
    setBotAsk,
    setBotOnce,
    setBotPause,
    setCode,
    setCopiedLink,
    setDiskBots,
    setEditArea,
    setEditCells,
    setEditPanel,
    setEditSel,
    setFaceJobs,
    setFeedbackOpen,
    setFraming,
    setGameNotice,
    setHandH,
    setHandMulti,
    setHandPlace,
    setHandTab,
    setHandView,
    setHandW,
    setHovered,
    setLabelMin,
    setMenuAt,
    setMsgLook,
    setMyRotation,
    setNetOpen,
    setNewSet,
    setNextPick,
    setNoteFlash,
    setNoteShared,
    setNoteText,
    setNotes,
    setPalette,
    setPane,
    setPeekOther,
    setPlaceAt,
    setPlacing,
    setPrefsOpen,
    setRatio,
    setReplayAt,
    setRole,
    setScoresOpen,
    setSearching,
    setSeat,
    setSeatField,
    setSelected,
    setShowPoints,
    setSide,
    setSideOpen,
    setSideTab,
    setSimOpen,
    setPromoOpen,
    setSplit,
    setTemplates,
    setTray,
    setVb,
    setWizOpen,
    sets,
    setup,
    setupColors,
    sharps,
    sheet,
    showPoints,
    shuffle,
    side,
    sideOpen,
    sideTab,
    simOpen,
    promoOpen,
    simPlay,
    simCardName,
    simSave,
    size,
    source,
    sourceName,
    sources,
    spaceHeld,
    split,
    stackHot,
    stages,
    startFromHand,
    startHandBand,
    startNetGame,
    startTurns,
    startWriting,
    state,
    stopHosting,
    svgs,
    t,
    tabHot,
    tableBad,
    tableColor,
    tableRotation,
    tableSets,
    take,
    tally,
    tapMovable,
    templates,
    toBottom,
    toggleViewBar,
    touching,
    tray,
    tunnelAttempt,
    tunnelBusy,
    tunnelSlow,
    turnAct,
    undo,
    undoEditor,
    undone,
    usedData,
    variantLabel,
    variants,
    view,
    viewAs,
    viewBarClosed,
    viewBoxOf,
    viewOf,
    viewSeat,
    watching,
    what,
    wizOpen,
    writeScore,
    writing,
    zoomBy,
    zoomTo
  }
}

/** Quello che i componenti del tavolo ricevono da useTableView */
export type TableCtl = ReturnType<typeof useTableView>
