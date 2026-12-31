// La scatola per il mazzo: sceglie un set, calcola la fustella sulle sue carte e la salva in
// un PDF a misura vera, da stampare, tagliare, piegare e incollare.
import { useEffect, useMemo, useRef, useState } from 'react'
import { bindRow } from '../../../shared/model/bind'
import { copiesColumn } from '../../../shared/model/copies'
import { countCards } from '../../../shared/model/overview'
import { systemOfSet } from '../../../shared/model/system'
import { isPageSet } from '../../../shared/model/template'
import {
  boxPage,
  DEFAULT_CARD_THICK,
  DEFAULT_SLACK,
  tuckBox,
  tuckBoxPage,
  tuckBoxSvg,
  type BoxFace,
  type BoxSheet
} from '../../../shared/model/tuckBox'
import { messageFromError, type Message } from '../../../shared/messages'
import type { LoadedProject } from '../../../shared/project'
import { Dialog } from '../editor/dialogs'
import { cardPng } from '../export/documentExport'
import { settle } from '../export/settle'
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

const num = (text: string, fallback: number): number => {
  const n = Number(text.replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? n : fallback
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
  const shown = useMemo(
    () => sets.filter((s) => s.data && s.data.rows.length > 0 && !isPageSet(s, templates)),
    [sets, templates]
  )
  const [setName, setSetName] = useState(
    shown.find((s) => s.name === initialSet)?.name ?? shown[0]?.name ?? ''
  )
  const set = shown.find((s) => s.name === setName)
  const tpl = set && templates.find((x) => x.name === set.template)
  const cards = set?.data ? countCards(set.data, copiesColumn(set)) : 0
  const [count, setCount] = useState('')
  const [thick, setThick] = useState(String(DEFAULT_CARD_THICK))
  const [slack, setSlack] = useState(String(DEFAULT_SLACK))
  const [sheet, setSheet] = useState<BoxSheet>('a4')
  const [color, setColor] = useState('#ffffff')
  const [ink, setInk] = useState('#1a1a1a')
  const [title, setTitle] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const [front, setFront] = useState<BoxFace>('card')
  const [back, setBack] = useState<BoxFace | null>(null)
  const [folds, setFolds] = useState(true)
  const [pictures, setPictures] = useState<{ key: string; card?: string; back?: string }>({
    key: ''
  })
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState('')
  const [error, setError] = useState<Message | null>(null)
  const stage = useRef<HTMLDivElement>(null)

  const hasBack = !!tpl && tpl.back.length > 0
  const backChoice: BoxFace = back ?? (hasBack ? 'back' : 'none')
  const n = Math.round(num(count, cards || 1))
  const shownTitle = title ?? project.file.name ?? setName
  const shownNote = note ?? t('tuck.noteDefault', { n })

  const bound = useMemo(() => {
    if (!set?.data || !tpl) return null
    return bindRow(set.data.headers, set.data.rows[0], tpl, templates, {
      ...ctx,
      system: { ...systemOfSet(project.file, set), number: 1 }
    }).template
  }, [set, tpl, templates, ctx, project.file])

  const box = useMemo(
    () =>
      bound
        ? tuckBox({
            cardW: bound.width,
            cardH: bound.height,
            count: n,
            cardThick: num(thick, DEFAULT_CARD_THICK),
            slack: num(slack, DEFAULT_SLACK)
          })
        : null,
    [bound, n, thick, slack]
  )
  const page = box ? boxPage(box, sheet) : null

  // le immagini di davanti e dietro: la prima carta e il retro, disegnate fuori vista e poi in PNG
  const needCard = front === 'card' || backChoice === 'card'
  const needBack = front === 'back' || backChoice === 'back'
  const key = `${setName}|${needCard}|${needBack}`
  useEffect(() => {
    const root = stage.current
    if (!root || !bound) return
    let live = true
    void (async () => {
      try {
        await settle(root)
        const out: { key: string; card?: string; back?: string } = { key }
        for (const side of ['card', 'back'] as const) {
          const svg = root.querySelector<SVGSVGElement>(`[data-tuck-side="${side}"] svg`)
          if (svg) out[side] = dataUrl(await cardPng(svg, project.fonts))
        }
        if (live) setPictures(out)
      } catch (e) {
        if (live) setError(messageFromError(e))
      }
    })()
    return () => {
      live = false
    }
  }, [key, bound, project.fonts])

  const ready = pictures.key === key
  const pick = (face: BoxFace): string | undefined =>
    face === 'card' ? pictures.card : face === 'back' ? pictures.back : undefined
  const svg = useMemo(
    () =>
      box && bound
        ? tuckBoxSvg(
            box,
            {
              color,
              ink,
              title: shownTitle,
              note: shownNote,
              front: ready ? pick(front) : undefined,
              back: ready ? pick(backChoice) : undefined,
              folds
            },
            { w: bound.width, h: bound.height }
          )
        : '',
    // eslint-disable-next-line react-hooks/exhaustive-deps -- pick legge solo pictures
    [box, bound, color, ink, shownTitle, shownNote, front, backChoice, folds, ready, pictures]
  )

  const save = async (): Promise<void> => {
    if (!box || !page || !svg) return
    setBusy(true)
    setError(null)
    try {
      setSaved(await window.api.saveTuckBox(tuckBoxPage(svg, box, page, shownTitle), setName))
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setBusy(false)
    }
  }

  const faces: [BoxFace, string][] = [
    ['card', t('tuck.face.card')],
    ...(hasBack ? ([['back', t('tuck.face.back')]] as [BoxFace, string][]) : []),
    ['none', t('tuck.face.none')]
  ]
  const mm = (v: number): string => String(Math.round(v * 10) / 10)

  return (
    <Dialog title={t('tuck.title')} onClose={onClose} className="tuck-dialog">
      {shown.length === 0 ? (
        <p className="muted">{t('tuck.noSets')}</p>
      ) : (
        <div className="tuck-body">
          <div className="tuck-side">
            <label>
              {t('tuck.set')}
              <select
                value={setName}
                data-tuck="set"
                onChange={(e) => {
                  setSetName(e.target.value)
                  setCount('')
                  setSaved('')
                }}
              >
                {shown.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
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
            <label>
              {t('tuck.front')}
              <select
                value={front}
                data-tuck="front"
                onChange={(e) => setFront(e.target.value as BoxFace)}
              >
                {faces.map(([v, l]) => (
                  <option key={v} value={v}>
                    {v === 'none' ? t('tuck.face.title') : l}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('tuck.back')}
              <select value={backChoice} onChange={(e) => setBack(e.target.value as BoxFace)}>
                {faces.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('tuck.titleText')}
              <input
                value={shownTitle}
                data-tuck="title"
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label title={t('tuck.noteHint')}>
              {t('tuck.note')}
              <input value={shownNote} onChange={(e) => setNote(e.target.value)} />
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
            {box && page && (
              <>
                <p className="tuck-size" data-tuck="size">
                  {t('tuck.size', { w: mm(box.W), h: mm(box.H), d: mm(box.D) })} ·{' '}
                  {t('tuck.flat', { w: mm(box.width), h: mm(box.height) })}
                </p>
                {!page.fits && (
                  <p className="playtest-bad" data-tuck="toolarge">
                    {t('tuck.tooLarge')}
                  </p>
                )}
                <div
                  className="tuck-preview"
                  data-tuck="preview"
                  data-ready={ready ? 'yes' : 'no'}
                  style={{ aspectRatio: `${box.width} / ${box.height}` }}
                  dangerouslySetInnerHTML={{ __html: svg }}
                />
                <p className="muted tuck-how">{t('tuck.how')}</p>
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
                disabled={busy || !box || !page?.fits || !ready}
                onClick={() => void save()}
              >
                {t('tuck.save')}
              </button>
            </div>
          </div>
          {/* la prima carta e il retro, a misura vera e fuori vista: da qui le immagini */}
          <div className="tuck-stage" ref={stage} aria-hidden>
            {bound && needCard && (
              <span data-tuck-side="card">
                <CardSvg template={bound} scale={PX_MM} guides={false} />
              </span>
            )}
            {bound && needBack && hasBack && (
              <span data-tuck-side="back">
                <CardSvg template={bound} scale={PX_MM} guides={false} side="back" />
              </span>
            )}
          </div>
        </div>
      )}
    </Dialog>
  )
}
