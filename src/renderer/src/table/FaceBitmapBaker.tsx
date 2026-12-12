import { useEffect, useEffectEvent, useRef, useSyncExternalStore } from 'react'
import type { LoadedSet, ProjectFont } from '../../../shared/project'
import type { Template } from '../../../shared/model/template'
import type { ProjectMeta } from '../../../shared/model/system'
import CardSvg from '../render/CardSvg'
import { useBoundCard } from '../render/useBoundCard'
import { anatomyCardSource } from '../../../shared/model/document'
import { svgOfCard } from '../export/toSvg'
import {
  EDGE,
  EDGE_INK,
  MARGIN,
  MAX_PIXELS,
  bakeRes,
  type BakedFace,
  type FaceBitmaps
} from './faceBitmaps'

/** Tela su cui disegnare, fuori dalla pagina dove si può */
function canvasOf(w: number, h: number): OffscreenCanvas | HTMLCanvasElement {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
type Ctx = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D

/** L'SVG di una carta come immagine PNG, con attorno il filo scuro che segue la sagoma */
async function rasterize(svg: string, w: number, h: number): Promise<BakedFace | null> {
  const res = Math.min(bakeRes(), Math.sqrt(MAX_PIXELS / ((w + 2 * MARGIN) * (h + 2 * MARGIN))))
  const pw = Math.ceil((w + 2 * MARGIN) * res)
  const ph = Math.ceil((h + 2 * MARGIN) * res)
  const source = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    img.src = source
    await img.decode()
    // la carta da sola
    const card = canvasOf(pw, ph)
    const cc = card.getContext('2d') as Ctx | null
    if (!cc) return null
    cc.imageSmoothingQuality = 'high'
    cc.drawImage(img, MARGIN * res, MARGIN * res, w * res, h * res)
    // il filo: la sagoma allargata e scurita, tolta dove c'è la carta (come il filtro di Edged)
    const ring = canvasOf(pw, ph)
    const rc = ring.getContext('2d') as Ctx | null
    if (!rc) return null
    const r = EDGE * res
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      rc.drawImage(card, Math.cos(a) * r, Math.sin(a) * r)
    }
    rc.globalCompositeOperation = 'source-in'
    rc.fillStyle = `rgba(0, 0, 0, ${EDGE_INK})`
    rc.fillRect(0, 0, pw, ph)
    rc.globalCompositeOperation = 'destination-out'
    rc.drawImage(card, 0, 0)
    rc.globalCompositeOperation = 'source-over'
    rc.drawImage(card, 0, 0)
    const blob =
      'convertToBlob' in ring
        ? await ring.convertToBlob({ type: 'image/png' })
        : await new Promise<Blob | null>((ok) => ring.toBlob(ok, 'image/png'))
    if (!blob) return null
    return { url: URL.createObjectURL(blob), w, h, m: MARGIN, res: pw / (w + 2 * MARGIN) }
  } finally {
    URL.revokeObjectURL(source)
  }
}

/**
 * Disegna fuori vista, una alla volta, le facce chieste dal tavolo e le consegna come immagini.
 * Finché una faccia non è pronta il tavolo la disegna dal vivo, come ha sempre fatto
 */
export default function FaceBitmapBaker({
  store,
  sets,
  templates,
  project,
  fonts
}: {
  store: FaceBitmaps
  sets: LoadedSet[]
  templates: Template[]
  project: ProjectMeta
  fonts: ProjectFont[]
}): React.JSX.Element | null {
  const next = useSyncExternalStore(store.subscribe, store.next)
  if (!next) return null
  const calm = next.startsWith('~')
  return (
    <>
      {(calm ? [next.slice(1)] : next.split('\n')).map((key) => (
        <BakeOne
          key={key}
          store={store}
          src={key}
          calm={calm}
          sets={sets}
          templates={templates}
          project={project}
          fonts={fonts}
        />
      ))}
    </>
  )
}

function BakeOne({
  store,
  src,
  calm,
  sets,
  templates,
  project,
  fonts
}: {
  store: FaceBitmaps
  src: string
  /** Una faccia «per dopo»: aspetta che il tavolo sia fermo */
  calm: boolean
  sets: LoadedSet[]
  templates: Template[]
  project: ProjectMeta
  fonts: ProjectFont[]
}): React.JSX.Element {
  const box = useRef<HTMLDivElement>(null)
  const bound = useBoundCard(anatomyCardSource(src), sets, templates, project)
  const t = bound?.template
  const size = useEffectEvent(() => (t ? { w: t.width, h: t.height } : null))
  useEffect(() => {
    let stop = false
    const frame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()))
    void (async () => {
      let face: BakedFace | null = null
      try {
        const mm = size()
        if (mm) {
          if (calm) await idle()
          await fontsReady()
          // le immagini della carta (e le icone nel testo, che gli danno la larghezza) devono
          // essere arrivate
          for (let i = 0; i < 100 && !stop; i++) {
            const html = [...(box.current?.querySelectorAll('img') ?? [])]
            if (html.every((im) => im.complete)) break
            await new Promise((r) => setTimeout(r, 50))
          }
          await loaded([...(box.current?.querySelectorAll('image') ?? [])])
          await frame()
          await frame()
          if (stop) return
          const el = box.current?.querySelector<SVGSVGElement>('svg[xmlns]')
          if (el) {
            const text = await svgOfCard(el, fonts, null, store.seen)
            face = await rasterize(text, mm.w, mm.h)
          }
        }
      } catch {
        face = null
      }
      if (stop) {
        if (face) URL.revokeObjectURL(face.url)
        return
      }
      store.done(src, face)
    })()
    return () => {
      stop = true
    }
  }, [store, src, fonts, calm])
  return (
    <div ref={box} className="table-face-baker" aria-hidden>
      {t && <CardSvg template={t} side={bound.ref.side} scale={4} />}
    </div>
  )
}

/** I font caricati: si chiede una volta per giro di carte (chiederlo fa ricalcolare gli stili) */
let fontsAsked: Promise<unknown> | null = null
function fontsReady(): Promise<unknown> {
  if (!fontsAsked) {
    fontsAsked = document.fonts.ready
    setTimeout(() => (fontsAsked = null), 1000)
  }
  return fontsAsked
}

/** Un momento in cui il browser non ha altro da fare (o mezzo secondo al più) */
const idle = (): Promise<void> =>
  new Promise((done) => {
    if ('requestIdleCallback' in window) requestIdleCallback(() => done(), { timeout: 500 })
    else setTimeout(done, 100)
  })

/** Aspetta che le immagini SVG della carta siano arrivate (quelle già viste lo sono subito) */
async function loaded(images: SVGImageElement[]): Promise<void> {
  const hrefs = [...new Set(images.map((im) => im.href.baseVal).filter(Boolean))]
  await Promise.all(
    hrefs.map(
      (href) =>
        new Promise<void>((done) => {
          const im = new Image()
          // un'immagine che manca non ferma la carta: si disegna com'è, come sul tavolo
          im.onload = im.onerror = () => done()
          im.src = href
        })
    )
  )
}
