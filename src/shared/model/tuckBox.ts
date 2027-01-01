// La scatola per il mazzo (tuck box): la fustella stesa su un foglio, da stampare, tagliare,
// piegare e incollare. Qui solo la geometria e il disegno in SVG, in millimetri: le immagini
// delle carte le mette chi chiama.

export interface TuckBoxInput {
  /** Misura di una carta, in mm */
  cardW: number
  cardH: number
  /** Quante carte entrano */
  count: number
  /** Spessore di una carta in mm: 0,3 il cartoncino, circa il doppio con le bustine */
  cardThick: number
  /** Gioco in più su ogni misura, in mm */
  slack: number
  /** Gioco in più diverso per larghezza, altezza e profondità: dove manca vale `slack` */
  slackW?: number
  slackH?: number
  slackD?: number
}

/** Le misure interne di una scatola per quelle carte: larghezza, altezza, profondità */
export function innerSize(input: TuckBoxInput): { W: number; H: number; D: number } {
  return {
    W: r2(input.cardW + (input.slackW ?? input.slack)),
    H: r2(input.cardH + (input.slackH ?? input.slack)),
    D: r2(
      Math.max(
        MIN_DEPTH,
        Math.max(1, input.count) * Math.max(0.05, input.cardThick) + (input.slackD ?? input.slack)
      )
    )
  }
}

export interface BoxRect {
  x: number
  y: number
  w: number
  h: number
}

export type BoxPanel = 'back' | 'left' | 'front' | 'right' | 'top' | 'bottom'

export interface TuckBox {
  /** Misure interne della scatola montata: larghezza, altezza, profondità */
  W: number
  H: number
  D: number
  /** Misura della fustella stesa */
  width: number
  height: number
  panels: Record<BoxPanel, BoxRect>
  glue: BoxRect
  /** Il contorno da tagliare, come tracciato SVG */
  cut: string
  /** Le pieghe: x1, y1, x2, y2 */
  folds: [number, number, number, number][]
}

export const DEFAULT_CARD_THICK = 0.3
export const DEFAULT_SLACK = 1.5
/** Sotto questa profondità i lembi non si piegano più bene */
export const MIN_DEPTH = 6

const r2 = (n: number): number => Math.round(n * 100) / 100

