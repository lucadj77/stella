// Le scatole: sceglie uno o più set e il tipo (a incastro, fondo e coperchio, fascetta), calcola
// le fustelle sulle loro carte e le salva in un PDF a misura vera, da stampare, tagliare, piegare
// e incollare. Ogni lato è disegnato come
// un piccolo componente (una scritta, un'immagine o un componente del progetto) e poi messo sulla
// fustella; se la fustella non entra nel foglio esce in due pezzi, con la linguetta per unirli.
import { useEffect, useMemo, useRef, useState } from 'react'
import { bindRow } from '../../../shared/model/bind'
import { copiesColumn } from '../../../shared/model/copies'
import { countCards } from '../../../shared/model/overview'
import { systemOfSet } from '../../../shared/model/system'
import { isPageSet } from '../../../shared/model/template'
import { rowNames } from '../../../shared/model/openPoints'
import type { Template } from '../../../shared/model/template'
import {
  bandHeight,
  bandNet,
  hingedNet,
  lidBoxNets,
  netsLayout,
  netSvg,
  panelSize,
  sheetsHtml,
  type BoxKind,
  type BoxNet
} from '../../../shared/model/boxNets'
import {
  bookSize,
  boxContent,
  DEFAULT_PAPER,
  withBooks,
  type BookSpec,
  newBoxSpec,
  type BoxArrange,
  type BoxSpec,
  type FaceChoice,
  type SideSpec,
  type TextFormat
} from '../../../shared/model/boxSpec'
import {
  isNoted,
  resolveSide,
  SIDE_IDS,
  withSide,
  type SideContext
} from '../../../shared/model/boxSides'
import { tileGrid, tileSvg, type Tiling } from '../../../shared/model/boxTiles'
import {
  backgroundArea,
  boxLayout,
  innerSize,
  tuckBox,
  tuckBoxSvg,
  TURN as BOX_TURN,
  BOX_SHEETS,
  NOTE_ROOM,
  type BoxBackground,
  type BoxPicture,
  type BoxRect,
  type BoxSheet
} from '../../../shared/model/tuckBox'
import { imageFace, textsFace, type BoxText } from '../../../shared/model/tuckBoxFaces'
import { messageFromError, type Message } from '../../../shared/messages'
import type { LoadedProject } from '../../../shared/project'
import { Dialog } from '../editor/dialogs'
import { cardPng } from '../export/documentExport'
import { settle } from '../export/settle'
import type { SavedBox } from '../../../shared/materials'
import { useMaterials } from '../app/materials'
import { useI18n } from '../i18n/context'
import { useBindContext } from '../render/assets'
import AssetPicker from './AssetPicker'
import CardSvg from '../render/CardSvg'

/** Pixel per millimetro a 96 punti per pollice: cardPng ne ricava un PNG a 300 */
const PX_MM = 96 / 25.4

function dataUrl(png: Uint8Array): string {
  let s = ''
  for (let i = 0; i < png.length; i += 0x8000)
    s += String.fromCharCode(...png.subarray(i, i + 0x8000))
  return 'data:image/png;base64,' + btoa(s)
}

/** Un lato da disegnare fuori vista: il template, il lato e come sta sul riquadro */
interface Job {
  /** Il lato: `front`, `left`… per la scatola a incastro, `<fustella>.<lato>` per le altre */
  panel: string
  key: string
  template: Template
  side: 'front' | 'back'
  cover: boolean
  /** Il lato della scatola su cui va, il suo verso e la parte che prende */
  on: string
  turn: number
  from?: number
  to?: number
}

/** Un disegno su un foglio dell'anteprima e del PDF, in mm */
interface Placed {
  id: string
  svg: string
  x: number
  y: number
  w: number
  h: number
  /** Per la scatola divisa: 'tab' o 'edge' */
  join?: string
}

/** Carattere, corpo, grassetto e corsivo di una scritta della scatola */
function FormatRow({
  value,
  fonts,
  name,
  ink,
  onChange
}: {
  value: TextFormat
  fonts: string[]
  name: string
  /** Il colore delle scritte che non ne hanno uno proprio */
  ink: string
  onChange(v: TextFormat): void
}): React.JSX.Element {
  const { t } = useI18n()
  return (
    <span className="tuck-format" data-tuck={`format-${name}`}>
      <select
        value={value.font}
        title={t('tuck.font')}
        data-tuck={`font-${name}`}
        onChange={(e) => onChange({ ...value, font: e.target.value })}
      >
        <option value="">{t('tuck.font.default')}</option>
        {fonts.map((f) => (
          <option key={f} value={f}>
            {f}
          </option>
        ))}
      </select>
      <input
        type="number"
        min={0}
        step={1}
        title={t('tuck.textSizeHint')}
        placeholder={t('tuck.textSize.auto')}
        data-tuck={`size-${name}`}
        value={value.size || ''}
        onChange={(e) => onChange({ ...value, size: Math.max(0, Number(e.target.value) || 0) })}
      />
      <button
        type="button"
        className={value.bold ? 'tuck-toggle on' : 'tuck-toggle'}
        title={t('tuck.bold')}
        data-tuck={`bold-${name}`}
        onClick={() => onChange({ ...value, bold: !value.bold })}
      >
        <b>B</b>
      </button>
      <button
        type="button"
        className={value.italic ? 'tuck-toggle on' : 'tuck-toggle'}
        title={t('tuck.italic')}
        onClick={() => onChange({ ...value, italic: !value.italic })}
      >
        <i>I</i>
      </button>
      <input
        type="color"
        className="tuck-swatch"
        title={t('tuck.textColor')}
        data-tuck={`color-${name}`}
        value={value.color || ink}
        onChange={(e) => onChange({ ...value, color: e.target.value })}
      />
      <button
        type="button"
        className={value.outline ? 'tuck-toggle on' : 'tuck-toggle'}
        title={t('tuck.outline')}
        data-tuck={`outline-${name}`}
        onClick={() => onChange({ ...value, outline: value.outline ? '' : '#ffffff' })}
      >
        <span className="tuck-outline-mark">A</span>
      </button>
      {value.outline ? (
        <input
          type="color"
          className="tuck-swatch"
          title={t('tuck.outlineColor')}
          data-tuck={`outline-color-${name}`}
          value={value.outline}
          onChange={(e) => onChange({ ...value, outline: e.target.value })}
        />
      ) : null}
    </span>
  )
}

/** Un numero scritto in un campo: vuoto o non valido vale `fallback` */
const numberOf = (text: string, fallback: number): number => {
  const n = Number(text.replace(',', '.'))
  return text.trim() !== '' && Number.isFinite(n) && n >= 0 ? n : fallback
}

