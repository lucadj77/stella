import { isCommentLine, splitComment } from '../../../shared/tableSchema'

/** I colori della sintassi del codice di un tavolo */
export type Kind = 'kw' | 'str' | 'ref' | 'opt' | 'num' | 'field' | 'cm' | 'txt'

const TOKEN =
  /("(?:[^"\\]|\\.)*"?)|(@[\p{L}\p{N}_#%-]+)|(\{[^}\s]*\}?)|([\p{L}_][\p{L}\p{N}_.-]*)(=)|(-?\d+(?:[.,]\d+)?(?:[x,]-?\d+(?:[.,]\d+)?)*%?)(?![\p{L}])|(\s+)|([^\s"@{]+)/gu

/** Le parti colorate di una riga */
export function codeTokens(line: string): { kind: Kind; text: string }[] {
  if (isCommentLine(line)) return [{ kind: 'cm', text: line }]
  const { code, comment } = splitComment(line)
  const out: { kind: Kind; text: string }[] = []
  let first = true
  for (const m of code.matchAll(TOKEN)) {
    if (m[1]) out.push({ kind: 'str', text: m[1] })
    else if (m[2]) out.push({ kind: 'ref', text: m[2] })
    else if (m[3]) out.push({ kind: 'field', text: m[3] })
    else if (m[4]) out.push({ kind: 'opt', text: m[4] + m[5] })
    else if (m[6]) out.push({ kind: 'num', text: m[6] })
    else if (m[7]) {
      out.push({ kind: 'txt', text: m[7] })
      continue
    } else out.push({ kind: first ? 'kw' : 'txt', text: m[8] })
    first = false
  }
  if (comment !== undefined) out.push({ kind: 'cm', text: line.slice(code.length) })
  return out
}
