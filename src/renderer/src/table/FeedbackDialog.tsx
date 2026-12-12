// Il modulo di fine partita: le domande scritte nel tavolo, a cui ogni giocatore risponde dal suo
// posto. Le risposte diventano una mossa `feedback` (non cambia il tavolo) e finiscono nel riassunto.
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import type { TableQuestion } from '../../../shared/tableSchema'
import type { FeedbackAnswer } from '../../../shared/table'

export default function FeedbackDialog({
  questions,
  seats,
  answered,
  ending,
  later,
  link,
  contacts,
  onAnswer,
  onContact,
  onEnd,
  onClose
}: {
  questions: TableQuestion[]
  /** I posti per cui chi guarda può rispondere: tutti quelli dei giocatori qui, o solo il suo */
  seats: { seat: number; name: string }[]
  /** I posti che hanno già risposto (e le risposte, per correggerle) */
  answered: Map<number, FeedbackAnswer[]>
  /** Con «Fine test»: chi ha risposto e chi no, e il pulsante che scrive il riassunto */
  ending?: { all: { seat: number; name: string }[] }
  /** Aperto dalla finestra del playtest, a partita finita: niente invito a rispondere dopo */
  later?: boolean
  /** Il link al questionario sul sito, per rispondere con calma; c'è se il tavolo ha un'email */
  link?: string
  /** Email o telefono lasciati da ogni posto, per ricevere il link più tardi */
  contacts?: Map<number, string>
  onAnswer(seat: number, answers: FeedbackAnswer[], contact?: string): void
  /** Salva solo il contatto, per ricevere il link e rispondere più tardi */
  onContact?(seat: number, contact: string): void
  onEnd?(): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  // si comincia dal primo posto che non ha ancora risposto
  const [seat, setSeat] = useState<number | null>(
    () => (seats.find((s) => !answered.has(s.seat)) ?? seats[0])?.seat ?? null
  )
  const [values, setValues] = useState<FeedbackAnswer[]>(() =>
    seat !== null && answered.has(seat) ? [...answered.get(seat)!] : questions.map(() => null)
  )
  const [contact, setContact] = useState(() => (seat !== null && contacts?.get(seat)) || '')
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)
  const pick = (s: number): void => {
    setSeat(s)
    setValues(answered.has(s) ? [...answered.get(s)!] : questions.map(() => null))
    setContact(contacts?.get(s) ?? '')
    setSaved(false)
  }
  const set = (i: number, v: FeedbackAnswer): void =>
    setValues((prev) => prev.map((x, k) => (k === i ? v : x)))
  const send = (): void => {
    if (seat === null) return
    onAnswer(seat, values, link ? contact.trim().slice(0, 120) : undefined)
    // si passa al prossimo posto che non ha risposto; se non ce ne sono si resta qui
    const next = seats.find((s) => s.seat !== seat && !answered.has(s.seat))
    if (next) pick(next.seat)
    else if (!ending) onClose()
  }
  const missing = ending?.all.filter((s) => !answered.has(s.seat)) ?? []
  return createPortal(
    <Dialog
      title={t('table.feedback.title')}
      onClose={onClose}
      className="table-sim-backdrop table-feedback-backdrop"
    >
      <div className="table-feedback">
        {ending && onEnd && (
          <div className="table-feedback-top">
            <button
              className="table-feedback-summary"
              title={t('table.feedback.endHint')}
              onClick={onEnd}
            >
              {t('table.feedback.end')}
            </button>
          </div>
        )}
        {seats.length > 1 && (
          <label className="table-feedback-seat">
            {t('table.feedback.who')}
            <select value={seat ?? ''} onChange={(e) => pick(Number(e.target.value))}>
              {seats.map((s) => (
                <option key={s.seat} value={s.seat}>
                  {answered.has(s.seat) ? `✓ ${s.name}` : s.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {seats.length === 1 && <p className="muted">{seats[0].name}</p>}
        {seat !== null && (
          <ol className="table-feedback-questions">
            {questions.map((q, i) => (
              <li key={i}>
                <span className="table-feedback-q">{q.text}</span>
                {q.kind === 'scale' && (
                  <span className="table-feedback-scale" role="radiogroup" aria-label={q.text}>
                    {Array.from(
                      { length: (q.max ?? 5) - (q.min ?? 1) + 1 },
                      (_, k) => (q.min ?? 1) + k
                    ).map((n) => (
                      <button
                        key={n}
                        role="radio"
                        aria-checked={values[i] === n}
                        className={values[i] === n ? 'active' : undefined}
                        onClick={() => set(i, values[i] === n ? null : n)}
                      >
                        {n}
                      </button>
                    ))}
                  </span>
                )}
                {q.kind === 'choice' && (
                  <span className="table-feedback-scale" role="radiogroup" aria-label={q.text}>
                    {(q.options ?? []).map((o) => (
                      <button
                        key={o}
                        role="radio"
                        aria-checked={values[i] === o}
                        className={values[i] === o ? 'active' : undefined}
                        onClick={() => set(i, values[i] === o ? null : o)}
                      >
                        {o}
                      </button>
                    ))}
                  </span>
                )}
                {q.kind === 'text' && (
                  <textarea
                    rows={2}
                    value={typeof values[i] === 'string' ? (values[i] as string) : ''}
                    onChange={(e) => set(i, e.target.value || null)}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                )}
              </li>
            ))}
          </ol>
        )}
        {link && seat !== null && (
          <div className="table-feedback-link">
            <p className="muted small">{t('table.feedback.linkIntro')}</p>
            <div className="table-feedback-link-row">
              <input readOnly value={link} onFocus={(e) => e.target.select()} />
              <button
                onClick={() => void navigator.clipboard.writeText(link).then(() => setCopied(true))}
              >
                {copied ? t('questionnaire.copied') : t('questionnaire.copyLink')}
              </button>
            </div>
            <label className="table-feedback-contact">
              {t('table.feedback.contact')}
              <input
                value={contact}
                maxLength={120}
                placeholder={t('table.feedback.contactPlaceholder')}
                onChange={(e) => {
                  setContact(e.target.value)
                  setSaved(false)
                }}
                onKeyDown={(e) => e.stopPropagation()}
              />
            </label>
            {onContact && (
              <div className="table-feedback-link-row">
                <button
                  disabled={!contact.trim() || saved}
                  title={t('table.feedback.saveContactHint')}
                  onClick={() => {
                    onContact(seat, contact.trim().slice(0, 120))
                    setSaved(true)
                  }}
                >
                  {saved ? t('table.feedback.contactSaved') : t('table.feedback.saveContact')}
                </button>
              </div>
            )}
          </div>
        )}
        {ending && (
          <p className="muted table-feedback-status">
            {missing.length
              ? t('table.feedback.missing', { names: missing.map((s) => s.name).join(', ') })
              : t('table.feedback.allAnswered')}
          </p>
        )}
        {!later && <p className="muted small">{t('table.feedback.optional')}</p>}
        <div className="dialog-buttons">
          {!ending && !later && (
            <button
              onClick={() => {
                // il contatto scritto e non ancora salvato si tiene anche così
                if (seat !== null && link && onContact && contact.trim() && !saved)
                  onContact(seat, contact.trim().slice(0, 120))
                onClose()
              }}
            >
              {t('table.feedback.later')}
            </button>
          )}
          {seat !== null && (
            <button className="primary" onClick={send}>
              {answered.has(seat) ? t('table.feedback.update') : t('table.feedback.send')}
            </button>
          )}
        </div>
      </div>
    </Dialog>,
    document.body
  )
}
