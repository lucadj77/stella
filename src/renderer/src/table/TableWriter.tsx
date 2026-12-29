// Il campo in cui si scrive sul tavolo: in una casella scrivibile di una carta o su un segnalino di
// testo. Sta in un foreignObject, quindi le misure sono in mm del tavolo.
import { useEffect, useRef, useState } from 'react'
import { CHAR_W, fitText, wrap } from './fitText'

/** Larghezza media di un carattere nel campo, un po' più di quella del testo scritto */
const EDIT_W = CHAR_W * 1.1

/** Quello che si sta scrivendo e dove */
export type TableWriting = {
  /** La chiave della casella o l'id del segnalino */
  id: string
  /** Il riquadro della casella o del segnalino, in mm del tavolo */
  x: number
  y: number
  w: number
  h: number
  text: string
  /** Su un segnalino di testo: il suo colore e quello del testo */
  note?: { fill: string; ink: string }
  /** Quanti pixel dello schermo fa un mm del tavolo, quando si è cominciato a scrivere */
  px: number
  /** Il riquadro della vista divisa in cui si scrive: il campo compare solo lì */
  pane: number
  /** Una casella scritta con la chiave di prima (id del livello): la scritta passa alla nuova */
  was?: string
  /** Un testo della carta: il testo di partenza, che lasciato com'è non diventa una scritta */
  base?: string
}

/** Il testo più piccolo che si scrive comodo, in pixel dello schermo */
const LEAST_PX = 15
/** La larghezza più piccola del fumetto, in pixel dello schermo */
const BUBBLE_PX = 240
/** Quanti caratteri tiene una casella e un segnalino (come nel tavolo) */
export const CELL_MAX = 200
export const NOTE_MAX = 1000

/**
 * Si scrive dentro la casella o il segnalino, col testo della misura e del carattere che avrà una
 * volta scritto. Se a questo ingrandimento quel testo sarebbe troppo piccolo per leggerlo, il campo
 * diventa un fumetto più grande: sotto la casella, che resta visibile, o sopra il segnalino.
 * Nelle caselle Invio conferma (Maiusc+Invio va a capo); nei segnalini Invio va a capo e conferma
 * ⌘/Ctrl+Invio. Esc e un clic fuori confermano sempre: l'annulla del tavolo torna indietro.
 */
export function TableWriter({
  writing,
  onDone
}: {
  writing: TableWriting
  onDone: (text: string) => void
}): React.JSX.Element {
  const [text, setText] = useState(writing.text)
  const ref = useRef<HTMLTextAreaElement>(null)
  const done = useRef(false)
  const finish = (value: string): void => {
    if (done.current) return
    done.current = true
    onDone(value)
  }
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.focus()
    // il cursore in fondo, per continuare a scrivere
    el.setSelectionRange(el.value.length, el.value.length)
  }, [])
  const note = writing.note
  // gli stessi margini del testo scritto (WrapText nei segnalini e nelle caselle)
  const padW = note ? 2 : 1
  const padH = note ? 1.5 : 0.6
  const fit = fitText(text || 'M', Math.max(writing.w - padW, 1), Math.max(writing.h - padH, 1))
  const least = LEAST_PX / Math.max(writing.px, 0.01)
  // la misura del testo scritto, o più grande se a questo ingrandimento non si leggerebbe
  const size = Math.max(fit.size, least)
  const lh = size * 1.15
  // le righe nella casella a quella misura (un po' larghe: il campo va a capo da sé)
  const perLine = Math.max(1, Math.floor((writing.w - padW) / (size * EDIT_W)))
  const inLines = size === fit.size ? fit.lines : wrap(text || 'M', perLine)
  // nella casella solo se il testo ci sta senza spezzare le parole
  const longest = Math.max(1, ...(text || 'M').split(/\s+/).map((x) => x.length))
  const bubble = inLines.length * lh > writing.h - padH || (size !== fit.size && longest > perLine)
  let box: { x: number; y: number; w: number; h: number }
  let top: number
  let side: number
  if (!bubble) {
    box = { x: writing.x, y: writing.y, w: writing.w, h: writing.h }
    side = padW / 2
    // il testo centrato in altezza, come quando è scritto
    top = Math.max((writing.h - inLines.length * lh) / 2, 0)
  } else {
    const w = Math.max(writing.w, BUBBLE_PX / writing.px)
    side = size * 0.5
    const lines = wrap(text || 'M', Math.max(1, Math.floor((w - side * 2) / (size * EDIT_W))))
    // un segnalino mostra almeno due righe: si vede che si può andare a capo
    const rows = Math.max(lines.length, note ? 2 : 1)
    const h = Math.max(note ? writing.h : 0, rows * lh + size * 0.6)
    const gap = 6 / writing.px
    box = {
      x: writing.x + writing.w / 2 - w / 2,
      y: note ? writing.y : writing.y + writing.h + gap,
      w,
      h
    }
    top = size * 0.3
  }
  return (
    <>
      {bubble && !note && (
        // la casella in cui si scrive resta visibile, segnata
        <rect
          className="table-writer-cell"
          x={writing.x}
          y={writing.y}
          width={writing.w}
          height={writing.h}
          rx={0.6}
          strokeWidth={2 / writing.px}
        />
      )}
      <foreignObject x={box.x} y={box.y} width={box.w} height={box.h} overflow="visible">
        <textarea
          ref={ref}
          className={`table-writer${note ? ' note' : ''}${bubble ? ' bubble' : ''}`}
          value={text}
          maxLength={note ? NOTE_MAX : CELL_MAX}
          spellCheck={false}
          style={{
            fontSize: size,
            lineHeight: 1.15,
            padding: `${top}px ${side}px 0`,
            borderRadius: bubble ? 4 / writing.px : note ? 1.5 : 0.6,
            borderWidth: (bubble ? 2 : 1.5) / writing.px,
            boxShadow: bubble ? `0 ${3 / writing.px}px ${12 / writing.px}px #0005` : undefined,
            ...(note ? { background: note.fill, color: note.ink, caretColor: note.ink } : {})
          }}
          onChange={(e) => setText(e.currentTarget.value)}
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Escape') {
              e.preventDefault()
              finish(e.currentTarget.value)
            } else if (e.key === 'Enter') {
              const confirm = e.metaKey || e.ctrlKey || (!note && !e.shiftKey)
              if (!confirm) return
              e.preventDefault()
              finish(e.currentTarget.value)
            }
          }}
          onBlur={(e) => finish(e.currentTarget.value)}
        />
      </foreignObject>
    </>
  )
}