export function tuckBox(input: TuckBoxInput): TuckBox {
  const { W, H, D } = innerSize(input)
  // linguetta da incollare, linguetta che si infila, alette antipolvere
  const G = r2(Math.min(12, Math.max(6, D * 0.8)))
  const T = r2(Math.min(15, Math.max(8, D * 0.8)))
  const dust = r2(Math.max(4, Math.min(D - 1, W / 2 - 1)))
  const xa = G
  const xb = xa + W
  const xc = xb + D
  const xd = xc + W
  const xe = xd + D
  const yT = D + T
  const yB = yT + H
  const yEnd = yB + D + T
  const corner = Math.min(4, T / 2)
  const notch = Math.min(9, W * 0.14)
  const mid = (xc + xd) / 2
  const p = (x: number, y: number): string => `${r2(x)} ${r2(y)}`
  // un'aletta antipolvere sopra (dir -1) o sotto (dir 1) il lato fra x1 e x2, percorsa da x1 a x2
  const flap = (x1: number, x2: number, y: number, dir: number): string => {
    const s = Math.sign(x2 - x1)
    const tip = y + dir * dust
    return (
      `L${p(x1 + s * 1.5, tip - dir * 2)} Q${p(x1 + s * 1.5, tip)} ${p(x1 + s * 3.5, tip)} ` +
      `L${p(x2 - s * 3.5, tip)} Q${p(x2 - s * 1.5, tip)} ${p(x2 - s * 1.5, tip - dir * 2)} L${p(x2, y)}`
    )
  }
  // il coperchio con la linguetta che si infila, dal bordo y verso fuori, percorso da x1 a x2
  const lid = (x1: number, x2: number, y: number, dir: number): string => {
    const s = Math.sign(x2 - x1)
    const fold = y + dir * D
    const tip = fold + dir * T
    return (
      `L${p(x1, fold)} L${p(x1 + s * 0.6, tip - dir * corner)} ` +
      `Q${p(x1 + s * 0.6, tip)} ${p(x1 + s * (0.6 + corner), tip)} ` +
      `L${p(x2 - s * (0.6 + corner), tip)} Q${p(x2 - s * 0.6, tip)} ${p(x2 - s * 0.6, tip - dir * corner)} ` +
      `L${p(x2, fold)} L${p(x2, y)}`
    )
  }
  const cut =
    `M${p(xa, yT)} ` +
    lid(xa, xb, yT, -1) +
    ' ' +
    flap(xb, xc, yT, -1) +
    // l'incavo per il pollice sul davanti
    ` L${p(mid - notch, yT)} A${r2(notch)} ${r2(notch)} 0 0 0 ${p(mid + notch, yT)} L${p(xd, yT)} ` +
    flap(xd, xe, yT, -1) +
    ` L${p(xe, yB)} ` +
    flap(xe, xd, yB, 1) +
    ' ' +
    lid(xd, xc, yB, 1) +
    ' ' +
    flap(xc, xb, yB, 1) +
    ` L${p(xa, yB)} L${p(0, yB - 3)} L${p(0, yT + 3)} Z`
  const folds: TuckBox['folds'] = [
    [xa, yT, xa, yB],
    [xb, yT, xb, yB],
    [xc, yT, xc, yB],
    [xd, yT, xd, yB],
    [xa, yT, xb, yT],
    [xa, yT - D, xb, yT - D],
    [xb, yT, xc, yT],
    [xd, yT, xe, yT],
    [xc, yB, xd, yB],
    [xc, yB + D, xd, yB + D],
    [xb, yB, xc, yB],
    [xd, yB, xe, yB]
  ].map((f) => f.map(r2) as [number, number, number, number])
  return {
    W,
    H,
    D,
    width: r2(xe),
    height: r2(yEnd),
    panels: {
      back: { x: xa, y: yT, w: W, h: H },
      left: { x: xb, y: yT, w: D, h: H },
      front: { x: xc, y: yT, w: W, h: H },
      right: { x: xd, y: yT, w: D, h: H },
      top: { x: xa, y: yT - D, w: W, h: D },
      bottom: { x: xc, y: yB, w: W, h: D }
    },
    glue: { x: 0, y: yT, w: G, h: H },
    cut,
    folds
  }
}

export type BoxSheet = 'a4' | 'letter' | 'a3' | 'fit'
export const BOX_SHEETS: Record<Exclude<BoxSheet, 'fit'>, [number, number]> = {
  a4: [210, 297],
  letter: [215.9, 279.4],
  a3: [297, 420]
}
/** Bordo che le stampanti di casa non stampano */
export const SHEET_MARGIN = 6

/** Larghezza della linguetta che unisce i due pezzi di una scatola stampata su due fogli */
export const JOIN_TAB = 10
/** Spazio fuori dal contorno per le note di montaggio */
export const NOTE_ROOM = 7

/** Un pezzo della fustella: tutta, oppure una delle due metà quando non entra in un foglio */
export interface BoxPart {
  /** La striscia della fustella che il pezzo tiene, da x0 a x1 */
  x0: number
  x1: number
  /** 'tab': il pezzo ha a destra la linguetta A; 'edge': il suo bordo sinistro riceve la linguetta A */
  join: 'none' | 'tab' | 'edge'
  /** Misura del pezzo steso, con la linguetta e lo spazio per le note */
  width: number
  height: number
}

/** La fustella intera come un pezzo solo */
export function wholePart(box: TuckBox): BoxPart {
  return {
    x0: 0,
    x1: box.width,
    join: 'none',
    width: r2(box.width + NOTE_ROOM),
    height: box.height
  }
}

/**
 * La fustella in due pezzi, tagliata sulla piega fra il fianco sinistro e il davanti: il primo
 * (linguetta da incollare, dietro, fianco) prende una linguetta A in più, che si incolla dietro il
 * bordo sinistro del secondo (davanti, fianco destro). Sopra e sotto quella piega il contorno è
 * già chiuso, quindi il taglio è pulito.
 */