export default function TuckBoxDialog({
  project,
  initialSet,
  saved: kept,
  onClose: shut
}: {
  project: LoadedProject
  initialSet?: string
  /** Una scatola tenuta nel progetto, da riaprire */
  saved?: SavedBox
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const materials = useMaterials()
  const initial = kept?.spec
  const [name, setName] = useState(kept?.name ?? '')
  /** Il PDF è stato salvato almeno una volta: la scatola si tiene anche senza altri cambi */
  const [made, setMade] = useState(false)
  const ctx = useBindContext()
  const { sets, templates } = project
  // i set che si possono mettere nella scatola; sul davanti può andare anche una pagina
  const withRows = useMemo(() => sets.filter((s) => s.data && s.data.rows.length > 0), [sets])
  const shown = useMemo(
    () => withRows.filter((s) => !isPageSet(s, templates)),
    [withRows, templates]
  )
  const [spec, setSpec] = useState<BoxSpec>(() => {
    if (initial) return initial
    const first = shown.find((s) => s.name === initialSet)?.name ?? shown[0]?.name
    return newBoxSpec(first ? [first] : [])
  })
  const [first0] = useState(spec)
  const change = (patch: Partial<BoxSpec>): void => {
    setSpec((s) => ({ ...s, ...patch }))
    setSaved('')
  }
  const inBox = shown.filter((s) => spec.sets.includes(s.name))
  const first = inBox[0]
  const tplOf = (name: string | undefined): Template | undefined =>
    templates.find((x) => x.name === name)
  const cards = inBox.reduce(
    (sum, s) => sum + (s.data ? countCards(s.data, copiesColumn(s)) : 0),
    0
  )
  // la carta più larga e la più alta fra i set scelti; affiancate, le pile si sommano in larghezza
  const arrange: BoxArrange = spec.arrange ?? 'stack'
  const sizes = inBox.map((s) => ({
    w: tplOf(s.template)?.width ?? 0,
    h: tplOf(s.template)?.height ?? 0,
    n: s.data ? countCards(s.data, copiesColumn(s)) : 0
  }))
  const content = boxContent(sizes, arrange, spec.piles ?? 2, spec.count)
  // i regolamenti: i documenti avanzati del progetto, una riga per pagina
  const bookSets = useMemo(
    () => withRows.filter((s) => isPageSet(s, templates)),
    [withRows, templates]
  )
  const paper = spec.paper || DEFAULT_PAPER
  const bookOf = (b: BookSpec): ReturnType<typeof bookSize> | null => {
    const s = bookSets.find((x) => x.name === b.name)
    const tpl = tplOf(s?.template)
    return s?.data && tpl
      ? bookSize(tpl.width, tpl.height, s.data.rows.length, b.fold, paper)
      : null
  }
  const books = (spec.books ?? []).flatMap((b) => bookOf(b) ?? [])
  const booked = withBooks(content.cardW, content.cardH, books)
  const { cardW, cardH } = booked
  const oneW = Math.max(0, ...sizes.map((x) => x.w))
  const mixed = arrange !== 'sets' && sizes.some((x) => x.w !== oneW || x.h !== cardH)
  const [picking, setPicking] = useState<string | null>(null)
  const [sideChosen, setSideChosen] = useState('')
  const [pictures, setPictures] = useState<Record<string, BoxPicture>>({})
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState('')
  const [error, setError] = useState<Message | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const { kind, ink, color, folds, sheet, titleFormat, noteFormat } = spec

  const hasBack = (name: string | undefined): boolean => {
    const x = tplOf(withRows.find((s) => s.name === name)?.template)
    return !!x && (x.back.length > 0 || !!x.backFromFront)
  }
  const n = spec.count ?? (cards || 1)
  const shownTitle = spec.title ?? project.file.name ?? first?.name ?? ''
  const shownNote = spec.note ?? t('tuck.noteDefault', { n })
  const fonts = useMemo(
    () => [...new Set(project.fonts.map((f) => f.family))].sort((a, b) => a.localeCompare(b)),
    [project.fonts]
  )

  // conti leggeri: si rifanno a ogni disegno
  const input =
    cardW > 0 && cardH > 0
      ? {
          cardW,
          cardH,
          count: content.count,
          cardThick: spec.cardThick || 0.3,
          slack: 0,
          slackW: spec.slackW,
          slackH: spec.slackH,
          // lo spessore dei regolamenti si aggiunge a quello delle carte
          slackD: spec.slackD + booked.depth
        }
      : null
  const inner = input ? innerSize(input) : null
  const box = input && kind === 'tuck' ? tuckBox(input) : null
  const band = inner ? (spec.band ?? bandHeight(inner.H)) : 0
  const nets: BoxNet[] = !inner
    ? []
    : kind === 'lid'
      ? lidBoxNets(inner.W, inner.H, inner.D)
      : kind === 'band'
        ? [bandNet(inner.W, inner.D, band)]
        : kind === 'hinged'
          ? [hingedNet(Math.max(inner.W, inner.H), Math.min(inner.W, inner.H), inner.D)]
          : []

  // i lati, con la misura letta dritta: i fianchi si leggono lungo l'altezza della scatola
  const panels: { id: string; w: number; h: number }[] = box
    ? [
        { id: 'front', w: box.W, h: box.H },
        { id: 'back', w: box.W, h: box.H },
        { id: 'left', w: box.H, h: box.D },
        { id: 'right', w: box.H, h: box.D },
        { id: 'top', w: box.W, h: box.D },
        { id: 'bottom', w: box.W, h: box.D }
      ]
    : nets.flatMap((net) =>
        net.panels.map((panel) => ({ id: `${net.name}.${panel.key}`, ...panelSize(panel) }))
      )
  const sideCtx: SideContext = {
    firstSet: first?.name,
    firstHasBack: hasBack(first?.name),
    title: shownTitle,
    note: shownNote,
    // la scatola automontante ha il coperchio unito lungo il lato lungo
    quarter: kind === 'hinged' && !!inner && inner.H > inner.W
  }
  const sideId = SIDE_IDS[kind].includes(sideChosen) ? sideChosen : SIDE_IDS[kind][0]
  const side = resolveSide(spec, sideId, sideCtx)
  const setSide = (patch: SideSpec): void => {
    setSpec((s) => withSide(s, sideId, patch))
    setSaved('')
  }

  // i pezzi del disegno con i loro lati: dove stanno e in che verso si leggono
  const pieces: {
    piece: string
    outline: string
    w: number
    h: number
    panels: { id: string; rect: BoxRect; base: number }[]
  }[] = box
    ? [
        {
          piece: 'tuck',
          outline: box.cut,
          w: box.width,
          h: box.height,
          panels: (Object.keys(box.panels) as (keyof typeof box.panels)[]).map((id) => ({
            id: id as string,
            rect: box.panels[id],
            base: BOX_TURN[id]
          }))
        }
      ]
    : nets.map((net) => ({
        piece: net.name as string,
        outline: net.cut,
        w: net.width,
        h: net.height,
        panels: net.panels.map((q) => ({ id: `${net.name}.${q.key}`, rect: q.rect, base: q.turn }))
      }))
  // dove si stende lo sfondo, pezzo per pezzo
  const bgTurn = spec.background?.turn ?? 0
  const bgAreas: { piece: string; rect: BoxRect; clip: string }[] = []
  if (spec.background?.src)
    for (const q of pieces) {
      const area = backgroundArea(spec.background.over, q.outline, q.w, q.h, q.panels)
      if (area) bgAreas.push({ piece: q.piece, ...area })
    }
  // le figure che escono dal loro lato: stese su altri lati, su tutto il pezzo, o spostate
  const spreadAreas: { id: string; piece: string; rect: BoxRect; clip: string; base: number }[] = []
  for (const q of pieces)
    for (const own of q.panels) {
      const sd = resolveSide(spec, own.id, sideCtx)
      if (sd.picture.kind === 'none') continue
      const wide = sd.spread === 'all' || sd.spread.length > 0
      if (!wide && !sd.dx && !sd.dy) continue
      const area = backgroundArea(
        sd.spread === 'all' ? 'all' : [own.id, ...sd.spread],
        q.outline,
        q.w,
        q.h,
        q.panels
      )
      if (area) spreadAreas.push({ id: own.id, piece: q.piece, base: own.base, ...area })
    }
  const bgOf = (piece: string): BoxBackground | undefined => {
    const a = bgAreas.find((x) => x.piece === piece)
    const pic = faces[`@bg-${piece}`]?.[0]
    return a && pic ? { pic, rect: a.rect, clip: a.clip } : undefined
  }
  const spreadsOf = (piece: string): BoxBackground[] =>
    spreadAreas
      .filter((a) => a.piece === piece)
      .flatMap((a) => {
        const pic = faces[`@sp-${a.id}`]?.[0]
        const sd = resolveSide(spec, a.id, sideCtx)
        return pic
          ? [
              {
                pic: { ...pic, cover: sd.fill, free: true, dx: sd.dx, dy: sd.dy },
                rect: a.rect,
                clip: a.clip,
                base: a.base
              }
            ]
          : []
      })

  // ogni lato è uno o due piccoli template: la figura, e le scritte sopra o sulla figura
  const build = (): Job[] => {
    if (!inner) return []
    const out: Job[] = []
    for (const p of panels) {
      const s = resolveSide(spec, p.id, sideCtx)
      const turned = Math.abs(s.turn) % 180 !== 0
      const w = turned ? p.h : p.w
      const h = turned ? p.w : p.h
      if (w < 6 || h < 5) continue
      const title = s.title.trim()
      const sub = s.subtitle.trim()
      const hasPic = s.picture.kind !== 'none'
      const hasText = !!(title || sub)
      // le scritte sopra la figura prendono una fascia in alto: più alta con titolo e sottotitolo
      const above = hasPic && hasText && s.place === 'above'
      const band = above ? Math.min(0.5, Math.max(title && sub ? 0.32 : 0.22, 8 / h)) : 0
      const where = { on: p.id, turn: s.turn }
      const c = s.picture
      // una figura stesa o spostata si disegna nel riquadro di tutti i suoi lati, ritagliata
      const wideArea = spreadAreas.find((a) => a.id === p.id)
      const picOn = wideArea ? { on: `@sp-${p.id}`, turn: s.turn } : where
      const part = wideArea ? {} : above ? { from: band, to: 1 } : {}
      if (c.kind === 'image' && wideArea) {
        // l'immagine intera, alla misura del riquadro: la scala e il ritaglio li fa il disegno
        const odd = Math.abs(wideArea.base + s.turn) % 180 !== 0
        const aw = odd ? wideArea.rect.h : wideArea.rect.w
        const ah = odd ? wideArea.rect.w : wideArea.rect.h
        out.push({
          ...picOn,
          panel: `${p.id}-pic`,
          key: `wide|${aw}|${ah}|${c.src}|${s.fill}`,
          template: imageFace(aw, ah, c.src, s.fill),
          side: 'front',
          cover: true
        })
      } else if (c.kind === 'image')
        out.push({
          ...where,
          panel: `${p.id}-pic`,
          key: `image|${w}|${h}|${band}|${c.src}|${s.fill}`,
          template: imageFace(w, h * (1 - band), c.src, s.fill),
          side: 'front',
          cover: true,
          ...(above ? { from: band, to: 1 } : {})
        })
      else if (c.kind === 'card') {
        const set = withRows.find((x) => x.name === c.set)
        const tpl = tplOf(set?.template)
        const row = set?.data?.rows[c.row]
        if (set?.data && tpl && row)
          out.push({
            ...picOn,
            panel: `${p.id}-pic`,
            key: `card|${c.set}|${c.row}|${c.side}|${s.fill}`,
            template: bindRow(set.data.headers, row, tpl, templates, {
              ...ctx,
              system: { ...systemOfSet(project.file, set), number: c.row + 1 }
            }).template,
            side: c.side,
            cover: s.fill,
            ...part
          })
      }
      if (hasText) {
        const words = (text: string, f: TextFormat): BoxText | null =>
          text ? { ...f, text, color: f.color || ink } : null
        const own = spec.sides?.[p.id]
        const a = words(title, own?.titleFormat ?? (isNoted(p.id) ? noteFormat : titleFormat))
        const b = words(sub, own?.subtitleFormat ?? noteFormat)
        const th = above ? h * band : h
        out.push({
          ...where,
          panel: `${p.id}-text`,
          key: `text|${w}|${th}|${JSON.stringify([a, b])}`,
          template: textsFace(w, th, a, b),
          side: 'front',
          cover: true,
          ...(above ? { from: 0, to: band } : {})
        })
      }
    }
    // lo sfondo: un'immagine per pezzo, grande quanto la parte che copre
    for (const a of bgAreas) {
      const q = Math.abs(bgTurn) % 180 !== 0
      const w = q ? a.rect.h : a.rect.w
      const h = q ? a.rect.w : a.rect.h
      out.push({
        on: `@bg-${a.piece}`,
        turn: bgTurn,
        panel: `@bg-${a.piece}`,
        key: `bg|${w}|${h}|${spec.background?.src}`,
        template: imageFace(w, h, spec.background?.src ?? '', true),
        side: 'front',
        cover: true
      })
    }
    return out
  }
  // i template dei lati restano gli stessi finché non cambia ciò che mostrano
  const built = build()
  // il verso e la fascia fanno parte della chiave: girare un lato senza cambiare che cosa mostra
  // deve comunque rifare il suo posto sul disegno
  const jobsKey = built
    .map((j) => `${j.on}:${j.panel}:${j.key}:${j.turn}:${j.from ?? ''}:${j.to ?? ''}`)
    .join('\n')
  const [zoom, setZoom] = useState(1)
  const [held, setHeld] = useState<{ key: string; jobs: Job[] }>({ key: '', jobs: [] })
  if (held.key !== jobsKey) setHeld({ key: jobsKey, jobs: built })
  const jobs = held.key === jobsKey ? held.jobs : built

  // ogni lato è disegnato fuori vista e poi diventa un'immagine; quelli già fatti restano
  useEffect(() => {
    const root = stage.current
    if (!root || jobs.length === 0) return
    let live = true
    const timer = setTimeout(() => {
      void (async () => {
        try {
          await settle(root)
          const out: Record<string, BoxPicture> = {}
          for (const job of jobs) {
            const id = `${job.panel}:${job.key}`
            const svg = root.querySelector<SVGSVGElement>(`[data-tuck-panel="${job.panel}"] svg`)
            if (!svg) continue
            out[id] = {
              href: dataUrl(await cardPng(svg, project.fonts)),
              w: job.template.width,
              h: job.template.height,
              cover: job.cover
            }
            if (!live) return
          }
          if (live) setPictures(out)
        } catch (e) {
          if (live) setError(messageFromError(e))
        }
      })()
    }, 150)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [jobs, project.fonts])

  const ready = jobs.every((j) => pictures[`${j.panel}:${j.key}`])
  const faces: Record<string, BoxPicture[]> = {}
  for (const j of jobs) {
    const pic = pictures[`${j.panel}:${j.key}`]
    if (pic) (faces[j.on] ??= []).push({ ...pic, turn: j.turn, from: j.from, to: j.to })
  }

  /**
   * I pezzi che non entrano in un foglio, divisi in fette su più fogli: per tutti lo stesso
   * verso del foglio, quello che ne chiede meno
   */
  const tiled = (
    pieces: { id: string; svg: string; outline: string; w: number; h: number }[]
  ): { w: number; h: number; pages: Placed[][]; perRow: number; rows: number } | null => {
    if (sheet === 'fit') return null
    const [a, b] = BOX_SHEETS[sheet]
    let best: { w: number; h: number; all: Tiling[] } | null = null
    for (const [sw, sh] of [
      [a, b],
      [b, a]
    ]) {
      const all = pieces.map((p) => tileGrid(p.w, p.h, sw, sh))
      if (all.some((x) => !x)) continue
      const count = (x: Tiling[]): number => x.reduce((sum, g) => sum + g.tiles.length, 0)
      if (!best || count(all as Tiling[]) < count(best.all))
        best = { w: sw, h: sh, all: all as Tiling[] }
    }
    if (!best) return null
    const { w, h } = best
    const notes = {
      tab: (id: string) => t('tuck.mark.tab', { id }),
      edge: (id: string) => t('tuck.mark.edge', { id })
    }
    return {
      w,
      h,
      // nell'anteprima i fogli stanno come vanno rimontati: tante colonne quante le fette
      perRow: Math.max(...best.all.map((g) => g.cols)),
      rows: best.all.reduce((sum, g) => sum + g.rows, 0),
      pages: best.all.flatMap((g, i) =>
        g.tiles.map((tile) => [
          {
            id: `${pieces[i].id}-${tile.col}-${tile.row}`,
            svg: tileSvg(
              pieces[i].svg,
              pieces[i].outline,
              tile,
              `tile-${i}-${tile.col}-${tile.row}`,
              notes
            ),
            // i disegni interi hanno mezzo millimetro in più per lato, le fette no
            x: (w - tile.width) / 2 + 0.5,
            y: (h - tile.height) / 2 + 0.5,
            w: tile.width,
            h: tile.height,
            join: 'tile'
          }
        ])
      )
    }
  }

  // i fogli: che cosa c'è su ognuno e dove, uguale per l'anteprima e per il PDF
  let sheets: {
    w: number
    h: number
    pages: Placed[][]
    fits: boolean
    split: boolean
    /** Diviso in fette su più fogli, con le strisce da incollare */
    tiles?: boolean
    perRow?: number
    rows?: number
  } | null = null
  if (box) {
    const layout = boxLayout(box, sheet)
    const art = {
      color,
      ink,
      // le scritte arrivano come immagini dei lati: queste valgono solo finché non sono pronte
      title: '',
      note: '',
      folds,
      faces,
      background: bgOf('tuck'),
      spreads: spreadsOf('tuck'),
      notes: {
        glue: t('tuck.mark.glue'),
        glueEdge: t('tuck.mark.glueEdge'),
        join: t('tuck.mark.join'),
        joinEdge: t('tuck.mark.joinEdge')
      }
    }
    sheets = {
      w: layout.w,
      h: layout.h,
      fits: layout.fits,
      split: layout.parts.length > 1,
      pages: layout.pages.map((page) =>
        page.map(({ part, x, y }) => ({
          id: `part-${part.x0}`,
          // il riquadro del disegno ha mezzo millimetro in più per lato
          svg: tuckBoxSvg(box, art, { w: cardW, h: cardH }, part)
            .replace(/ width="([\d.]+)mm"/, (_, v) => ` width="${Number(v) + 1}mm"`)
            .replace(/ height="([\d.]+)mm"/, (_, v) => ` height="${Number(v) + 1}mm"`),
          x,
          y,
          w: part.width + 1,
          h: part.height + 1,
          join: part.join
        }))
      )
    }
    if (!layout.fits) {
      const whole = tuckBoxSvg(box, art, { w: cardW, h: cardH })
        .replace(/ width="([\d.]+)mm"/, (_, v) => ` width="${Number(v) + 1}mm"`)
        .replace(/ height="([\d.]+)mm"/, (_, v) => ` height="${Number(v) + 1}mm"`)
      const cut = tiled([
        { id: 'box', svg: whole, outline: box.cut, w: box.width + NOTE_ROOM, h: box.height }
      ])
      if (cut) sheets = { ...cut, fits: true, split: true, tiles: true }
    }
  } else if (nets.length > 0) {
    const layout = netsLayout(nets, sheet)
    sheets = {
      w: layout.w,
      h: layout.h,
      fits: layout.fits,
      split: false,
      pages: layout.pages.map((page) =>
        page.map(({ net, x, y }) => ({
          id: nets[net].name,
          svg: netSvg(nets[net], {
            color,
            ink,
            folds,
            faces,
            background: bgOf(nets[net].name),
            spreads: spreadsOf(nets[net].name),
            glueNote: t('tuck.mark.glue'),
            pieceNote: nets.length > 1 ? t(`tuck.piece.${nets[net].name}` as 'tuck.piece.lid') : ''
          }),
          x,
          y,
          w: nets[net].width + 1,
          h: nets[net].height + (nets.length > 1 ? 7 : 1)
        }))
      )
    }
    if (!layout.fits) {
      const many = nets.length > 1
      const cut = tiled(
        nets.map((net) => ({
          id: net.name,
          svg: netSvg(net, {
            color,
            ink,
            folds,
            faces,
            background: bgOf(net.name),
            spreads: spreadsOf(net.name),
            glueNote: t('tuck.mark.glue'),
            pieceNote: many ? t(`tuck.piece.${net.name}` as 'tuck.piece.lid') : ''
          }),
          outline: net.cut,
          w: net.width,
          h: net.height + (many ? 6 : 0)
        }))
      )
      if (cut) sheets = { ...cut, fits: true, split: true, tiles: true }
    }
  }

  const save = async (): Promise<void> => {
    if (!sheets) return
    setBusy(true)
    setError(null)
    try {
      setMade(true)
      setSaved(
        await window.api.saveTuckBox(
          sheetsHtml(sheets.pages, sheets.w, sheets.h, shownTitle),
          shownTitle.trim() || spec.sets.join(' ')
        )
      )
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setBusy(false)
    }
  }

  const mm = (v: number): string => String(Math.round(v * 10) / 10)
  const flat = box
    ? [{ w: box.width, h: box.height }]
    : nets.map((net) => ({ w: net.width, h: net.height }))
  const slackField = (key: 'slackW' | 'slackH' | 'slackD', label: string): React.JSX.Element => (
    <label>
      {label}
      <input
        type="number"
        min={0}
        step={0.5}
        data-tuck={key}
        value={spec[key]}
        onChange={(e) => change({ [key]: numberOf(e.target.value, 0) })}
      />
    </label>
  )
  const sideName = (id: string): string => {
    const [piece, part] = id.includes('.') ? id.split('.') : ['', id]
    // la scatola a cartone della pizza: i suoi lati si chiamano come li vede chi la tiene chiusa
    const HINGED: Record<string, string> = {
      center: 'top',
      wallBottom: 'front',
      wallTop: 'back',
      wallLeft: 'left',
      wallRight: 'right'
    }
    const word = piece === 'hinged' ? (HINGED[part] ?? part) : part
    const name = t(`tuck.side.${word}` as 'tuck.side.front')
    return piece === 'lid' || piece === 'base'
      ? `${t(`tuck.piece.${piece}` as 'tuck.piece.lid')} · ${name}`
      : name
  }
  const sideFields = (): React.JSX.Element => {
    const value = side.picture
    const pick = (c: FaceChoice): void => setSide({ picture: c })
    const from = value.kind === 'card' ? withRows.find((s) => s.name === value.set) : undefined
    const hasText = !!(side.title.trim() || side.subtitle.trim())
    // gli altri lati dello stesso pezzo: una figura non passa da un pezzo all'altro
    const samePiece = (pieces.find((q) => q.panels.some((x) => x.id === sideId))?.panels ?? [])
      .map((x) => x.id)
      .filter((id) => id !== sideId && SIDE_IDS[kind].includes(id))
    return (
      <div className="tuck-face" data-tuck="side-fields">
        <label title={t('tuck.sideHint')}>
          {t('tuck.side')}
          <select value={sideId} data-tuck="side" onChange={(e) => setSideChosen(e.target.value)}>
            {SIDE_IDS[kind].map((id) => (
              <option key={id} value={id}>
                {sideName(id)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('tuck.picture')}
          <select
            value={value.kind}
            data-tuck="picture"
            onChange={(e) => {
              const k = e.target.value
              if (k === 'card')
                pick({ kind: 'card', set: (first ?? withRows[0]).name, row: 0, side: 'front' })
              else if (k === 'image') setPicking(sideId)
              else pick({ kind: 'none' })
            }}
          >
            <option value="card">{t('tuck.face.component')}</option>
            <option value="image">{t('tuck.face.image')}</option>
            <option value="none">{t('tuck.face.none')}</option>
          </select>
        </label>
        {value.kind === 'card' && (
          <>
            <span className="tuck-inline tuck-pick">
              <select
                value={value.set}
                title={t('tuck.face.set')}
                data-tuck="picture-set"
                onChange={(e) => pick({ kind: 'card', set: e.target.value, row: 0, side: 'front' })}
              >
                {withRows.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
              <select
                value={value.row}
                title={t('tuck.face.row')}
                data-tuck="picture-row"
                onChange={(e) => pick({ ...value, row: Number(e.target.value) })}
              >
                {(from ? rowNames(from, templates) : []).map((name, i) => (
                  <option key={i} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </span>
            {hasBack(value.set) && (
              <select
                value={value.side}
                data-tuck="picture-side"
                onChange={(e) => pick({ ...value, side: e.target.value as 'front' | 'back' })}
              >
                <option value="front">{t('tuck.face.sideFront')}</option>
                <option value="back">{t('tuck.face.sideBack')}</option>
              </select>
            )}
          </>
        )}
        {value.kind === 'image' && (
          <span className="tuck-inline tuck-pick">
            <span className="tuck-image-name" title={value.src}>
              {value.src}
            </span>
            <button className="link-button" onClick={() => setPicking(sideId)}>
              {t('tuck.face.change')}
            </button>
          </span>
        )}
        {value.kind !== 'none' && (
          <label className="tuck-check" title={t('tuck.fillHint')}>
            <input
              type="checkbox"
              checked={side.fill}
              data-tuck="picture-fill"
              onChange={(e) => setSide({ fill: e.target.checked })}
            />
            {t('tuck.fill')}
          </label>
        )}
        {value.kind !== 'none' && (
          <>
            <label title={t('tuck.spreadHint')}>
              {t('tuck.spread')}
              <select
                value={side.spread === 'all' ? 'all' : side.spread.length ? 'sides' : 'own'}
                data-tuck="spread"
                onChange={(e) => {
                  const v = e.target.value
                  setSide({
                    spread: v === 'all' ? 'all' : v === 'sides' ? samePiece.slice(0, 1) : []
                  })
                }}
              >
                <option value="own">{t('tuck.spread.own')}</option>
                <option value="sides">{t('tuck.spread.sides')}</option>
                <option value="all">{t('tuck.spread.all')}</option>
              </select>
            </label>
            {side.spread !== 'all' && side.spread.length > 0 && (
              <div className="tuck-sets" data-tuck="spread-sides">
                {samePiece.map((id) => {
                  const list = side.spread as string[]
                  return (
                    <label key={id} className="tuck-check">
                      <input
                        type="checkbox"
                        checked={list.includes(id)}
                        data-tuck-spread-side={id}
                        onChange={(e) =>
                          setSide({
                            spread: e.target.checked ? [...list, id] : list.filter((x) => x !== id)
                          })
                        }
                      />
                      {sideName(id)}
                    </label>
                  )
                })}
              </div>
            )}
            <span className="tuck-label" title={t('tuck.offsetHint')}>
              {t('tuck.offset')}
            </span>
            <span className="tuck-inline">
              <label>
                {t('tuck.offset.x')}
                <input
                  type="number"
                  step={0.5}
                  value={side.dx}
                  data-tuck="offset-x"
                  onChange={(e) => setSide({ dx: Number(e.target.value) || 0 })}
                />
              </label>
              <label>
                {t('tuck.offset.y')}
                <input
                  type="number"
                  step={0.5}
                  value={side.dy}
                  data-tuck="offset-y"
                  onChange={(e) => setSide({ dy: Number(e.target.value) || 0 })}
                />
              </label>
            </span>
          </>
        )}
        <label>
          {t('tuck.sideTitle')}
          <input
            value={side.title}
            data-tuck="side-title"
            onChange={(e) => setSide({ title: e.target.value })}
          />
          <FormatRow
            value={
              spec.sides?.[sideId]?.titleFormat ?? (isNoted(sideId) ? noteFormat : titleFormat)
            }
            fonts={fonts}
            ink={ink}
            name="sideTitle"
            onChange={(v) => setSide({ titleFormat: v })}
          />
        </label>
        <label>
          {t('tuck.sideSubtitle')}
          <input
            value={side.subtitle}
            data-tuck="side-subtitle"
            onChange={(e) => setSide({ subtitle: e.target.value })}
          />
          <FormatRow
            value={spec.sides?.[sideId]?.subtitleFormat ?? noteFormat}
            fonts={fonts}
            ink={ink}
            name="sideSubtitle"
            onChange={(v) => setSide({ subtitleFormat: v })}
          />
        </label>
        {value.kind !== 'none' && hasText && (
          <label>
            {t('tuck.place')}
            <select
              value={side.place}
              data-tuck="place"
              onChange={(e) => setSide({ place: e.target.value as 'above' | 'over' })}
            >
              <option value="above">{t('tuck.place.above')}</option>
              <option value="over">{t('tuck.place.over')}</option>
            </select>
          </label>
        )}
        <label title={t('tuck.turnHint')}>
          {t('tuck.turn')}
          <select
            value={side.turn}
            data-tuck="turn"
            onChange={(e) => setSide({ turn: Number(e.target.value) })}
          >
            <option value={0}>{t('tuck.turn.0')}</option>
            <option value={90}>{t('tuck.turn.90')}</option>
            <option value={180}>{t('tuck.turn.180')}</option>
            <option value={270}>{t('tuck.turn.270')}</option>
          </select>
        </label>
      </div>
    )
  }

  const defaultName = shownTitle.trim() || t('tuck.title')
  // chiudendo, la scatola resta nel progetto: quella riaperta sempre, una nuova se è stata toccata
  const onClose = (): void => {
    if (materials && shown.length > 0 && (kept || made || spec !== first0 || name.trim()))
      materials.keepBox(kept?.name ?? null, name.trim() || defaultName, spec)
    shut()
  }

  return (
    <Dialog title={t('tuck.title')} onClose={onClose} className="tuck-dialog">
      {shown.length === 0 ? (
        <p className="muted">{t('tuck.noSets')}</p>
      ) : (
        <div className="tuck-body">
          <div className="tuck-side">
            <label title={t('materials.nameHint')}>
              {t('materials.name')}
              <input
                type="text"
                value={name}
                placeholder={defaultName}
                data-tuck="name"
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              {t('tuck.kind')}
              <select
                value={kind}
                data-tuck="kind"
                onChange={(e) => change({ kind: e.target.value as BoxKind })}
              >
                <option value="tuck">{t('tuck.kind.tuck')}</option>
                <option value="lid">{t('tuck.kind.lid')}</option>
                <option value="hinged">{t('tuck.kind.hinged')}</option>
                <option value="band">{t('tuck.kind.band')}</option>
              </select>
            </label>
            <div className="tuck-sets" data-tuck="sets">
              <span>{t('tuck.set')}</span>
              {shown.map((s) => (
                <label key={s.name} className="tuck-check">
                  <input
                    type="checkbox"
                    checked={spec.sets.includes(s.name)}
                    data-tuck-set={s.name}
                    onChange={(e) =>
                      change({
                        sets: e.target.checked
                          ? [...spec.sets, s.name]
                          : spec.sets.filter((x) => x !== s.name),
                        count: null
                      })
                    }
                  />
                  {s.name}
                  <span className="muted">{s.data ? countCards(s.data, copiesColumn(s)) : 0}</span>
                </label>
              ))}
              {mixed && (
                <span className="muted tuck-mixed" data-tuck="mixed">
                  {t('tuck.mixed', { w: mm(oneW), h: mm(content.cardH) })}
                </span>
              )}
            </div>
            {bookSets.length > 0 && (
              <div className="tuck-sets" data-tuck="books" title={t('tuck.booksHint')}>
                <span>{t('tuck.books')}</span>
                {bookSets.map((s) => {
                  const own = spec.books?.find((b) => b.name === s.name)
                  const size = own ? bookOf(own) : null
                  const others = (spec.books ?? []).filter((b) => b.name !== s.name)
                  return (
                    <div key={s.name} className="tuck-book">
                      <label className="tuck-check">
                        <input
                          type="checkbox"
                          checked={!!own}
                          data-tuck-book={s.name}
                          onChange={(e) =>
                            change({
                              books: e.target.checked
                                ? [...others, { name: s.name, fold: 0 }]
                                : others
                            })
                          }
                        />
                        {s.name}
                        <span className="muted">{s.data?.rows.length ?? 0}</span>
                      </label>
                      {own && (
                        <>
                          <select
                            value={own.fold}
                            data-tuck-fold={s.name}
                            aria-label={t('tuck.book.fold')}
                            onChange={(e) =>
                              change({
                                books: (spec.books ?? []).map((b) =>
                                  b.name === s.name
                                    ? { ...b, fold: Number(e.target.value) as BookSpec['fold'] }
                                    : b
                                )
                              })
                            }
                          >
                            <option value={0}>{t('tuck.book.fold.0')}</option>
                            <option value={1}>{t('tuck.book.fold.1')}</option>
                            <option value={2}>{t('tuck.book.fold.2')}</option>
                          </select>
                          {size && (
                            <span className="muted tuck-mixed" data-tuck-book-size={s.name}>
                              {t('tuck.book.size', {
                                w: mm(size.short),
                                h: mm(size.long),
                                t: mm(size.thick)
                              })}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  )
                })}
                {books.length > 0 && (
                  <label>
                    {t('tuck.paper')}
                    <input
                      type="number"
                      min={0.03}
                      step={0.01}
                      value={paper}
                      data-tuck="paper"
                      onChange={(e) => change({ paper: Number(e.target.value) || DEFAULT_PAPER })}
                    />
                  </label>
                )}
              </div>
            )}
            <label title={t('tuck.countHint')}>
              {t('tuck.count')}
              <input
                type="number"
                min={1}
                data-tuck="count"
                value={spec.count ?? ''}
                placeholder={String(cards)}
                onChange={(e) =>
                  change({
                    count:
                      e.target.value.trim() === ''
                        ? null
                        : Math.max(1, Math.round(numberOf(e.target.value, 1)))
                  })
                }
              />
            </label>
            <label title={t('tuck.arrangeHint')}>
              {t('tuck.arrange')}
              <span className="tuck-inline">
                <select
                  value={arrange}
                  data-tuck="arrange"
                  onChange={(e) => change({ arrange: e.target.value as BoxArrange })}
                >
                  <option value="stack">{t('tuck.arrange.stack')}</option>
                  {inBox.length > 1 && <option value="sets">{t('tuck.arrange.sets')}</option>}
                  <option value="piles">{t('tuck.arrange.piles')}</option>
                </select>
                {arrange === 'piles' && (
                  <input
                    type="number"
                    min={2}
                    step={1}
                    title={t('tuck.piles')}
                    data-tuck="piles"
                    value={spec.piles ?? 2}
                    onChange={(e) =>
                      change({ piles: Math.max(2, Math.round(numberOf(e.target.value, 2))) })
                    }
                  />
                )}
              </span>
            </label>
            <label title={t('tuck.thickHint')}>
              {t('tuck.thick')}
              <span className="tuck-inline">
                <input
                  type="number"
                  min={0.05}
                  step={0.05}
                  data-tuck="thick"
                  value={spec.cardThick}
                  onChange={(e) => change({ cardThick: numberOf(e.target.value, 0) })}
                />
                <button className="link-button" onClick={() => change({ cardThick: 0.3 })}>
                  {t('tuck.thick.plain')}
                </button>
                <button className="link-button" onClick={() => change({ cardThick: 0.6 })}>
                  {t('tuck.thick.sleeved')}
                </button>
              </span>
            </label>
            <div className="tuck-slack" title={t('tuck.slackHint')}>
              <span>{t('tuck.slack')}</span>
              <span className="tuck-three">
                {slackField('slackW', t('tuck.slack.w'))}
                {slackField('slackH', t('tuck.slack.h'))}
                {slackField('slackD', t('tuck.slack.d'))}
              </span>
            </div>
            {kind === 'band' && inner && (
              <label title={t('tuck.bandHint')}>
                {t('tuck.band')}
                <input
                  type="number"
                  min={8}
                  step={1}
                  data-tuck="band"
                  value={spec.band ?? ''}
                  placeholder={String(bandHeight(inner.H))}
                  onChange={(e) =>
                    change({
                      band:
                        e.target.value.trim() === ''
                          ? null
                          : Math.max(8, numberOf(e.target.value, 8))
                    })
                  }
                />
              </label>
            )}
            <label title={t('tuck.titleHint')}>
              {t('tuck.titleText')}
              <input
                value={shownTitle}
                data-tuck="title"
                onChange={(e) => change({ title: e.target.value })}
              />
              <FormatRow
                value={titleFormat}
                fonts={fonts}
                ink={ink}
                name="title"
                onChange={(v) => change({ titleFormat: v })}
              />
            </label>
            <label title={t('tuck.noteHint')}>
              {t(kind === 'band' ? 'tuck.noteBand' : 'tuck.note')}
              <input value={shownNote} onChange={(e) => change({ note: e.target.value })} />
              <FormatRow
                value={noteFormat}
                fonts={fonts}
                ink={ink}
                name="note"
                onChange={(v) => change({ noteFormat: v })}
              />
            </label>
            {sideFields()}
            {spec.background && (
              <div className="tuck-face" data-tuck="background" title={t('tuck.bgHint')}>
                <span className="tuck-bg-head">
                  {t('tuck.bg')}
                  <button type="button" data-tuck="bg-choose" onClick={() => setPicking('@bg')}>
                    {t('tuck.bg.choose')}
                  </button>
                  {spec.background && (
                    <button
                      type="button"
                      data-tuck="bg-remove"
                      onClick={() => change({ background: undefined })}
                    >
                      {t('tuck.bg.remove')}
                    </button>
                  )}
                </span>
                {spec.background && (
                  <>
                    <span className="tuck-image-name" title={spec.background.src}>
                      {spec.background.src.split('/').pop()}
                    </span>
                    <label>
                      {t('tuck.bg.over')}
                      <select
                        value={spec.background.over === 'all' ? 'all' : 'sides'}
                        data-tuck="bg-over"
                        onChange={(e) =>
                          change({
                            background: {
                              ...spec.background!,
                              over: e.target.value === 'all' ? 'all' : [sideId]
                            }
                          })
                        }
                      >
                        <option value="all">{t('tuck.bg.all')}</option>
                        <option value="sides">{t('tuck.bg.sides')}</option>
                      </select>
                    </label>
                    {spec.background.over !== 'all' && (
                      <div className="tuck-sets" data-tuck="bg-sides">
                        {SIDE_IDS[kind].map((id) => {
                          const list = spec.background!.over as string[]
                          return (
                            <label key={id} className="tuck-check">
                              <input
                                type="checkbox"
                                checked={list.includes(id)}
                                data-tuck-bg-side={id}
                                onChange={(e) =>
                                  change({
                                    background: {
                                      ...spec.background!,
                                      over: e.target.checked
                                        ? [...list, id]
                                        : list.filter((x) => x !== id)
                                    }
                                  })
                                }
                              />
                              {sideName(id)}
                            </label>
                          )
                        })}
                      </div>
                    )}
                    <label>
                      {t('tuck.turn')}
                      <select
                        value={spec.background.turn ?? 0}
                        data-tuck="bg-turn"
                        onChange={(e) =>
                          change({
                            background: { ...spec.background!, turn: Number(e.target.value) }
                          })
                        }
                      >
                        <option value={0}>{t('tuck.turn.0')}</option>
                        <option value={90}>{t('tuck.turn.90')}</option>
                        <option value={180}>{t('tuck.turn.180')}</option>
                        <option value={270}>{t('tuck.turn.270')}</option>
                      </select>
                    </label>
                  </>
                )}
              </div>
            )}
            <span className="tuck-inline">
              <label className="tuck-color">
                {t('tuck.color')}
                <input
                  type="color"
                  value={color}
                  onChange={(e) => change({ color: e.target.value })}
                />
              </label>
            </span>
            <label>
              {t('tuck.sheet')}
              <select
                value={sheet}
                data-tuck="sheet"
                onChange={(e) => change({ sheet: e.target.value as BoxSheet })}
              >
                <option value="a4">A4</option>
                <option value="letter">Letter</option>
                <option value="a3">A3</option>
                <option value="fit">{t('tuck.sheet.fit')}</option>
              </select>
            </label>
            <label className="tuck-check" title={t('tuck.foldsHint')}>
              <input
                type="checkbox"
                checked={folds}
                onChange={(e) => change({ folds: e.target.checked })}
              />
              {t('tuck.folds')}
            </label>
          </div>
          <div className="tuck-main">
            {!inner && <p className="muted">{t('tuck.pickSet')}</p>}
            {inner && sheets && (
              <>
                <p className="tuck-size" data-tuck="size">
                  {t('tuck.size', { w: mm(inner.W), h: mm(inner.H), d: mm(inner.D) })} ·{' '}
                  {flat.map((f) => t('tuck.flat', { w: mm(f.w), h: mm(f.h) })).join(' + ')}
                </p>
                {!sheets.fits ? (
                  <p className="playtest-bad" data-tuck="toolarge">
                    {t(kind === 'tuck' ? 'tuck.tooLarge' : 'tuck.tooLargeNet')}
                  </p>
                ) : sheets.tiles ? (
                  <p className="tuck-split" data-tuck="tiles">
                    {t('tuck.tiles', { n: sheets.pages.length })}
                  </p>
                ) : sheets.split ? (
                  <p className="tuck-split" data-tuck="split">
                    {t('tuck.split', { n: sheets.pages.length })}
                  </p>
                ) : null}
                <div className="proto-zoom-bar">
                  <button
                    type="button"
                    title={t('proto.zoom.out')}
                    data-tuck="zoom-out"
                    disabled={zoom <= 1}
                    onClick={() => setZoom((z) => Math.max(1, z / 1.5))}
                  >
                    −
                  </button>
                  <button type="button" data-tuck="zoom-fit" onClick={() => setZoom(1)}>
                    {Math.round(zoom * 100)}%
                  </button>
                  <button
                    type="button"
                    title={t('proto.zoom.in')}
                    data-tuck="zoom-in"
                    disabled={zoom >= 8}
                    onClick={() => setZoom((z) => Math.min(8, z * 1.5))}
                  >
                    +
                  </button>
                </div>
                <div
                  className="tuck-sheets"
                  data-tuck="preview"
                  data-ready={ready ? 'yes' : 'no'}
                  data-pages={sheets.pages.length}
                  onWheel={(e) => {
                    // con ⌘ o Ctrl la rotella ingrandisce
                    if (!e.ctrlKey && !e.metaKey) return
                    setZoom((z) => Math.min(8, Math.max(1, z * (e.deltaY < 0 ? 1.2 : 1 / 1.2))))
                  }}
                >
                  {/* larga quanto il riquadro prima dell'ingrandimento: così i fogli crescono davvero */}
                  <div className="tuck-sheets-in" style={{ zoom, width: `${zoom * 100}%` }}>
                    {sheets.pages.map((page, i) => (
                      <div
                        key={i}
                        className="tuck-sheet"
                        style={{
                          aspectRatio: `${sheets.w} / ${sheets.h}`,
                          flex: 'none',
                          height: 'auto',
                          // una riga alta quanto l'anteprima; i fogli di un pezzo a fette stanno
                          // in righe e colonne come vanno rimontati, due righe in vista
                          width: `min(${Math.floor(100 / (sheets.perRow ?? Math.min(4, sheets.pages.length))) - 1}%, calc((min(100vh - 350px, 620px) - 26px) * ${(sheets.w / sheets.h / Math.min(2, sheets.rows ?? 1)).toFixed(4)}))`
                        }}
                      >
                        {page.map((it) => (
                          <div
                            key={it.id}
                            className="tuck-part"
                            data-tuck-part={it.join ?? it.id}
                            style={{
                              left: `${((it.x - 0.5) / sheets.w) * 100}%`,
                              top: `${((it.y - 0.5) / sheets.h) * 100}%`,
                              width: `${(it.w / sheets.w) * 100}%`,
                              height: `${(it.h / sheets.h) * 100}%`
                            }}
                            dangerouslySetInnerHTML={{ __html: it.svg }}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
                <p className="muted tuck-how">
                  {t(
                    sheets.tiles
                      ? 'tuck.howTiles'
                      : kind === 'lid'
                        ? 'tuck.howLid'
                        : kind === 'band'
                          ? 'tuck.howBand'
                          : kind === 'hinged'
                            ? 'tuck.howHinged'
                            : sheets.split
                              ? 'tuck.howSplit'
                              : 'tuck.how'
                  )}
                </p>
              </>
            )}
            <div className="tuck-out">
              <span className="tuck-status">
                {error ? (
                  <span className="playtest-bad">✗ {t(error)}</span>
                ) : saved ? (
                  <span data-tuck="saved">
                    {t('tuck.saved', { file: saved })}{' '}
                    <button
                      className="link-button"
                      onClick={() => void window.api.showFolder(saved)}
                    >
                      {t('promo.show')}
                    </button>
                  </span>
                ) : null}
              </span>
              <button
                className="primary"
                data-tuck="save"
                disabled={busy || !sheets?.fits || !ready}
                onClick={() => void save()}
              >
                {t('tuck.save')}
              </button>
            </div>
          </div>
          {/* ogni lato a misura vera e fuori vista: da qui le immagini della fustella */}
          <div className="tuck-stage" ref={stage} aria-hidden>
            {jobs.map((job) => (
              <span key={job.panel} data-tuck-panel={job.panel}>
                <CardSvg
                  key={job.key}
                  template={job.template}
                  scale={PX_MM}
                  guides={false}
                  side={job.side}
                />
              </span>
            ))}
          </div>
          {picking && (
            <AssetPicker
              value={(() => {
                if (picking === '@bg') return spec.background?.src ?? ''
                const c = resolveSide(spec, picking, sideCtx).picture
                return c.kind === 'image' ? c.src : ''
              })()}
              onPick={(src) => {
                setSpec((x) =>
                  picking === '@bg'
                    ? { ...x, background: { over: 'all', ...x.background, src } }
                    : withSide(x, picking, { picture: { kind: 'image', src } })
                )
                setSaved('')
                setPicking(null)
              }}
              onClose={() => setPicking(null)}
            />
          )}
        </div>
      )}
    </Dialog>
  )
}
