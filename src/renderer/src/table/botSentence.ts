import { moveForm, ruleForm, type BotOutlineRule, type BotSideForm } from '../../../shared/botEdit'
import { lineForm } from '../../../shared/tableAutoForm'
import type { useI18n } from '../i18n/context'

// Una regola del profilo detta in parole: «Nel passo Prendi, se carte in mano > 5: prendi 1 da
// mercato, il più alto per costo». Serve a leggere il profilo senza aprire ogni mossa.

type T = ReturnType<typeof useI18n>['t']

const placeName = (t: T, p: string): string =>
  !p
    ? ''
    : p === 'hand'
      ? t('table.botEdit.hand')
      : p === '@this'
        ? t('table.botEdit.this')
        : p.replace(/^@/, '')

function sideWords(t: T, side: BotSideForm): string {
  const parts: string[] = []
  if (side.filters.trim()) parts.push(side.filters.trim())
  for (const c of side.crits)
    parts.push(
      c.kind === 'first' || c.kind === 'random'
        ? t(`table.botSay.crit.${c.kind}`)
        : t(`table.botSay.crit.${c.kind}`, { expr: c.expr })
    )
  return parts.join(', ')
}

/** Una mossa in parole */
export function moveSentence(t: T, raw: string): string {
  const f = moveForm(raw)
  if (!f) return raw
  if (f.verb === 'press') return t('table.botSay.press', { text: f.text })
  if (f.verb === 'pass' || f.verb === 'done') return t(`table.botSay.${f.verb}`)
  const n =
    !f.count || f.count === '1'
      ? t('table.botSay.one')
      : f.count === 'all'
        ? t('table.botSay.all')
        : f.count === 'each'
          ? t('table.botSay.each')
          : f.count === 'line'
            ? t('table.botSay.line')
            : f.count
  const from = placeName(
    t,
    f.verb === 'play' || f.verb === 'discard' ? f.src.place || 'hand' : f.src.place
  )
  let s = t(`table.botSay.verb.${f.verb as 'take' | 'play' | 'move' | 'flip' | 'discard'}`, {
    n,
    from
  })
  const which = sideWords(t, f.src)
  if (which) s += ` (${which})`
  if (f.keep.trim()) s += ' ' + t('table.botSay.keep', { n: f.keep.trim() })
  const to = f.dst.place || (f.verb === 'take' ? 'hand' : '')
  if (to && f.verb !== 'flip') {
    s += ' ' + t('table.botSay.to', { to: placeName(t, to) })
    const there = sideWords(t, f.dst)
    if (there) s += ` (${there})`
  }
  if (f.alt?.place) s += ', ' + t('table.botSay.else', { to: placeName(t, f.alt.place) })
  return s
}

/** Una condizione `if` in parole */
function condSentence(t: T, raw: string): string {
  const f = lineForm(raw)
  if (!f || f.kind !== 'if' || !f.subject) return raw.replace(/^if\s+/i, '')
  const subject = t(`table.flow.subject.${f.subject}`)
  const ref = f.ref ? ' ' + placeName(t, f.ref) : ''
  const value = f.expr ?? (f.value !== undefined ? String(f.value) : '')
  return `${subject}${ref} ${f.cmp ?? '>'} ${value}`.trim()
}

/** La regola intera: passo, condizioni, mosse e gruppi di alternative */
export function ruleSentence(t: T, rule: BotOutlineRule): string {
  const f = ruleForm(rule.text)
  const where = f.step ? t('table.botSay.step', { step: f.step }) : t('table.botSay.anyStep')
  const conds = rule.items.filter((x) => x.kind === 'if').map((x) => condSentence(t, x.text))
  const moves = rule.items
    .filter((x) => x.kind !== 'if')
    .map((x) => {
      if (x.kind === 'move') return moveSentence(t, x.text)
      const kind = x.text.split(/\s+/)[0].toLowerCase() === 'cycle' ? 'cycle' : 'either'
      const list = (x.children ?? []).map((c) => moveSentence(t, c.text))
      return t(`table.botSay.group.${kind}`, { list: list.join(t('table.botSay.or')) })
    })
  const head = conds.length
    ? `${where}, ${t('table.botSay.if', { conds: conds.join(t('table.botSay.and')) })}`
    : where
  const body = moves.length ? moves.join(t('table.botSay.then')) : t('table.botSay.nothing')
  return `${head}: ${body}${f.again ? ' ' + t('table.botSay.again') : ''}.`
}