export function splitParts(box: TuckBox): [BoxPart, BoxPart] {
  const xc = box.panels.front.x
  return [
    { x0: 0, x1: xc, join: 'tab', width: r2(xc + JOIN_TAB), height: box.height },
    {
      x0: xc,
      x1: box.width,
      join: 'edge',
      width: r2(box.width - xc + 2 * NOTE_ROOM),
      height: box.height
    }
  ]
}

export interface BoxLayout {
  /** Misura di ogni pagina in mm */
  w: number
  h: number
  /** I pezzi di ogni pagina, con l'angolo in alto a sinistra di ciascuno */
  pages: { part: BoxPart; x: number; y: number }[][]
  parts: BoxPart[]
  fits: boolean
}

/**
 * Come la scatola sta sui fogli: intera se entra, altrimenti in due pezzi, sullo stesso foglio se
 * ci stanno affiancati o uno per foglio. `fits` è falso se nemmeno un pezzo entra.
 */
export function boxLayout(box: TuckBox, sheet: BoxSheet): BoxLayout {
  const whole = wholePart(box)
  if (sheet === 'fit') {
    const w = r2(whole.width + 2 * SHEET_MARGIN)
    const h = r2(whole.height + 2 * SHEET_MARGIN)
    return {
      w,
      h,
      parts: [whole],
      pages: [[{ part: whole, x: SHEET_MARGIN, y: SHEET_MARGIN }]],
      fits: true
    }
  }
  const [a, b] = BOX_SHEETS[sheet]
  const room = (pw: number, ph: number): [number, number] => [
    pw - 2 * SHEET_MARGIN,
    ph - 2 * SHEET_MARGIN
  ]
  const centred = (
    part: BoxPart,
    pw: number,
    ph: number
  ): { part: BoxPart; x: number; y: number } => ({
    part,
    x: r2((pw - part.width) / 2),
    y: r2((ph - part.height) / 2)
  })
  // prima il foglio in piedi, poi sdraiato
  for (const [pw, ph] of [
    [a, b],
    [b, a]
  ] as const) {
    const [rw, rh] = room(pw, ph)
    if (whole.width <= rw && whole.height <= rh)
      return { w: pw, h: ph, parts: [whole], pages: [[centred(whole, pw, ph)]], fits: true }
  }
  const parts = splitParts(box)
  const gap = 8
  for (const [pw, ph] of [
    [a, b],
    [b, a]
  ] as const) {
    const [rw, rh] = room(pw, ph)
    const both = parts[0].width + gap + parts[1].width
    if (both <= rw && box.height <= rh) {
      const x = r2((pw - both) / 2)
      const y = r2((ph - box.height) / 2)
      return {
        w: pw,
        h: ph,
        parts,
        pages: [
          [
            { part: parts[0], x, y },
            { part: parts[1], x: r2(x + parts[0].width + gap), y }
          ]
        ],
        fits: true
      }
    }
  }
  for (const [pw, ph] of [
    [a, b],
    [b, a]
  ] as const) {
    const [rw, rh] = room(pw, ph)
    if (parts.every((p) => p.width <= rw && p.height <= rh))
      return { w: pw, h: ph, parts, pages: parts.map((p) => [centred(p, pw, ph)]), fits: true }
  }
  return { w: a, h: b, parts: [whole], pages: [[centred(whole, a, b)]], fits: false }
}

export type BoxFace = 'none' | 'card' | 'back'

export interface BoxArt {
  /** Colore del cartoncino stampato, vuoto = bianco */
  color: string
  /** Colore delle scritte */
  ink: string
  title: string
  /** Scritta sul fondo, di solito il numero delle carte */
  note: string
  /** Immagini già pronte (data: URL) per il davanti e il dietro, alla misura di una carta */
  front?: string
  back?: string
  /** Disegna le pieghe tratteggiate: senza, restano solo i segni fuori dal contorno */
  folds: boolean
  /** Un'immagine sotto i lati, stesa su più lati o su tutto il pezzo */
  background?: BoxBackground
  /** Le figure dei lati che si stendono su altri lati, sotto le figure e le scritte degli altri */
  spreads?: BoxBackground[]
  /**
   * Un'immagine già pronta per un lato: prende il posto della scritta o dell'immagine di quel
   * lato. `w` e `h` sono la misura in mm di ciò che mostra, letto dritto
   */
  faces?: Partial<Record<BoxPanel, BoxFaces>>
  /** Le note di montaggio, nella lingua dell'app: senza, non si scrivono */
  notes?: BoxNotes
}

