// Le scatole: sceglie uno o più set e il tipo (a incastro, fondo e coperchio, fascetta), calcola
// le fustelle sulle loro carte e le salva in un PDF a misura vera, da stampare, tagliare, piegare
// e incollare. La grafica è un template del progetto grande quanto la fustella stesa, disegnato
// nell'editor dei template; qui si decide solo la scatola (tipo, contenuto, misure, foglio).
import { useEffect, useMemo, useRef, useState } from 'react'
import { bindRow } from '../../../shared/model/bind'
import { copiesColumn } from '../../../shared/model/copies'
import { countCards } from '../../../shared/model/overview'
import { isPageSet } from '../../../shared/model/template'
import type { Template } from '../../../shared/model/template'
import {
  bandHeight,
  bandNet,
  hingedNet,
  lidBoxNets,
  netsLayout,
  netSvg,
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
  type BoxSpec
} from '../../../shared/model/boxSpec'
import type { SideContext } from '../../../shared/model/boxSides'
import {
  artName,
  artTemplate,
  fitArt,
  netOf,
  seedLayers,
  STOCK_LAYER,
  type ArtPiece
} from '../../../shared/model/boxArt'
import { tileGrid, tileSvg, type Tiling } from '../../../shared/model/boxTiles'
import {
  boxLayout,
  innerSize,
  tuckBox,
  tuckBoxSvg,
  TURN as BOX_TURN,
  BOX_SHEETS,
  NOTE_ROOM,
  type BoxBackground,
  type BoxPicture,
  type BoxSheet
} from '../../../shared/model/tuckBox'
import { messageFromError, type Message } from '../../../shared/messages'
import type { LoadedProject } from '../../../shared/project'
import { Dialog } from '../editor/dialogs'
import { cardPng } from '../export/documentExport'
import { settle } from '../export/settle'
import type { SavedBox } from '../../../shared/materials'
import { useMaterials } from '../app/materials'
import { useI18n } from '../i18n/context'
import { useBindContext } from '../render/assets'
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
  /** La sola figura girata ancora */
  spin?: number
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
/** Un numero per ogni versione della grafica: quando cambia, l'immagine si rifà */
const artIds = new WeakMap<Template, number>()
let artCount = 0
const idOf = (tpl: Template): number => {
  if (!artIds.has(tpl)) artIds.set(tpl, ++artCount)
  return artIds.get(tpl)!
}

