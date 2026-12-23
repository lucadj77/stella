import { copiesColumn } from './model/copies'
import { isPageSet } from './model/template'
import { safeName, uniqueNames } from './export'
import type { LoadedProject } from './project'
import { bindRow, rowToCard } from './model/bind'
import { plainText } from './model/markup'
import { systemOfSet } from './model/system'
import { cardTemplate } from './model/inherit'
import { dieOf } from './model/dice'
import type { PlaytestCatalog } from './playtest'

// Nomi delle righe di ogni set, per riconoscere i componenti sul tavolo di un playtest

const NAME_COLUMNS = /^(titolo|title|nome|name|carta|card|face|faccia)$/i
const ID_COLUMNS = /^(id|codice|code)$/i

/**
 * Per ogni set il nome dei file esportati e, per riga, codice, nome e copie. Il nome è il campo
 * etichetta del template, se c'è; altrimenti una colonna titolo/nome (o face/faccia, per i dadi)
 */
export function playtestCatalog(project: LoadedProject): PlaytestCatalog {
  // i documenti avanzati non vanno sul tavolo
  const usable = project.sets.filter(
    (s) =>
      s.data &&
      project.templates.some((t) => t.name === s.template) &&
      !isPageSet(s, project.templates)
  )
  const stems = uniqueNames(usable.map((s) => safeName(s.name)))
  return {
    project: project.file.name,
    sets: usable.map((s, i) => {
      const { headers, rows } = s.data!
      const tpl = project.templates.find((t) => t.name === s.template)!
      const idCol = headers.find((h) => ID_COLUMNS.test(h.trim()))
      const nameCol = headers.find((h) => NAME_COLUMNS.test(h.trim()))
      const die = dieOf(tpl)
      return {
        name: s.name,
        stem: stems[i],
        ...(die ? { die } : {}),
        rows: rows.map((row, k) => {
          const card = rowToCard(headers, row, copiesColumn(s))
          const own = cardTemplate(headers, row, tpl, project.templates, {
            variables: project.file.variables,
            system: { set: s.name }
          }).template
          // il campo nome del template, come nella lista del set: anche un livello calcolato
          const label = own.labelField
            ? (card.fields[own.labelField] ?? '').trim() ||
              plainText(
                bindRow(headers, row, tpl, project.templates, {
                  styles: project.file.styles,
                  variables: project.file.variables,
                  system: { ...systemOfSet(project.file, s), number: k + 1 }
                }).label
              ).trim()
            : ''
          const id = (idCol ? card.fields[idCol] : '')?.trim() || String(k + 1)
          const name = label || (nameCol ? (card.fields[nameCol] ?? '').trim() : '')
          return { n: k + 1, id, name, count: card.amount }
        })
      }
    })
  }
}