export interface BoxPicture {
  href: string
  w: number
  h: number
  /** Riempie tutto il lato, tagliando quello che avanza; senza, sta intera con un margine */
  cover?: boolean
  /** Gradi in più rispetto al verso in cui si legge il lato: 90, 180, 270 */
  turn?: number
  /** La parte del lato che prende, da 0 (in alto per chi legge) a 1: senza, tutto il lato */
  from?: number
  to?: number
  /** La sola figura girata ancora, dentro il suo spazio: 90, 180, 270 gradi */
  spin?: number
  /** Spostata di tanti millimetri, per chi la legge dritta: a destra e in basso i positivi */
  dx?: number
  dy?: number
  /** Messa alla sua misura vera dentro un ritaglio, non chiusa nel riquadro: per più lati */
  free?: boolean
}

/** Che cosa sta su un lato: un'immagine, o più immagini una sull'altra (figura e scritte) */
export type BoxFaces = BoxPicture | BoxPicture[]

/** La fetta di un riquadro fra `from` e `to`, contati dall'alto per chi lo legge girato di `turn` */
export function slice(r: BoxRect, turn: number, from: number, to: number): BoxRect {
  const q = (((Math.round(turn / 90) % 4) + 4) % 4) * 90
  const part = to - from
  if (q === 0) return { x: r.x, y: r.y + from * r.h, w: r.w, h: part * r.h }
  if (q === 180) return { x: r.x, y: r.y + (1 - to) * r.h, w: r.w, h: part * r.h }
  // girato di 90° l'alto di chi legge è a destra, di 270° a sinistra
  if (q === 90) return { x: r.x + (1 - to) * r.w, y: r.y, w: part * r.w, h: r.h }
  return { x: r.x + from * r.w, y: r.y, w: part * r.w, h: r.h }
}

/** L'immagine di sfondo di un pezzo: dove sta e la sagoma che la ritaglia */
export interface BoxBackground {
  pic: BoxPicture
  rect: BoxRect
  /** Il ritaglio, come tracciato: il contorno del pezzo, o i riquadri dei lati scelti */
  clip: string
  /** Il verso di partenza: quello in cui si legge il lato da cui la figura si stende */
  base?: number
}

/**
 * Dove si stende lo sfondo di un pezzo: su tutto, linguette comprese ('all'), oppure sui lati
 * scelti, presi insieme. Ritorna il riquadro che li contiene e la sagoma, o null se nessuno dei
 * lati scelti è di questo pezzo.
 */
export function backgroundArea(
  over: 'all' | string[],
  outline: string,
  width: number,
  height: number,
  panels: { id: string; rect: BoxRect }[]
): { rect: BoxRect; clip: string } | null {
  if (over === 'all') return { rect: { x: 0, y: 0, w: width, h: height }, clip: outline }
  const mine = panels.filter((p) => over.includes(p.id)).map((p) => p.rect)
  if (mine.length === 0) return null
  const x0 = Math.min(...mine.map((r) => r.x))
  const y0 = Math.min(...mine.map((r) => r.y))
  const x1 = Math.max(...mine.map((r) => r.x + r.w))
  const y1 = Math.max(...mine.map((r) => r.y + r.h))
  return {
    rect: { x: r2(x0), y: r2(y0), w: r2(x1 - x0), h: r2(y1 - y0) },
    clip: mine.map((r) => `M${r2(r.x)} ${r2(r.y)} h${r2(r.w)} v${r2(r.h)} h${r2(-r.w)} Z`).join(' ')
  }
}

