import CodeText from '../CodeText'
import type { TableCtl } from './useTableView'

/** Il codice dello schema accanto al tavolo */
export function CodePanel({ c }: { c: TableCtl }): React.ReactNode {
  const { closeCode, code, codeBad, codeCards, saveCode, setCode, t } = c
  return (
    <>
      {code && (
        <div className="table-code">
          <div className="table-code-bar">
            <strong>{code.doc}.table</strong>
            <button className="primary" disabled={code.text === code.saved} onClick={saveCode}>
              {t('table.code.saveKeys')}
            </button>
            <button onClick={() => void closeCode()}>{t('table.code.close')} (Esc)</button>
            <span className={codeBad.length ? 'table-code-bad' : 'muted'}>
              {codeBad.length
                ? t('table.code.bad', { lines: codeBad.join(', ') })
                : code.text === code.saved
                  ? t('table.code.ok')
                  : t('table.edit.unsaved')}
            </span>
          </div>
          {codeCards.length > 0 && (
            <ul className="table-code-cards">
              {codeCards.map((p, k) => (
                <li key={k}>
                  ⚠{' '}
                  {t('table.missingCardsLine', {
                    line: p.line,
                    ref: p.ref,
                    problem: t(p.message)
                  })}
                </li>
              ))}
            </ul>
          )}
          <CodeText
            value={code.text}
            bad={[...new Set([...codeBad, ...codeCards.map((p) => p.line)])]}
            onChange={(text) => setCode({ ...code, text })}
            onKeyDown={(e) => {
              e.stopPropagation()
              if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
                e.preventDefault()
                saveCode()
              } else if (e.key === 'Escape') {
                e.preventDefault()
                void closeCode()
              } else if (e.key === 'Tab') {
                // Tab rientra di due spazi (le righe delle automazioni)
                e.preventDefault()
                const el = e.currentTarget
                const a = el.selectionStart
                const next = code.text.slice(0, a) + '  ' + code.text.slice(el.selectionEnd)
                setCode({ ...code, text: next })
                requestAnimationFrame(() => el.setSelectionRange(a + 2, a + 2))
              }
            }}
          />
        </div>
      )}
    </>
  )
}
