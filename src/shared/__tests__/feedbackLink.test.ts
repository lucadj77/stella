import { describe, expect, it } from 'vitest'
import {
  FEEDBACK_PAGE,
  logWithAnswer,
  parseReplies,
  questionnaireUrl,
  replyCode
} from '../feedbackLink'

describe('feedback link', () => {
  it('puts everything after the # of the page', () => {
    const url = questionnaireUrl({
      id: 'Gioco 2026-12-12 10.00',
      game: 'Gioco',
      table: 'Tavolo',
      to: 'a@b.it',
      lang: 'it',
      questions: [{ text: 'Divertito? è', kind: 'scale', min: 1, max: 5 }]
    })
    expect(url.startsWith(`${FEEDBACK_PAGE}#`)).toBe(true)
    expect(url.split('#')[1]).toMatch(/^[A-Za-z0-9_-]+$/)
  })
  it('reads a reply even when the mail wrapped and quoted the code', () => {
    const code = replyCode({ id: 'Gioco 1', name: 'Anna', values: [4, 'Più carte', null] })
    const wrapped = code.replace(/(.{20})/g, '$1\n> ')
    const replies = parseReplies(`Ciao\n> ${wrapped}\nfine`)
    expect(replies).toEqual([{ id: 'Gioco 1', name: 'Anna', values: [4, 'Più carte', null] }])
  })
  it('reads several replies and skips broken codes', () => {
    const a = replyCode({ id: 'A', name: 'X', values: [1] })
    const b = replyCode({ id: 'B', name: 'Y', values: [2] })
    expect(parseReplies(`${a}\nSTELLA-FEEDBACK:zz!!:END\n${b}`).map((r) => r.id)).toEqual([
      'A',
      'B'
    ])
  })
  it('adds an answer to the first line of the log only', () => {
    const log = `${JSON.stringify({ action: 'start', table: 'Stella: T' })}\n{"n":1}\n`
    const out = logWithAnswer(log, [{ text: 'Q', kind: 'text' }], 'Anna', ['ok'], ['Red'])
    const [head, move] = out.split('\n')
    expect(JSON.parse(head).feedback.answers).toEqual([{ player: 'Anna', values: ['ok'] }])
    expect(move).toBe('{"n":1}')
    const again = logWithAnswer(out, [], 'Anna', ['no'])
    expect(JSON.parse(again.split('\n')[0]).feedback.answers).toEqual([
      { player: 'Anna', values: ['no'] }
    ])
  })
})

describe('answers line', () => {
  it('reads and writes the email of the table', async () => {
    const { tableFileSchema } = await import('../tableCheck')
    const { schemaSource } = await import('../tableSchema')
    const s = tableFileSchema('question "Q" text\nanswers "a@b.it"\n')
    expect(s.answersEmail).toBe('a@b.it')
    expect(schemaSource(s)).toContain('answers "a@b.it"')
    expect(tableFileSchema('answers "nope"\n').answersEmail).toBeUndefined()
  })
})