/** Lo sfondo disegnato: l'immagine riempie il suo riquadro ed è ritagliata sulla sagoma */
export function backgroundSvg(bg: BoxBackground, id: string): string {
  return (
    `<defs><clipPath id="${id}"><path d="${bg.clip}"/></clipPath></defs>` +
    `<g clip-path="url(#${id})" data-box="background">${face({ ...bg.pic, cover: bg.pic.cover ?? true }, bg.rect, bg.base ?? 0)}</g>`
  )
}

/** Tutte le immagini di un lato, una sull'altra */
export function faces(pics: BoxFaces, r: BoxRect, turn: number): string {
  return (Array.isArray(pics) ? pics : [pics]).map((p) => face(p, r, turn)).join('')
}

export interface BoxNotes {
  /** Sulla linguetta da incollare: «colla» */
  glue: string
  /** Accanto al bordo che riceve la linguetta: «incolla qui dietro la linguetta» */
  glueEdge: string
  /** Sulla linguetta che unisce i due pezzi: «A» e che cosa farne */
  join: string
  joinEdge: string
}

const esc = (s: string): string =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

/** Un'immagine dentro un riquadro, intera e centrata, con un margine */
function picture(href: string, r: BoxRect, cardW: number, cardH: number): string {
  return face({ href, w: cardW, h: cardH }, r, 0)
}

/**
 * Un'immagine su un lato, girata di `turn` gradi attorno al centro del lato: intera con un
 * margine, oppure a riempire il lato
 */
export function face(pic: BoxPicture, whole: BoxRect, base: number): string {
  const turn = base + (pic.turn ?? 0)
  const r =
    pic.from !== undefined || pic.to !== undefined
      ? slice(whole, turn, pic.from ?? 0, pic.to ?? 1)
      : whole
  const cx = r2(r.x + r.w / 2)
  const cy = r2(r.y + r.h / 2)
  // la fascia la decide il verso del lato; la figura può essere girata ancora dentro la sua
  const rotate = turn + (pic.spin ?? 0)
  // il riquadro visto da chi legge l'immagine dritta
  const flat = Math.abs(rotate) % 180 === 0
  const along = flat ? r.w : r.h
  const across = flat ? r.h : r.w
  const pad = pic.cover ? 0 : Math.min(3, across * 0.12)
  const k = pic.cover
    ? Math.max(along / pic.w, across / pic.h)
    : Math.min((along - 2 * pad) / pic.w, (across - 2 * pad) / pic.h)
  const w = pic.cover && !pic.free ? along : pic.w * k
  const h = pic.cover && !pic.free ? across : pic.h * k
  const ox = pic.dx ?? 0
  const oy = pic.dy ?? 0
  const rot = rotate ? ` transform="rotate(${rotate} ${cx} ${cy})"` : ''
  return `<image href="${esc(pic.href)}" x="${r2(cx - w / 2 + ox)}" y="${r2(cy - h / 2 + oy)}" width="${r2(w)}" height="${r2(h)}" preserveAspectRatio="xMidYMid ${pic.cover ? 'slice' : 'meet'}"${rot}/>`
}

/** Una scritta al centro di un riquadro, girata di `turn` gradi, che non esce dal lato lungo */
export function label(text: string, r: BoxRect, turn: number, ink: string, max: number): string {
  if (!text.trim()) return ''
  const along = turn % 180 === 0 ? r.w : r.h
  const across = turn % 180 === 0 ? r.h : r.w
  const size = r2(
    Math.max(2, Math.min(max, across * 0.5, ((along - 6) / Math.max(1, text.length)) * 1.8))
  )
  const cx = r2(r.x + r.w / 2)
  const cy = r2(r.y + r.h / 2)
  return `<text x="${cx}" y="${cy}" transform="rotate(${turn} ${cx} ${cy})" font-family="Inter, Helvetica, Arial, sans-serif" font-weight="700" font-size="${size}" fill="${esc(ink)}" text-anchor="middle" dominant-baseline="central">${esc(text)}</text>`
}

export const TURN: Record<BoxPanel, number> = {
  back: 0,
  front: 0,
  left: 90,
  right: -90,
  top: 180,
  bottom: 0
}

