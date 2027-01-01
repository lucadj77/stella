// Una scatola dal progetto ai fogli: quanto è grande, com'è la fustella, qual è la sua grafica e
// che cosa va su ogni foglio. La finestra dell'app e la riga di comando passano tutte da qui,
// così una scatola esce uguale da tutte e due.
import { copiesColumn } from './copies'
import { countCards } from './overview'
import { isPageSet, type Template } from './template'
import type { SetDefinition } from '../project'
import { artTemplate, fitArt, netOf, seedLayers, STOCK_LAYER, type ArtPiece } from './boxArt'
import {
  bandHeight,
  bandNet,
  hingedNet,
  lidBoxNets,
  netsLayout,
  netSvg,
  type BoxNet
} from './boxNets'
import type { SideContext } from './boxSides'
import {
  bookSize,
  boxContent,
  DEFAULT_PAPER,
  foldedPiece,
  simplePages,
  withBooks,
  type BookSpec,
  type BoxSpec
} from './boxSpec'
import { DOC_PAGES, documentSettings } from './document'
import { tileGrid, tileSvg, type Tiling } from './boxTiles'
import {
  BOX_SHEETS,
  boxLayout,
  innerSize,
  NOTE_ROOM,
  TURN,
  tuckBox,
  tuckBoxSvg,
  type BoxBackground,
  type BoxPicture,
  type TuckBox
} from './tuckBox'

/** Un set con i suoi dati, come sta nel progetto aperto */
type SetWithData = SetDefinition & {
  data?: { headers: string[]; rows: string[][] } | null
}

/** Un disegno su un foglio dell'anteprima e del PDF, in mm */
export interface Placed {
  id: string
  svg: string
  x: number
  y: number
  w: number
  h: number
  /** Per la scatola divisa: 'tab' o 'edge' */
  join?: string
}

/** Le misure di una scatola e la sua fustella, dalle scelte e dai set del progetto */
export interface BoxShape {
  /** I set con carte che si possono mettere in una scatola, e i documenti avanzati */
  shown: SetWithData[]
  bookSets: SetWithData[]
  /** Tutti i regolamenti che possono entrare, e la misura di uno piegato come dice la scelta */
  bookList: BoxBook[]
  bookOf(b: BookSpec): { long: number; short: number; thick: number } | null
  /** I set scelti, nell'ordine del progetto */
  inBox: SetWithData[]
  /** Le carte dei set scelti, con le copie */
  cards: number
  /** La carta (o il regolamento) più grande: su questa è fatta la scatola */
  cardW: number
  cardH: number
  /** Set di misure diverse nella stessa pila, e la carta più larga fra i set */
  mixed: boolean
  oneW: number
  content: ReturnType<typeof boxContent>
  inner: { W: number; H: number; D: number } | null
  /** La scatola a incastro, o le fustelle degli altri tipi */
  box: TuckBox | null
  nets: BoxNet[]
  pieces: ArtPiece[]
  /** Da dove partono i livelli della grafica */
  side(title: string, note: string): SideContext
}

/** Un regolamento che può entrare nella scatola: la pagina, quante ne ha, e se è un documento semplice */
export interface BoxBook {
  name: string
  simple: boolean
  w: number
  h: number
  pages: number
}

