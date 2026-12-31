// Il controllo del lessico: le parole del gioco scritte in modi diversi fra i componenti e i
// documenti (shared/model/lexicon.ts), con la scelta di quale usare e il lessico del progetto.
import { useMemo, useState } from 'react'
import type { LoadedProject } from '../../../shared/project'
import {
  cleanLexicon,
  lexiconFindings,
  projectTexts,
  type LexiconEntry,
  type LexiconFinding,
  type TextPlace
} from '../../../shared/model/lexicon'
import { rowNames } from '../../../shared/model/openPoints'
import { Dialog } from '../editor/dialogs'
import { useI18n } from '../i18n/context'

const KINDS = ['avoid', 'case', 'near'] as const
/** Quanti punti si mostrano per riga prima di «e N in più» */
const SHOWN = 4

export default function LexiconDialog({
  project,
  onSave,
  onGo,
  onClose
}: {
  project: LoadedProject
  /** Il lessico nuovo del progetto */
  onSave(lexicon: LexiconEntry[]): void
  /** Apre il componente (riga da 1) o il documento */
  onGo(place: TextPlace): void
  onClose(): void
}): React.JSX.Element {
  const { t } = useI18n()
  const { sets, templates, documents } = project
  const lexicon = useMemo(() => project.file.lexicon ?? [], [project.file.lexicon])
  const [copied, setCopied] = useState(false)
  // le righe del lessico mentre si scrivono: le parole da non usare come testo con le virgole
  const [draft, setDraft] = useState<{ term: string; avoid: string }[] | null>(null)

  const findings = useMemo(
    () => lexiconFindings(projectTexts(sets, documents), lexicon),
    [sets, documents, lexicon]
  )
  const names = useMemo(
    () => new Map(sets.map((s) => [s.name, rowNames(s, templates)])),
    [sets, templates]
  )
  const placeText = (p: TextPlace): string =>
    p.kind === 'document'
      ? `${t('lexicon.document')} · ${p.name}`
      : t('lexicon.row', { set: p.set, card: names.get(p.set)?.[p.row - 1] ?? String(p.row) })

  const save = (next: LexiconEntry[]): void => {
    setCopied(false)
    onSave(cleanLexicon(next))
  }
  /** «Usa sempre questa»: l'altra forma entra fra quelle da non usare */
  const use = (term: string, other: string): void => {
    const key = term.toLocaleLowerCase()
    const at = lexicon.findIndex((e) => e.term.toLocaleLowerCase() === key)
    // la parola scelta non resta fra quelle da evitare di un'altra voce, né come voce a sé l'altra
    const rest = lexicon
      .filter((e, i) => i !== at && e.term.toLocaleLowerCase() !== other.toLocaleLowerCase())
      .map((e) => ({
        ...e,
        avoid: e.avoid.filter((a) => a.toLocaleLowerCase() !== key)
      }))
    const entry: LexiconEntry =
      at < 0
        ? { term, avoid: term.toLocaleLowerCase() === other.toLocaleLowerCase() ? [] : [other] }
        : { term: lexicon[at].term, avoid: [...lexicon[at].avoid, other] }
    // con la sola maiuscola diversa non c'è un'altra parola da evitare: vale la forma scelta
    save([...rest, entry])
  }
  /** «Vanno bene tutte e due»: la parola entra nel lessico da sola, e Stella non chiede più */
  const fine = (f: LexiconFinding): void =>
    save([
      ...lexicon,
      ...(f.kind === 'case'
        ? [{ term: f.term, avoid: [], anyCase: true }]
        : [{ term: f.other, avoid: [] }])
    ])

  const copy = async (): Promise<void> => {
    const lines: string[] = []
    for (const kind of KINDS) {
      const of = findings.filter((f) => f.kind === kind)
      if (!of.length) continue
      lines.push(t(`lexicon.kind.${kind}`))
      for (const f of of) {
        lines.push(
          '- ' +
            t('lexicon.line', { other: f.other, n: f.uses.length, term: f.term, m: f.termCount })
        )
        for (const u of f.uses) lines.push(`    ${placeText(u.place)}: ${u.snippet}`)
      }
      lines.push('')
    }
    await navigator.clipboard.writeText(lines.join('\n').trim())
    setCopied(true)
  }

  const rows = draft ?? lexicon.map((e) => ({ term: e.term, avoid: e.avoid.join(', ') }))
  const commit = (next: { term: string; avoid: string }[]): void => {
    setDraft(null)
    save(
      next.map((r) => ({
        term: r.term,
        avoid: r.avoid.split(','),
        // la scelta «vanno bene tutte e due» resta alla sua parola
        ...(lexicon.find((e) => e.term === r.term.trim())?.anyCase ? { anyCase: true } : {})
      }))
    )
  }

  return (
    <Dialog title={t('lexicon.title')} onClose={onClose}>
      <div className="lexicon-dialog dialog-form">
        <p className="muted small">{t('lexicon.intro')}</p>
        <div className="lexicon-head">
          <strong data-lexicon="count">{t('lexicon.count', { n: findings.length })}</strong>
          <button disabled={!findings.length} onClick={() => void copy()}>
            {copied ? t('lexicon.copied') : t('lexicon.copy')}
          </button>
        </div>
        <div className="lexicon-list">
          {!findings.length && <p className="muted">{t('lexicon.none')}</p>}
          {KINDS.map((kind) => {
            const of = findings.filter((f) => f.kind === kind)
            if (!of.length) return null
            return (
              <section key={kind} data-lexicon-kind={kind}>
                <h3>{t(`lexicon.kind.${kind}`)}</h3>
                {of.map((f) => (
                  <div
                    key={`${f.term}|${f.other}`}
                    className="lexicon-row"
                    data-lexicon-row={f.other}
                  >
                    <div className="lexicon-line">
                      <span>
                        {t('lexicon.line', {
                          other: f.other,
                          n: f.uses.length,
                          term: f.term,
                          m: f.termCount
                        })}
                      </span>
                      <span className="lexicon-choice">
                        <button data-lexicon="use" onClick={() => use(f.term, f.other)}>
                          {t('lexicon.use', { term: f.term })}
                        </button>
                        {f.kind !== 'avoid' && (
                          <>
                            <button data-lexicon="use-other" onClick={() => use(f.other, f.term)}>
                              {t('lexicon.useOther', { term: f.other })}
                            </button>
                            <button data-lexicon="fine" onClick={() => fine(f)}>
                              {t('lexicon.fine')}
                            </button>
                          </>
                        )}
                      </span>
                    </div>
                    <ul>
                      {f.uses.slice(0, SHOWN).map((u, i) => (
                        <li key={i}>
                          <button
                            className="link-button"
                            title={t('lexicon.go')}
                            onClick={() => onGo(u.place)}
                          >
                            {placeText(u.place)}
                          </button>
                          <span className="muted"> {u.snippet}</span>
                        </li>
                      ))}
                      {f.uses.length > SHOWN && (
                        <li className="muted">{t('lexicon.more', { n: f.uses.length - SHOWN })}</li>
                      )}
                    </ul>
                  </div>
                ))}
              </section>
            )
          })}
        </div>
        <details className="lexicon-words" open={!!lexicon.length || !!draft}>
          <summary>{t('lexicon.words')}</summary>
          <p className="muted small">{t('lexicon.wordsHint')}</p>
          {rows.map((r, i) => (
            <div key={i} className="lexicon-word" data-lexicon-word={r.term}>
              <input
                aria-label={t('lexicon.term')}
                placeholder={t('lexicon.term')}
                value={r.term}
                onChange={(e) =>
                  setDraft(rows.map((x, k) => (k === i ? { ...x, term: e.target.value } : x)))
                }
                onBlur={() => draft && commit(draft)}
              />
              <input
                aria-label={t('lexicon.avoid')}
                placeholder={t('lexicon.avoid')}
                value={r.avoid}
                onChange={(e) =>
                  setDraft(rows.map((x, k) => (k === i ? { ...x, avoid: e.target.value } : x)))
                }
                onBlur={() => draft && commit(draft)}
              />
              <button
                className="icon-btn"
                title={t('lexicon.remove')}
                onClick={() => commit(rows.filter((_, k) => k !== i))}
              >
                ✕
              </button>
            </div>
          ))}
          <button data-lexicon="add" onClick={() => setDraft([...rows, { term: '', avoid: '' }])}>
            {t('lexicon.add')}
          </button>
        </details>
      </div>
    </Dialog>
  )
}