/** Una nota di montaggio: piccola, grigia, girata */
export function note(text: string, x: number, y: number, turn: number, size = 2.6): string {
  if (!text) return ''
  return `<text x="${r2(x)}" y="${r2(y)}" transform="rotate(${turn} ${r2(x)} ${r2(y)})" font-family="Inter, Helvetica, Arial, sans-serif" font-size="${size}" fill="#555555" text-anchor="middle" dominant-baseline="central" data-box="note">${esc(text)}</text>`
}

/** Tratteggio obliquo dentro un riquadro: la zona dove va la colla */
export function hatch(r: BoxRect, id: string): string {
  return (
    `<defs><pattern id="${id}" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
    `<line x1="0" y1="0" x2="0" y2="2.4" stroke="#9a9a9a" stroke-width="0.25"/></pattern></defs>` +
    `<rect x="${r2(r.x + 1)}" y="${r2(r.y + 4)}" width="${r2(Math.max(0, r.w - 2))}" height="${r2(Math.max(0, r.h - 8))}" fill="url(#${id})" data-box="glue"/>`
  )
}

/**
 * La fustella in SVG, in millimetri e a misura vera. `card` è la misura delle immagini di
 * davanti e dietro. Con `part` si disegna solo quel pezzo, con la sua linguetta e le sue note
 */
export function tuckBoxSvg(
  box: TuckBox,
  art: BoxArt,
  card: { w: number; h: number },
  part: BoxPart = { x0: 0, x1: box.width, join: 'none', width: box.width, height: box.height }
): string {
  const { panels } = box
  const parts: string[] = []
  // il primo pezzo si ferma un filo prima del taglio: lì corre il bordo del fondo, che è dell'altro
  const right = part.join === 'tab' ? r2(part.x1 - 0.15) : part.x1
  const cut = `M${part.x0} -1 H${right} V${box.height + 1} H${part.x0} Z`
  const split = part.join !== 'none'
  // più pezzi stanno nella stessa pagina: ognuno ha il suo ritaglio
  const clipId = `box-part-${Math.round(part.x0 * 100)}`
  const clip = split ? ` clip-path="url(#${clipId})"` : ''
  const yT = panels.front.y
  const yB = yT + panels.front.h
  parts.push(split ? `<defs><clipPath id="${clipId}"><path d="${cut}"/></clipPath></defs>` : '')
  parts.push(`<g${clip}>`)
  parts.push(
    `<path d="${box.cut}" fill="${esc(art.color || '#ffffff')}" stroke="none" data-box="fill"/>`
  )
  if (art.background)
    parts.push(backgroundSvg(art.background, `box-bg-${Math.round(part.x0 * 100)}`))
  ;(art.spreads ?? []).forEach((sp, i) =>
    parts.push(backgroundSvg(sp, `box-sp-${i}-${Math.round(part.x0 * 100)}`))
  )
  const shown = (p: BoxPanel): boolean =>
    panels[p].x + panels[p].w / 2 >= part.x0 && panels[p].x + panels[p].w / 2 <= part.x1
  const f = art.faces ?? {}
  const put = (p: BoxPanel, fallback: string): void => {
    if (!shown(p)) return
    parts.push(f[p] ? faces(f[p]!, panels[p], TURN[p]) : fallback)
  }
  put(
    'front',
    art.front
      ? picture(art.front, panels.front, card.w, card.h)
      : label(art.title, panels.front, 0, art.ink, 9)
  )
  put('back', art.back ? picture(art.back, panels.back, card.w, card.h) : '')
  put('left', label(art.title, panels.left, 90, art.ink, 7))
  put('right', label(art.title, panels.right, -90, art.ink, 7))
  // il coperchio si legge dal davanti: nella fustella stesa è capovolto
  put('top', label(art.title, panels.top, 180, art.ink, 6))
  put('bottom', label(art.note, panels.bottom, 0, art.ink, 5))
  // la linguetta da incollare: tratteggiata, con la sua nota
  if (art.notes && box.glue.x + box.glue.w / 2 >= part.x0 && box.glue.x <= part.x1) {
    parts.push(hatch(box.glue, 'box-glue'))
    parts.push(note(art.notes.glue, box.glue.x + box.glue.w / 2, box.glue.y + box.glue.h / 2, -90))
  }
  if (art.folds)
    for (const [x1, y1, x2, y2] of box.folds)
      parts.push(
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#808080" stroke-width="0.2" stroke-dasharray="1.5 1.5" data-box="fold"/>`
      )
  parts.push(
    `<path d="${box.cut}" fill="none" stroke="#000000" stroke-width="0.25" stroke-linejoin="round" data-box="cut"/>`
  )
  parts.push('</g>')
  // dove arriva la linguetta da incollare: fuori dal contorno, accanto al fianco destro
  if (art.notes && part.x1 >= box.width)
    parts.push(note(art.notes.glueEdge, box.width + NOTE_ROOM / 2, (yT + yB) / 2, 90))
  if (part.join === 'tab') {
    const x = part.x1
    const tab: BoxRect = { x, y: yT, w: JOIN_TAB, h: yB - yT }
    const d = `M${x} ${r2(yT)} L${r2(x + JOIN_TAB)} ${r2(yT + 4)} L${r2(x + JOIN_TAB)} ${r2(yB - 4)} L${x} ${r2(yB)}`
    parts.push(`<path d="${d} Z" fill="#ffffff" stroke="none"/>`)
    parts.push(hatch(tab, 'box-join'))
    parts.push(
      `<path d="${d}" fill="none" stroke="#000000" stroke-width="0.25" stroke-linejoin="round" data-box="join"/>`
    )
    parts.push(
      `<line x1="${x}" y1="${r2(yT)}" x2="${x}" y2="${r2(yB)}" stroke="#808080" stroke-width="0.2" stroke-dasharray="1.5 1.5" data-box="fold"/>`
    )
    parts.push(note(art.notes?.join ?? 'A', x + JOIN_TAB / 2, (yT + yB) / 2, -90))
  }
  if (part.join === 'edge') {
    // il bordo tagliato, e accanto la nota su dove va la linguetta A
    parts.push(
      `<line x1="${part.x0}" y1="${r2(yT)}" x2="${part.x0}" y2="${r2(yB)}" stroke="#000000" stroke-width="0.25" data-box="cut"/>`
    )
    parts.push(note(art.notes?.joinEdge ?? 'A', part.x0 - NOTE_ROOM / 2, (yT + yB) / 2, -90))
  }
  const left = part.join === 'edge' ? part.x0 - NOTE_ROOM : part.x0
  const width = part.join === 'none' ? box.width + (art.notes ? NOTE_ROOM : 0) : part.width
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${r2(width)}mm" height="${box.height}mm" ` +
    `viewBox="${r2(left - 0.5)} -0.5 ${r2(width + 1)} ${r2(box.height + 1)}">${parts.filter(Boolean).join('')}</svg>`
  )
}