export function boxShape(
  spec: BoxSpec,
  sets: SetWithData[],
  templates: Template[],
  documents: { name: string; text: string }[] = []
): BoxShape {
  const tplOf = (name: string | undefined): Template | undefined =>
    templates.find((x) => x.name === name)
  const withRows = sets.filter((s) => s.data && s.data.rows.length > 0)
  const shown = withRows.filter((s) => !isPageSet(s, templates))
  const bookSets = withRows.filter((s) => isPageSet(s, templates))
  const inBox = shown.filter((s) => spec.sets.includes(s.name))
  const first = inBox[0]
  const whole = inBox.map((s) => ({
    name: s.name,
    w: tplOf(s.template)?.width ?? 0,
    h: tplOf(s.template)?.height ?? 0,
    n: s.data ? countCards(s.data, copiesColumn(s)) : 0
  }))
  const cards = whole.reduce((sum, x) => sum + x.n, 0)
  // un set piegato prende la misura piegata, e ogni pezzo conta per i suoi strati
  const sizes = whole.map((x) => {
    const f = foldedPiece(x.w, x.h, spec.setFolds?.[x.name] ?? 0)
    return { w: f.w, h: f.h, n: x.n * f.layers }
  })
  // la carta più larga e la più alta fra i set scelti; affiancate, le pile si sommano in larghezza
  const arrange = spec.arrange ?? 'stack'
  const content = boxContent(sizes, arrange, spec.piles ?? 2, spec.count)
  const paper = spec.paper || DEFAULT_PAPER
  // i regolamenti che possono entrare: i documenti avanzati con la loro pagina, poi quelli semplici
  const bookList: BoxBook[] = [
    ...bookSets.flatMap((s) => {
      const tpl = tplOf(s.template)
      return tpl && s.data
        ? [{ name: s.name, simple: false, w: tpl.width, h: tpl.height, pages: s.data.rows.length }]
        : []
    }),
    ...documents
      .filter((d) => !bookSets.some((s) => s.name === d.name))
      .map((d) => {
        const { settings } = documentSettings(d.text)
        const [w, h] = DOC_PAGES[settings.page]
        return {
          name: d.name,
          simple: true,
          w,
          h,
          pages: simplePages(d.text, w, h, settings.margin, settings.size, settings.lineHeight)
        }
      })
  ]
  const bookOf = (b: BookSpec): ReturnType<typeof bookSize> | null => {
    const it = bookList.find((x) => x.name === b.name)
    return it
      ? bookSize(it.w, it.h, it.simple && b.pages ? b.pages : it.pages, b.fold, paper)
      : null
  }
  const books = (spec.books ?? []).flatMap((b) => bookOf(b) ?? [])
  const booked = withBooks(content.cardW, content.cardH, books)
  const { cardW, cardH } = booked
  const oneW = Math.max(0, ...sizes.map((x) => x.w))
  const mixed = arrange !== 'sets' && sizes.some((x) => x.w !== oneW || x.h !== cardH)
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
  const kind = spec.kind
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
            base: TURN[id]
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
  const firstTpl = tplOf(first?.template)
  return {
    shown,
    bookSets,
    bookList,
    bookOf,
    inBox,
    cards,
    cardW,
    cardH,
    mixed,
    oneW,
    content,
    inner,
    box,
    nets,
    pieces,
    side: (title, note) => ({
      firstSet: first?.name,
      firstHasBack: !!firstTpl && (firstTpl.back.length > 0 || !!firstTpl.backFromFront),
      title,
      note,
      // la scatola automontante ha il coperchio unito lungo il lato lungo
      quarter: kind === 'hinged' && !!inner && inner.H > inner.W
    })
  }
}

/**
 * La grafica della scatola: il template già disegnato (`spec.art`), adattato alla fustella e al
 * colore di adesso, o quello di partenza con la prima carta davanti e il titolo sui fianchi
 */
export function boxArtwork(
  spec: BoxSpec,
  shape: BoxShape,
  templates: Template[],
  boxName: string,
  title: string,
  note: string
): Template | null {
  if (!shape.inner) return null
  const stored = spec.art ? templates.find((x) => x.name === spec.art) : undefined
  if (!stored)
    return artTemplate(
      spec.art ?? boxName,
      shape.pieces,
      boxName,
      spec.color,
      seedLayers(spec, netOf(shape.pieces, boxName), shape.side(title, note))
    )
  const fitted = fitArt(stored, shape.pieces, boxName)
  // il colore del cartoncino è il livello in fondo
  const fill = spec.color || '#ffffff'
  const stock = fitted.front.find((l) => l.name === STOCK_LAYER)
  return stock && stock.type === 'shape' && stock.fill !== fill
    ? { ...fitted, front: fitted.front.map((l) => (l === stock ? { ...stock, fill } : l)) }
    : fitted
}

/** Le scritte che Stella mette sui fogli, nella lingua di chi stampa */
export interface BoxNotes {
  glue: string
  glueEdge: string
  join: string
  joinEdge: string
  tab(id: string): string
  edge(id: string): string
  /** Il nome di un pezzo (coperchio, fondo), scritto sotto quando sono più d'uno */
  piece(name: string): string
}

