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
  lidBoxNets,
  netsLayout,
  netSvg,
  panelSize,
  sheetsHtml,
  type BoxKind,
  type BoxNet
} from '../../../shared/model/boxNets'
import {
  newBoxSpec,
  type BoxSpec,
  type FaceChoice,
  type TextFormat
} from '../../../shared/model/boxSpec'
import {
  boxLayout,
  innerSize,
  tuckBox,
  tuckBoxSvg,
  type BoxPicture,
  type BoxSheet
} from '../../../shared/model/tuckBox'
import { imageFace, textFace, type BoxText } from '../../../shared/model/tuckBoxFaces'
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
  onChange
}: {
  value: TextFormat
  fonts: string[]
  name: string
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
  // la scatola prende la carta più larga e la più alta fra i set scelti
  const cardW = Math.max(0, ...inBox.map((s) => tplOf(s.template)?.width ?? 0))
  const cardH = Math.max(0, ...inBox.map((s) => tplOf(s.template)?.height ?? 0))
  const mixed = inBox.some((s) => {
    const x = tplOf(s.template)
    return !!x && (x.width !== cardW || x.height !== cardH)
  })
  const [picking, setPicking] = useState<'front' | 'back' | null>(null)
  const [pictures, setPictures] = useState<Record<string, BoxPicture>>({})
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState('')
  const [error, setError] = useState<Message | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const { kind, ink, color, fill, folds, sheet, titleFormat, noteFormat } = spec

  const hasBack = (name: string | undefined): boolean => {
    const x = tplOf(withRows.find((s) => s.name === name)?.template)
    return !!x && (x.back.length > 0 || !!x.backFromFront)
  }
  // senza una scelta: la prima carta del primo set sul davanti e il suo retro sul dietro; la
  // fascetta è stretta, e parte con il titolo
  const frontChoice: FaceChoice =
    spec.front ??
    (first && kind !== 'band'
      ? { kind: 'card', set: first.name, row: 0, side: 'front' }
      : { kind: 'title' })
  const backChoice: FaceChoice =
    spec.back ??
    (first && kind !== 'band' && hasBack(first.name)
      ? { kind: 'card', set: first.name, row: 0, side: 'back' }
      : { kind: 'none' })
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
          count: n,
          cardThick: spec.cardThick || 0.3,
          slack: 0,
          slackW: spec.slackW,
          slackH: spec.slackH,
          slackD: spec.slackD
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
        : []

  // i lati da disegnare: ognuno è un piccolo template, legato ai dati se è un componente
  const build = (): Job[] => {
    if (!inner) return []
    const out: Job[] = []
    const text = (panel: string, w: number, h: number, words: string, f: TextFormat): void => {
      if (!words.trim() || w < 6 || h < 5) return
      const words1: BoxText = { ...f, text: words, color: ink }
      out.push({
        panel,
        key: `text|${w}|${h}|${JSON.stringify(words1)}`,
        template: textFace(w, h, words1),
        side: 'front',
        cover: true
      })
    }
    const face = (panel: string, which: 'front' | 'back', w: number, h: number): void => {
      const c = which === 'front' ? frontChoice : backChoice
      if (c.kind === 'title') text(panel, w, h, shownTitle, titleFormat)
      else if (c.kind === 'image')
        out.push({
          panel,
          key: `image|${w}|${h}|${c.src}|${fill[which]}`,
          template: imageFace(w, h, c.src, fill[which]),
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
          key: `card|${c.set}|${c.row}|${c.side}|${fill[which]}`,
          template: bindRow(set.data.headers, row, tpl, templates, {
            ...ctx,
            system: { ...systemOfSet(project.file, set), number: c.row + 1 }
          }).template,
          side: c.side,
          cover: fill[which]
        })
      }
    }
    if (box) {
      face('front', 'front', box.W, box.H)
      face('back', 'back', box.W, box.H)
      // i fianchi si leggono lungo l'altezza della scatola
      text('left', box.H, box.D, shownTitle, titleFormat)
      text('right', box.H, box.D, shownTitle, titleFormat)
      text('top', box.W, box.D, shownTitle, titleFormat)
      text('bottom', box.W, box.D, shownNote, noteFormat)
    }
    for (const net of nets)
      for (const panel of net.panels) {
        const id = `${net.name}.${panel.key}`
        const { w, h } = panelSize(panel)
        // il coperchio porta la copertina e il titolo sui bordi; il fondo il dietro e la scritta
        if (id === 'lid.center' || id === 'band.front') face(id, 'front', w, h)
        else if (id === 'base.center' || id === 'band.back') face(id, 'back', w, h)
        else if (net.name === 'lid') text(id, w, h, shownTitle, titleFormat)
        else if (id === 'base.wallBottom') text(id, w, h, shownNote, noteFormat)
        else if (net.name === 'band') text(id, w, h, shownNote, noteFormat)
      }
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
  const faces: Record<string, BoxPicture> = {}
  for (const j of jobs) {
    const pic = pictures[`${j.panel}:${j.key}`]
    if (pic) faces[j.panel] = pic
  }

  // i fogli: che cosa c'è su ognuno e dove, uguale per l'anteprima e per il PDF
  let sheets: { w: number; h: number; pages: Placed[][]; fits: boolean; split: boolean } | null =
    null
  if (box) {
    const layout = boxLayout(box, sheet)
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
  const faceFields = (which: 'front' | 'back', value: FaceChoice): React.JSX.Element => {
    const set = (c: FaceChoice): void => change({ [which]: c })
    const from = value.kind === 'card' ? withRows.find((s) => s.name === value.set) : undefined
    return (
      <div className="tuck-face" data-tuck={`face-${which}`}>
        <label>
          {t(
            kind === 'lid'
              ? which === 'front'
                ? 'tuck.onLid'
                : 'tuck.onBase'
              : which === 'front'
                ? 'tuck.front'
                : 'tuck.back'
          )}
          <select
            value={value.kind}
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
              onChange={(e) => change({ fill: { ...fill, [which]: e.target.checked } })}
            />
            {t('tuck.fill')}
          </label>
        )}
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
            {faceFields('front', frontChoice)}
            {faceFields('back', backChoice)}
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
                name="note"
                onChange={(v) => change({ noteFormat: v })}
              />
            </label>
            <span className="tuck-inline">
              <label className="tuck-color">
                {t('tuck.color')}
                <input
                  type="color"
                  value={color}
                  onChange={(e) => change({ color: e.target.value })}
                />
              </label>
              <label className="tuck-color">
                {t('tuck.ink')}
                <input type="color" value={ink} onChange={(e) => change({ ink: e.target.value })} />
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
                ) : sheets.split ? (
                  <p className="tuck-split" data-tuck="split">
                    {t('tuck.split', { n: sheets.pages.length })}
                  </p>
                ) : null}
                <div
                  className="tuck-sheets"
                  data-tuck="preview"
                  data-ready={ready ? 'yes' : 'no'}
                  data-pages={sheets.pages.length}
                >
                  {sheets.pages.map((page, i) => (
                    <div
                      key={i}
                      className="tuck-sheet"
                      style={{
                        aspectRatio: `${sheets.w} / ${sheets.h}`,
                        // più fogli affiancati: ognuno prende la sua parte di larghezza
                        maxWidth: `${Math.floor(100 / sheets.pages.length) - 1}%`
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
                <p className="muted tuck-how">
                  {t(
                    kind === 'lid'
                      ? 'tuck.howLid'
                      : kind === 'band'
                        ? 'tuck.howBand'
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
                const c = picking === 'front' ? frontChoice : backChoice
                return c.kind === 'image' ? c.src : ''
              })()}
              onPick={(src) => {
                change({ [picking]: { kind: 'image', src } })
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
