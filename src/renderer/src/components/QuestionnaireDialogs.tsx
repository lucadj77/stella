// Il questionario di fine partita per chi non era al tavolo, o vuole rispondere con calma: un
// link alla pagina del sito (le domande stanno nel link, il sito non legge né conserva niente) e,
// al ritorno, la mail con le risposte incollata qui.
import { useState } from 'react'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'
import { questionnaireUrl, type QuestionnaireLink } from '../../../shared/feedbackLink'

const EMAIL_KEY = 'feedback.email'
const looksLikeEmail = (s: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim())

export function SendQuestionsDialog({
  link,
  onClose
}: {
  link: Omit<QuestionnaireLink, 'to' | 'lang'> & { to?: string; contacts?: [string, string][] }
  onClose(): void
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const [email, setEmail] = useState(() => link.to ?? localStorage.getItem(EMAIL_KEY) ?? '')
  const contacts = link.contacts ?? []
  // i contatti che sono email vanno nella mail, in copia nascosta; i telefoni si leggono qui
  const mails = contacts.map(([, c]) => c).filter(looksLikeEmail)
  const [copied, setCopied] = useState(false)
  const ok = looksLikeEmail(email)
  const url = ok
    ? questionnaireUrl({
        id: link.id,
        game: link.game,
        table: link.table,
        questions: link.questions,
        to: email.trim(),
        lang
      })
    : ''
  const remember = (): void => {
    if (ok) localStorage.setItem(EMAIL_KEY, email.trim())
  }
  const copy = async (): Promise<void> => {
    remember()
    await navigator.clipboard.writeText(url)
    setCopied(true)
  }
  const mail = (): void => {
    remember()
    const subject = t('questionnaire.mailSubject', { game: link.game })
    const body = t('questionnaire.mailBody', { game: link.game, url })
    window.open(
      `mailto:?${mails.length ? `bcc=${mails.map(encodeURIComponent).join(',')}&` : ''}subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      '_blank'
    )
  }
  return (
    <Dialog title={t('questionnaire.sendTitle')} onClose={onClose} className="questionnaire-dialog">
      <p className="muted">{t('questionnaire.sendIntro', { n: link.questions.length })}</p>
      <label className="questionnaire-field">
        {t('questionnaire.email')}
        <input
          type="email"
          value={email}
          autoFocus={!email}
          placeholder={t('questionnaire.emailPlaceholder')}
          onChange={(e) => {
            setEmail(e.target.value)
            setCopied(false)
          }}
        />
      </label>
      <p className="muted">{t('questionnaire.privacy')}</p>
      {contacts.length > 0 && (
        <div className="questionnaire-contacts">
          <p className="muted">{t('questionnaire.contacts')}</p>
          <ul>
            {contacts.map(([p, c]) => (
              <li key={p}>
                {p}: {c}
              </li>
            ))}
          </ul>
        </div>
      )}
      {ok && (
        <input
          className="questionnaire-url"
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
        />
      )}
      <div className="dialog-buttons">
        <button disabled={!ok} onClick={() => void copy()}>
          {copied ? t('questionnaire.copied') : t('questionnaire.copyLink')}
        </button>
        <button className="primary" disabled={!ok} onClick={mail}>
          {t('questionnaire.writeMail')}
        </button>
      </div>
    </Dialog>
  )
}

export function PasteRepliesDialog({
  onAdd,
  onClose
}: {
  onAdd(text: string): Promise<{ added: { name: string; playtest: string }[]; missing: string[] }>
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string[] | null>(null)
  const add = async (): Promise<void> => {
    setBusy(true)
    try {
      const { added, missing } = await onAdd(text)
      setResult([
        ...added.map((a) => t('questionnaire.added', { name: a.name, playtest: a.playtest })),
        ...missing.map((m) => t('questionnaire.missing', { playtest: m })),
        ...(added.length || missing.length ? [] : [t('questionnaire.noCode')])
      ])
      if (added.length) setText('')
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog
      title={t('questionnaire.pasteTitle')}
      onClose={onClose}
      className="questionnaire-dialog"
    >
      <p className="muted">{t('questionnaire.pasteIntro')}</p>
      <textarea
        className="questionnaire-paste"
        value={text}
        autoFocus
        rows={10}
        onChange={(e) => {
          setText(e.target.value)
          setResult(null)
        }}
      />
      {result && (
        <ul className="questionnaire-result">
          {result.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      )}
      <div className="dialog-buttons">
        <button onClick={onClose}>{t('questionnaire.close')}</button>
        <button className="primary" disabled={busy || !text.trim()} onClick={() => void add()}>
          {t('questionnaire.add')}
        </button>
      </div>
    </Dialog>
  )
}