export interface BoxSheets {
  w: number
  h: number
  pages: Placed[][]
  fits: boolean
  split: boolean
  /** Diviso in fette su più fogli, con le strisce da incollare */
  tiles?: boolean
  perRow?: number
  rows?: number
}

/**
 * I fogli: che cosa c'è su ognuno e dove, uguale per l'anteprima e per il PDF. `picture` è la
 * grafica già disegnata come immagine (senza, i fogli escono con il solo cartoncino)
 */
export function boxSheets(
  spec: BoxSpec,
  shape: BoxShape,
  art: Template | null,
  picture: BoxPicture | undefined,
  notes: BoxNotes
): BoxSheets | null {
  const { box, nets, cardW, cardH } = shape
  const { color, ink, folds, sheet } = spec
  /** La grafica sotto un pezzo: l'immagine del template, spostata al posto del pezzo e ritagliata */
  const artOf = (piece: string): BoxBackground | undefined => {
    const q = art?.net?.pieces.find((x) => x.piece === piece)
    return picture && art && q
      ? {
          pic: { ...picture, cover: true },
          rect: { x: -q.x, y: -q.y, w: art.width, h: art.height },
          clip: q.cut
        }
      : undefined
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
              {
                tab: notes.tab,
                edge: notes.edge
              }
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
  // il riquadro del disegno ha mezzo millimetro in più per lato
  const roomy = (svg: string): string =>
    svg
      .replace(/ width="([\d.]+)mm"/, (_, v) => ` width="${Number(v) + 1}mm"`)
      .replace(/ height="([\d.]+)mm"/, (_, v) => ` height="${Number(v) + 1}mm"`)
  if (box) {
    const layout = boxLayout(box, sheet)
    const drawn = {
      color,
      ink,
      // le scritte sono livelli della grafica
      title: '',
      note: '',
      folds,
      faces: {},
      background: artOf('tuck'),
      notes: {
        glue: notes.glue,
        glueEdge: notes.glueEdge,
        join: notes.join,
        joinEdge: notes.joinEdge
      }
    }
    if (!layout.fits) {
      const cut = tiled([
        {
          id: 'box',
          svg: roomy(tuckBoxSvg(box, drawn, { w: cardW, h: cardH })),
          outline: box.cut,
          w: box.width + NOTE_ROOM,
          h: box.height
        }
      ])
      if (cut) return { ...cut, fits: true, split: true, tiles: true }
    }
    return {
      w: layout.w,
      h: layout.h,
      fits: layout.fits,
      split: layout.parts.length > 1,
      pages: layout.pages.map((page) =>
        page.map(({ part, x, y }) => ({
          id: `part-${part.x0}`,
          svg: roomy(tuckBoxSvg(box, drawn, { w: cardW, h: cardH }, part)),
          x,
          y,
          w: part.width + 1,
          h: part.height + 1,
          join: part.join
        }))
      )
    }
  }
  if (nets.length === 0) return null
  const many = nets.length > 1
  const svgOf = (net: BoxNet): string =>
    netSvg(net, {
      color,
      ink,
      folds,
      faces: {},
      background: artOf(net.name),
      glueNote: notes.glue,
      pieceNote: many ? notes.piece(net.name) : ''
    })
  const layout = netsLayout(nets, sheet)
  if (!layout.fits) {
    const cut = tiled(
      nets.map((net) => ({
        id: net.name,
        svg: svgOf(net),
        outline: net.cut,
        w: net.width,
        h: net.height + (many ? 6 : 0)
      }))
    )
    if (cut) return { ...cut, fits: true, split: true, tiles: true }
  }
  return {
    w: layout.w,
    h: layout.h,
    fits: layout.fits,
    split: false,
    pages: layout.pages.map((page) =>
      page.map(({ net, x, y }) => ({
        id: nets[net].name,
        svg: svgOf(nets[net]),
        x,
        y,
        w: nets[net].width + 1,
        h: nets[net].height + (many ? 7 : 1)
      }))
    )
  }
}