/** Le pagine da stampare: ogni pezzo al suo posto sul foglio, a misura vera */
export function tuckBoxPages(
  box: TuckBox,
  art: BoxArt,
  card: { w: number; h: number },
  layout: BoxLayout,
  title: string
): string {
  const pages = layout.pages
    .map((page) => {
      const items = page
        .map(({ part, x, y }) => {
          const svg = tuckBoxSvg(box, art, card, part)
          // il riquadro dell'SVG ha mezzo millimetro in più per lato, per non tagliare il contorno
          const sized = svg
            .replace(/ width="([\d.]+)mm"/, (_, w) => ` width="${r2(Number(w) + 1)}mm"`)
            .replace(/ height="([\d.]+)mm"/, (_, h) => ` height="${r2(Number(h) + 1)}mm"`)
          return `<div style="position:absolute;left:${r2(x - 0.5)}mm;top:${r2(y - 0.5)}mm">${sized}</div>`
        })
        .join('')
      return `<section>${items}</section>`
    })
    .join('')
  return (
    `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>` +
    `@page{size:${layout.w}mm ${layout.h}mm;margin:0}html,body{margin:0;padding:0}` +
    `section{width:${layout.w}mm;height:${layout.h}mm;position:relative;overflow:hidden;page-break-after:always;break-after:page}` +
    `section:last-child{page-break-after:auto;break-after:auto}svg{display:block}` +
    `</style></head><body>${pages}</body></html>`
  )
}