/** Un gruppo di proprietà nel pannello, con il suo titolo: si chiude e si riapre */
function Group({
  name,
  title,
  children
}: {
  name: string
  title: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <details className="tuck-group" data-tuck-group={name} open>
      <summary>{title}</summary>
      <div className="tuck-group-body">{children}</div>
    </details>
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
  const ctx = useBindContext()
  const initial = kept?.spec
  const [name, setName] = useState(kept?.name ?? '')
  /** Il PDF è stato salvato almeno una volta: la scatola si tiene anche senza altri cambi */
  const [made, setMade] = useState(false)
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

  const sideCtx: SideContext = {
    firstSet: first?.name,
    firstHasBack: hasBack(first?.name),
    title: shownTitle,
    note: shownNote,
    // la scatola automontante ha il coperchio unito lungo il lato lungo
    quarter: kind === 'hinged' && !!inner && inner.H > inner.W
  }
  // i pezzi della fustella con i loro lati: dove stanno e in che verso si leggono
  const pieces: ArtPiece[] = box
    ? [
        {
          piece: 'tuck',
          cut: box.cut,
          width: box.width,
          height: box.height,
          folds: box.folds,
          panels: (Object.keys(box.panels) as (keyof typeof box.panels)[]).map((id) => ({
            id: id as string,
            rect: box.panels[id],
            base: BOX_TURN[id]
          }))
        }
      ]
    : nets.map((net) => ({
        piece: net.name as string,
        cut: net.cut,
        width: net.width,
        height: net.height,
        folds: net.folds,
        panels: net.panels.map((q) => ({ id: `${net.name}.${q.key}`, rect: q.rect, base: q.turn }))
      }))
  // la grafica: il template disegnato nell'editor, adattato alla fustella di adesso; finché non
  // c'è, i livelli di partenza (la prima carta davanti, il titolo sui fianchi)
  const boxName = name.trim() || shownTitle.trim() || t('tuck.title')
  const stored = spec.art ? templates.find((x) => x.name === spec.art) : undefined
  const artKey = inner
    ? JSON.stringify([
        netOf(pieces, ''),
        color,
        stored
          ? null
          : [spec.sides, spec.front, spec.back, spec.fill, ink, titleFormat, noteFormat, sideCtx]
      ])
    : ''
  const [artHeld, setArtHeld] = useState<{
    key: string
    stored?: Template
    art: Template | null
  }>({ key: '', art: null })
  let art = artHeld.art
  if (artHeld.key !== artKey || artHeld.stored !== stored) {
    if (!inner) art = null
    else if (stored) {
      const fitted = fitArt(stored, pieces, boxName)
      // il colore del cartoncino è il livello in fondo
      const stock = fitted.front.find((l) => l.name === STOCK_LAYER)
      art =
        stock && stock.type === 'shape' && stock.fill !== (color || '#ffffff')
          ? {
              ...fitted,
              front: fitted.front.map((l) =>
                l === stock ? { ...stock, fill: color || '#ffffff' } : l
              )
            }
          : fitted
    } else
      art = artTemplate(
        spec.art ?? boxName,
        pieces,
        boxName,
        color,
        seedLayers(spec, netOf(pieces, boxName), sideCtx)
      )
    setArtHeld({ key: artKey, stored, art })
  }
  // legata come una carta senza dati: così i componenti richiamati (card:Set/3) si disegnano
  const [drawnHeld, setDrawnHeld] = useState<{
    art: Template | null
    ctx: typeof ctx | null
    drawn: Template | null
  }>({ art: null, ctx: null, drawn: null })
  let drawn = drawnHeld.drawn
  if (drawnHeld.art !== art || drawnHeld.ctx !== ctx) {
    drawn = art ? bindRow([], [], art, templates, ctx).template : null
    setDrawnHeld({ art, ctx, drawn })
  }
  const built: Job[] =
    art && drawn
      ? [
          {
            on: '@art',
            turn: 0,
            panel: 'art',
            key: `art|${idOf(drawn)}`,
            template: drawn,
            side: 'front',
            cover: true
          }
        ]
      : []
  /** La grafica sotto un pezzo: l'immagine del template, spostata al posto del pezzo e ritagliata */
  const artOf = (piece: string): BoxBackground | undefined => {
    const pic = faces['@art']?.[0]
    const q = art?.net?.pieces.find((x) => x.piece === piece)
    return pic && art && q
      ? {
          pic: { ...pic, cover: true },
          rect: { x: -q.x, y: -q.y, w: art.width, h: art.height },
          clip: q.cut
        }
      : undefined
  }
  // il verso e la fascia fanno parte della chiave: girare un lato senza cambiare che cosa mostra
  // deve comunque rifare il suo posto sul disegno
  const jobsKey = built
    .map(
      (j) => `${j.on}:${j.panel}:${j.key}:${j.turn}:${j.spin ?? 0}:${j.from ?? ''}:${j.to ?? ''}`
    )
    .join('\n')
  const [zoom, setZoom] = useState(1)
  // l'anteprima prende tutto lo spazio che resta: i fogli si regolano sulla sua altezza
  const frame = useRef<HTMLDivElement>(null)
  const [frameH, setFrameH] = useState(560)
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const watch = new ResizeObserver(() => setFrameH(Math.max(200, el.clientHeight)))
    watch.observe(el)
    return () => watch.disconnect()
  })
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
    if (pic)
      (faces[j.on] ??= []).push({ ...pic, turn: j.turn, spin: j.spin, from: j.from, to: j.to })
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
      faces: {},
      background: artOf('tuck'),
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
            faces: {},
            background: artOf(nets[net].name),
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
            faces: {},
            background: artOf(net.name),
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
        await window.api.saveTuckBox(sheetsHtml(sheets.pages, sheets.w, sheets.h, boxName), boxName)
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
  const defaultName = shownTitle.trim() || t('tuck.title')
  // chiudendo, la scatola resta nel progetto: quella riaperta sempre, una nuova se è stata toccata
  const finalName = name.trim() || defaultName
  /** La grafica con il nome della scatola di adesso: da lì l'editor sa a quale scatola tornare */
  const named = (tpl: Template): Template =>
    tpl.net ? { ...tpl, net: { ...tpl.net, box: finalName } } : tpl
  const onClose = (): void => {
    if (materials && shown.length > 0 && (kept || made || spec !== first0 || name.trim()))
      // la grafica già disegnata segue la fustella, il colore e il nome di adesso
      materials.keepBox(
        kept?.name ?? null,
        finalName,
        spec,
        stored && art && (art !== stored || stored.net?.box !== finalName) ? named(art) : undefined
      )
    shut()
  }
  /** Tiene la scatola e apre la sua grafica nell'editor dei template */
  const draw = (): void => {
    if (!materials || !art) return
    const tplName =
      spec.art ??
      artName(
        finalName,
        templates.map((x) => x.name)
      )
    materials.drawBox(
      kept?.name ?? null,
      finalName,
      { ...spec, art: tplName },
      {
        ...named(art),
        name: tplName
      }
    )
    shut()
  }

  return (
    <Dialog title={t('tuck.title')} onClose={onClose} className="tuck-dialog work-page">
      {shown.length === 0 ? (
        <p className="muted">{t('tuck.noSets')}</p>
      ) : (
        <div className="tuck-body">
          <div className="tuck-side">
            <Group name="box" title={t('tuck.group.box')}>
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
            </Group>
            <Group name="content" title={t('tuck.group.content')}>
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
                    <span className="muted">
                      {s.data ? countCards(s.data, copiesColumn(s)) : 0}
                    </span>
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
            </Group>
            <Group name="art" title={t('tuck.group.art')}>
              <p className="muted small">
                {spec.art ? t('tuck.art.has', { name: spec.art }) : t('tuck.art.none')}
              </p>
              <button
                type="button"
                className="primary"
                data-tuck="draw"
                disabled={!art || !materials}
                onClick={draw}
              >
                {t('tuck.art.draw')}
              </button>
            </Group>
            <Group name="sheet" title={t('tuck.group.sheet')}>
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
            </Group>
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
                  ref={frame}
                  style={{ ['--tuck-h' as string]: `${frameH}px` }}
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
                          width: `min(${Math.floor(100 / (sheets.perRow ?? Math.min(4, sheets.pages.length))) - 1}%, calc((var(--tuck-h, 560px) - 26px) * ${(sheets.w / sheets.h / Math.min(2, sheets.rows ?? 1)).toFixed(4)}))`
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
        </div>
      )}
    </Dialog>
  )
}
