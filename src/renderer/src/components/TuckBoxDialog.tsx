// La scatola per il mazzo: sceglie uno o più set, calcola la fustella sulle loro carte e la salva
// in un PDF a misura vera, da stampare, tagliare, piegare e incollare. Ogni lato è disegnato come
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
  boxLayout,
  DEFAULT_CARD_THICK,
  DEFAULT_SLACK,
  tuckBox,
  tuckBoxPages,
  tuckBoxSvg,
  type BoxPanel,
  type BoxPicture,
  type BoxSheet
} from '../../../shared/model/tuckBox'
import { imageFace, textFace, type BoxText } from '../../../shared/model/tuckBoxFaces'
import { messageFromError, type Message } from '../../../shared/messages'
import type { LoadedProject } from '../../../shared/project'
import { Dialog } from '../editor/dialogs'
import { cardPng } from '../export/documentExport'
import { settle } from '../export/settle'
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

const num = (text: string, fallback: number): number => {
  const n = Number(text.replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? n : fallback
}

/** Che cosa sta sul davanti o sul dietro */
type FaceChoice =
  | { kind: 'title' }
  | { kind: 'none' }
  | { kind: 'card'; set: string; row: number; side: 'front' | 'back' }
  | { kind: 'image'; src: string }

/** Un lato da disegnare fuori vista: il template, il lato e come sta sul riquadro */
interface Job {
  panel: BoxPanel
  key: string
  template: Template
  side: 'front' | 'back'
  cover: boolean
}

type Format = Omit<BoxText, 'text' | 'color'>
const PLAIN: Format = { font: '', size: 0, bold: true, italic: false }

/** Carattere, corpo, grassetto e corsivo di una scritta della scatola */
function FormatRow({
  value,
  fonts,
  name,
  onChange
}: {
  value: Format
  fonts: string[]
  name: string
  onChange(v: Format): void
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
    </span>
  )
}

export default function TuckBoxDialog({
  project,
  initialSet,
  onClose
}: {
  project: LoadedProject
  initialSet?: string
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const ctx = useBindContext()
  const { sets, templates } = project
  // i set che si possono mettere nella scatola; sul davanti può andare anche una pagina
  const withRows = useMemo(() => sets.filter((s) => s.data && s.data.rows.length > 0), [sets])
  const shown = useMemo(
    () => withRows.filter((s) => !isPageSet(s, templates)),
    [withRows, templates]
  )
  const [chosen, setChosen] = useState<string[]>(() => {
    const first = shown.find((s) => s.name === initialSet)?.name ?? shown[0]?.name
    return first ? [first] : []
  })
  const inBox = shown.filter((s) => chosen.includes(s.name))
  const first = inBox[0]
  const tplOf = (name: string | undefined): Template | undefined =>
    templates.find((x) => x.name === name)
  const cards = inBox.reduce(
    (sum, s) => sum + (s.data ? countCards(s.data, copiesColumn(s)) : 0),
    0
  )
  // la scatola prende la carta più larga e la più alta fra i set scelti
  const cardW = Math.max(0, ...inBox.map((s) => tplOf(s.template)?.width ?? 0))
  const cardH = Math.max(0, ...inBox.map((s) => tplOf(s.template)?.height ?? 0))
  const mixed = inBox.some((s) => {
    const x = tplOf(s.template)
    return !!x && (x.width !== cardW || x.height !== cardH)
  })
  const [count, setCount] = useState('')
  const [thick, setThick] = useState(String(DEFAULT_CARD_THICK))
  const [slack, setSlack] = useState(String(DEFAULT_SLACK))
  const [sheet, setSheet] = useState<BoxSheet>('a4')
  const [color, setColor] = useState('#ffffff')
  const [ink, setInk] = useState('#1a1a1a')
  const [title, setTitle] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const [titleFormat, setTitleFormat] = useState<Format>(PLAIN)
  const [noteFormat, setNoteFormat] = useState<Format>(PLAIN)
  const [front, setFront] = useState<FaceChoice | null>(null)
  const [back, setBack] = useState<FaceChoice | null>(null)
  const [fill, setFill] = useState<{ front: boolean; back: boolean }>({ front: false, back: false })
  const [picking, setPicking] = useState<'front' | 'back' | null>(null)
  const [folds, setFolds] = useState(true)
  const [pictures, setPictures] = useState<Record<string, BoxPicture>>({})
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState('')
  const [error, setError] = useState<Message | null>(null)
  const stage = useRef<HTMLDivElement>(null)

  const hasBack = (name: string | undefined): boolean => {
    const x = tplOf(withRows.find((s) => s.name === name)?.template)
    return !!x && (x.back.length > 0 || !!x.backFromFront)
  }
  // senza una scelta: la prima carta del primo set sul davanti, il suo retro sul dietro
  const frontChoice: FaceChoice =
    front ?? (first ? { kind: 'card', set: first.name, row: 0, side: 'front' } : { kind: 'title' })
  const backChoice: FaceChoice =
    back ??
    (first && hasBack(first.name)
      ? { kind: 'card', set: first.name, row: 0, side: 'back' }
      : { kind: 'none' })
  const n = Math.round(num(count, cards || 1))
  const shownTitle = title ?? project.file.name ?? first?.name ?? ''
  const shownNote = note ?? t('tuck.noteDefault', { n })
  const fonts = useMemo(
    () => [...new Set(project.fonts.map((f) => f.family))].sort((a, b) => a.localeCompare(b)),
    [project.fonts]
  )

  // conti leggeri: si rifanno a ogni disegno
  const box =
    cardW > 0 && cardH > 0
      ? tuckBox({
          cardW,
          cardH,
          count: n,
          cardThick: num(thick, DEFAULT_CARD_THICK),
          slack: num(slack, DEFAULT_SLACK)
        })
      : null
  const layout = box ? boxLayout(box, sheet) : null

  // i lati da disegnare: ognuno è un piccolo template, legato ai dati se è un componente
  const build = (): Job[] => {
    if (!box) return []
    const out: Job[] = []
    const text = (panel: BoxPanel, w: number, h: number, words: string, f: Format): void => {
      if (!words.trim()) return
      const spec: BoxText = { ...f, text: words, color: ink }
      out.push({
        panel,
        key: `text|${w}|${h}|${JSON.stringify(spec)}`,
        template: textFace(w, h, spec),
        side: 'front',
        cover: true
      })
    }
    const face = (panel: 'front' | 'back', c: FaceChoice): void => {
      if (c.kind === 'title') text(panel, box.W, box.H, shownTitle, titleFormat)
      else if (c.kind === 'image')
        out.push({
          panel,
          key: `image|${box.W}|${box.H}|${c.src}|${fill[panel]}`,
          template: imageFace(box.W, box.H, c.src, fill[panel]),
          side: 'front',
          cover: true
        })
      else if (c.kind === 'card') {
        const set = withRows.find((s) => s.name === c.set)
        const tpl = tplOf(set?.template)
        const row = set?.data?.rows[c.row]
        if (!set?.data || !tpl || !row) return
        out.push({
          panel,
          key: `card|${c.set}|${c.row}|${c.side}|${fill[panel]}`,
          template: bindRow(set.data.headers, row, tpl, templates, {
            ...ctx,
            system: { ...systemOfSet(project.file, set), number: c.row + 1 }
          }).template,
          side: c.side,
          cover: fill[panel]
        })
      }
    }
    face('front', frontChoice)
    face('back', backChoice)
    // i fianchi si leggono lungo l'altezza della scatola
    text('left', box.H, box.D, shownTitle, titleFormat)
    text('right', box.H, box.D, shownTitle, titleFormat)
    text('top', box.W, box.D, shownTitle, titleFormat)
    text('bottom', box.W, box.D, shownNote, noteFormat)
    return out
  }
  // i template dei lati restano gli stessi finché non cambia ciò che mostrano
  const built = build()
  const jobsKey = built.map((j) => `${j.panel}:${j.key}`).join('\n')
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
  const faces: Partial<Record<BoxPanel, BoxPicture>> = {}
  for (const j of jobs) {
    const pic = pictures[`${j.panel}:${j.key}`]
    if (pic) faces[j.panel] = pic
  }
  const art = {
    color,
    ink,
    // le scritte arrivano come immagini dei lati: queste valgono solo finché non sono pronte
    title: ready ? '' : shownTitle,
    note: ready ? '' : shownNote,
    folds,
    faces,
    notes: {
      glue: t('tuck.mark.glue'),
      glueEdge: t('tuck.mark.glueEdge'),
      join: t('tuck.mark.join'),
      joinEdge: t('tuck.mark.joinEdge')
    }
  }
  const card = { w: cardW, h: cardH }
  const parts = box && layout ? layout.parts.map((part) => tuckBoxSvg(box, art, card, part)) : []

  const save = async (): Promise<void> => {
    if (!box || !layout) return
    setBusy(true)
    setError(null)
    try {
      setSaved(
        await window.api.saveTuckBox(
          tuckBoxPages(box, art, card, layout, shownTitle),
          shownTitle.trim() || chosen.join(' ')
        )
      )
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setBusy(false)
    }
  }

  const mm = (v: number): string => String(Math.round(v * 10) / 10)
  const kindOf = (c: FaceChoice): string => c.kind
  const faceFields = (
    which: 'front' | 'back',
    value: FaceChoice,
    set: (c: FaceChoice) => void
  ): React.JSX.Element => {
    const from = value.kind === 'card' ? withRows.find((s) => s.name === value.set) : undefined
    return (
      <div className="tuck-face" data-tuck={`face-${which}`}>
        <label>
          {t(which === 'front' ? 'tuck.front' : 'tuck.back')}
          <select
            value={kindOf(value)}
            data-tuck={which}
            onChange={(e) => {
              const k = e.target.value
              if (k === 'card')
                set({ kind: 'card', set: (first ?? withRows[0]).name, row: 0, side: 'front' })
              else if (k === 'image') setPicking(which)
              else set({ kind: k === 'title' ? 'title' : 'none' })
            }}
          >
            <option value="card">{t('tuck.face.component')}</option>
            <option value="image">{t('tuck.face.image')}</option>
            <option value="title">{t('tuck.face.title')}</option>
            <option value="none">{t('tuck.face.none')}</option>
          </select>
        </label>
        {value.kind === 'card' && (
          <>
            <span className="tuck-inline tuck-pick">
              <select
                value={value.set}
                title={t('tuck.face.set')}
                data-tuck={`${which}-set`}
                onChange={(e) => set({ kind: 'card', set: e.target.value, row: 0, side: 'front' })}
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
                data-tuck={`${which}-row`}
                onChange={(e) => set({ ...value, row: Number(e.target.value) })}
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
                data-tuck={`${which}-side`}
                onChange={(e) => set({ ...value, side: e.target.value as 'front' | 'back' })}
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
            <button className="link-button" onClick={() => setPicking(which)}>
              {t('tuck.face.change')}
            </button>
          </span>
        )}
        {(value.kind === 'card' || value.kind === 'image') && (
          <label className="tuck-check" title={t('tuck.fillHint')}>
            <input
              type="checkbox"
              checked={fill[which]}
              data-tuck={`${which}-fill`}
              onChange={(e) => setFill({ ...fill, [which]: e.target.checked })}
            />
            {t('tuck.fill')}
          </label>
        )}
      </div>
    )
  }

  return (
    <Dialog title={t('tuck.title')} onClose={onClose} className="tuck-dialog">
      {shown.length === 0 ? (
        <p className="muted">{t('tuck.noSets')}</p>
      ) : (
        <div className="tuck-body">
          <div className="tuck-side">
            <div className="tuck-sets" data-tuck="sets">
              <span>{t('tuck.set')}</span>
              {shown.map((s) => (
                <label key={s.name} className="tuck-check">
                  <input
                    type="checkbox"
                    checked={chosen.includes(s.name)}
                    data-tuck-set={s.name}
                    onChange={(e) => {
                      setChosen(
                        e.target.checked ? [...chosen, s.name] : chosen.filter((x) => x !== s.name)
                      )
                      setCount('')
                      setSaved('')
                    }}
                  />
                  {s.name}
                  <span className="muted">{s.data ? countCards(s.data, copiesColumn(s)) : 0}</span>
                </label>
              ))}
              {mixed && (
                <span className="muted tuck-mixed" data-tuck="mixed">
                  {t('tuck.mixed', { w: mm(cardW), h: mm(cardH) })}
                </span>
              )}
            </div>
            <label title={t('tuck.countHint')}>
              {t('tuck.count')}
              <input
                type="number"
                min={1}
                data-tuck="count"
                value={count}
                placeholder={String(cards)}
                onChange={(e) => setCount(e.target.value)}
              />
            </label>
            <label title={t('tuck.thickHint')}>
              {t('tuck.thick')}
              <span className="tuck-inline">
                <input
                  type="number"
                  min={0.05}
                  step={0.05}
                  data-tuck="thick"
                  value={thick}
                  onChange={(e) => setThick(e.target.value)}
                />
                <button className="link-button" onClick={() => setThick('0.3')}>
                  {t('tuck.thick.plain')}
                </button>
                <button className="link-button" onClick={() => setThick('0.6')}>
                  {t('tuck.thick.sleeved')}
                </button>
              </span>
            </label>
            <label title={t('tuck.slackHint')}>
              {t('tuck.slack')}
              <input
                type="number"
                min={0}
                step={0.5}
                value={slack}
                onChange={(e) => setSlack(e.target.value)}
              />
            </label>
            {faceFields('front', frontChoice, setFront)}
            {faceFields('back', backChoice, setBack)}
            <label title={t('tuck.titleHint')}>
              {t('tuck.titleText')}
              <input
                value={shownTitle}
                data-tuck="title"
                onChange={(e) => setTitle(e.target.value)}
              />
              <FormatRow value={titleFormat} fonts={fonts} name="title" onChange={setTitleFormat} />
            </label>
            <label title={t('tuck.noteHint')}>
              {t('tuck.note')}
              <input value={shownNote} onChange={(e) => setNote(e.target.value)} />
              <FormatRow value={noteFormat} fonts={fonts} name="note" onChange={setNoteFormat} />
            </label>
            <span className="tuck-inline">
              <label className="tuck-color">
                {t('tuck.color')}
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
              </label>
              <label className="tuck-color">
                {t('tuck.ink')}
                <input type="color" value={ink} onChange={(e) => setInk(e.target.value)} />
              </label>
            </span>
            <label>
              {t('tuck.sheet')}
              <select
                value={sheet}
                data-tuck="sheet"
                onChange={(e) => setSheet(e.target.value as BoxSheet)}
              >
                <option value="a4">A4</option>
                <option value="letter">Letter</option>
                <option value="a3">A3</option>
                <option value="fit">{t('tuck.sheet.fit')}</option>
              </select>
            </label>
            <label className="tuck-check" title={t('tuck.foldsHint')}>
              <input type="checkbox" checked={folds} onChange={(e) => setFolds(e.target.checked)} />
              {t('tuck.folds')}
            </label>
          </div>
          <div className="tuck-main">
            {!box && <p className="muted">{t('tuck.pickSet')}</p>}
            {box && layout && (
              <>
                <p className="tuck-size" data-tuck="size">
                  {t('tuck.size', { w: mm(box.W), h: mm(box.H), d: mm(box.D) })} ·{' '}
                  {t('tuck.flat', { w: mm(box.width), h: mm(box.height) })}
                </p>
                {!layout.fits ? (
                  <p className="playtest-bad" data-tuck="toolarge">
                    {t('tuck.tooLarge')}
                  </p>
                ) : layout.parts.length > 1 ? (
                  <p className="tuck-split" data-tuck="split">
                    {t('tuck.split', { n: layout.pages.length })}
                  </p>
                ) : null}
                <div
                  className="tuck-sheets"
                  data-tuck="preview"
                  data-ready={ready ? 'yes' : 'no'}
                  data-pages={layout.pages.length}
                >
                  {layout.pages.map((page, p) => (
                    <div
                      key={p}
                      className="tuck-sheet"
                      style={{
                        aspectRatio: `${layout.w} / ${layout.h}`,
                        // più fogli affiancati: ognuno prende la sua parte di larghezza
                        maxWidth: `${Math.floor(100 / layout.pages.length) - 1}%`
                      }}
                    >
                      {page.map(({ part, x, y }) => (
                        <div
                          key={part.x0}
                          className="tuck-part"
                          data-tuck-part={part.join}
                          style={{
                            left: `${((x - 0.5) / layout.w) * 100}%`,
                            top: `${((y - 0.5) / layout.h) * 100}%`,
                            width: `${((part.width + 1) / layout.w) * 100}%`,
                            height: `${((part.height + 1) / layout.h) * 100}%`
                          }}
                          dangerouslySetInnerHTML={{ __html: parts[layout.parts.indexOf(part)] }}
                        />
                      ))}
                    </div>
                  ))}
                </div>
                <p className="muted tuck-how">
                  {layout.parts.length > 1 ? t('tuck.howSplit') : t('tuck.how')}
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
                disabled={busy || !box || !layout?.fits || !ready}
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
                const c = picking === 'front' ? frontChoice : backChoice
                return c.kind === 'image' ? c.src : ''
              })()}
              onPick={(src) => {
                ;(picking === 'front' ? setFront : setBack)({ kind: 'image', src })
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
