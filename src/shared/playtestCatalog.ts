import { safeName, uniqueNames } from './export'
import type { LoadedProject } from './project'
import { rowToCard } from './model/bind'
import { cardTemplate } from './model/inherit'
import { dieOf } from './model/dice'
import type { PlaytestCatalog } from './playtest'

// Nomi delle righe di ogni set, per riconoscere i componenti sul tavolo di un playtest

const NAME_COLUMNS = /^(titolo|title|nome|name|carta|card|face|faccia)$/i
const ID_COLUMNS = /^(id|codice|code)$/i
/** Colonne di servizio: non dicono che cosa è la carta */
const SERVICE_COLUMNS = /^(amount|template|copie|quantità|quantita)$/i

/**
 * Per ogni set il nome dei file esportati e, per riga, codice, nome e copie. Il nome è il campo
 * etichetta del template, se c'è; altrimenti una colonna titolo/nome (o face/faccia, per i dadi);
 * altrimenti il set e il primo valore della riga
 */
export function playtestCatalog(project: LoadedProject): PlaytestCatalog {
  const usable = project.sets.filter(
    (s) => s.data && project.templates.some((t) => t.name === s.template)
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
          const card = rowToCard(headers, row)
          const own = cardTemplate(headers, row, tpl, project.templates).template
          const label = own.labelField ? (card.fields[own.labelField] ?? '').trim() : ''
          const id = (idCol ? card.fields[idCol] : '')?.trim() || String(k + 1)
          // senza etichetta né colonna nome: il set seguito dal primo valore che distingue la riga
          // (biglietti 2, meeple TTS drammatico), invece del numero di riga
          const other = nameCol
            ? ''
            : headers
                .filter(
                  (h) => h.trim() && !ID_COLUMNS.test(h.trim()) && !SERVICE_COLUMNS.test(h.trim())
                )
                .map((h) => (card.fields[h] ?? '').trim())
                .find(Boolean)
          const name =
            label ||
            (nameCol ? (card.fields[nameCol] ?? '').trim() : '') ||
            (other ? `${s.name} ${other}` : '')
          return { n: k + 1, id, name, count: card.amount }
        })
      }
    })
  }
}
