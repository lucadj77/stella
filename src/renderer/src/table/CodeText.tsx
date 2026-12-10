import { useRef } from 'react'
import { codeTokens } from './codeTokens'

/**
 * L'editor del codice del tavolo con i colori della sintassi: un textarea trasparente sopra un
 * <pre> colorato con lo stesso testo, che scorre con lui. I numeri di riga stanno nel margine a
 * sinistra del <pre>, uno per riga del file anche quando va a capo
 */

export default function CodeText({
  value,
  bad,
  onChange,
  onKeyDown
}: {
  value: string
  /** Le righe non capite, da 1 */
  bad: number[]
  onChange(v: string): void
  onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>): void
}): React.JSX.Element {
  const pre = useRef<HTMLPreElement>(null)
  const lines = value.split('\n')
  return (
    <div className="table-code-edit">
      <pre ref={pre} className="table-code-text table-code-colors" aria-hidden="true">
        {lines.map((l, i) => (
          <span
            key={i}
            data-n={i + 1}
            className={bad.includes(i + 1) ? 'code-line bad-line' : 'code-line'}
          >
            {codeTokens(l).map((tk, k) =>
              tk.kind === 'txt' ? (
                tk.text
              ) : (
                <span key={k} className={`tk-${tk.kind}`}>
                  {tk.text}
                </span>
              )
            )}
            {/* una riga vuota tiene la sua altezza */}
            {l ? null : '\u200b'}
          </span>
        ))}{' '}
      </pre>
      <textarea
        className="table-code-text table-code-input"
        spellCheck={false}
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={(e) => {
          if (!pre.current) return
          pre.current.scrollTop = e.currentTarget.scrollTop
          pre.current.scrollLeft = e.currentTarget.scrollLeft
        }}
        onKeyDown={onKeyDown}
      />
    </div>
  )
}
