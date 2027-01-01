// Prova completa dell'interfaccia: avvia l'app compilata (out/), apre una copia del progetto di
// esempio, cambia il nome di una carta dal modulo, salva e controlla il file dati, esporta un PDF
// da stampare a casa e controlla che ci sia. La usa il workflow Checks; in locale:
//   npx electron-vite build && npm i --no-save playwright-core && xvfb-run -a node scripts/e2e/smoke.mjs
// (su Mac e Windows senza xvfb-run). Esce con 1 al primo controllo che non passa.
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { MOD, check, require, run, step } from './lib.mjs'

const ExcelJS = require('exceljs')

await run(async ({ win, project }) => {
  step('open the example project')
  // il progetto si apre sulla Panoramica: la scheda del componente porta alle sue carte
  check((await win.locator('.area-tabs button').count()) === 5, 'the top bar shows the 5 areas')
  await win.locator('.home-chip[title="Specimens"]').click()
  await win.locator('.card-cell svg').first().waitFor({ timeout: 30000 })
  check((await win.locator('.card-cell').count()) === 10, 'the grid shows the 10 specimens')

  step('change the name of the first card in the form')
  const name = win.locator('.card-form textarea, .card-form input[type=text]').nth(0)
  await win.locator('.card-cell').first().click()
  const before = await name.inputValue()
  await name.fill(before + ' E2E')
  await win.waitForTimeout(500)
  check(
    (await win.locator('.card-cell').first().textContent()).includes('E2E'),
    'the grid shows the new name'
  )

  step('save and read the data file')
  await win.keyboard.press(`${MOD}+S`)
  const saved = async () => {
    const wb = new ExcelJS.Workbook()
    await wb.xlsx.readFile(join(project, 'data/cards.xlsx'))
    const cells = []
    wb.worksheets[0].eachRow((r) => r.eachCell((c) => cells.push(String(c.value ?? ''))))
    return cells.some((c) => c.includes('E2E'))
  }
  let written = false
  for (let i = 0; i < 30 && !written; i++) {
    await win.waitForTimeout(500)
    written = await saved().catch(() => false)
  }
  check(written, 'the new name is in data/cards.xlsx')
  check(
    (await win.getByRole('button', { name: 'Saved' }).count()) === 1,
    'the Save button says Saved'
  )

  step('export a PDF to print at home')
  await win
    .getByRole('button', { name: /^Export/ })
    .first()
    .click()
  await win.getByText('Print at home').first().click()
  await win.getByRole('button', { name: 'Export', exact: true }).last().click()
  const exportDir = join(project, 'export')
  const deadline = Date.now() + 60000
  let pdfs = []
  while (Date.now() < deadline) {
    pdfs = existsSync(exportDir) ? readdirSync(exportDir).filter((f) => f.endsWith('.pdf')) : []
    if (pdfs.length && statSync(join(exportDir, pdfs[0])).size > 10000) break
    await win.waitForTimeout(500)
  }
  check(pdfs.length > 0, 'a PDF is written in export/')
  check(statSync(join(exportDir, pdfs[0])).size > 10000, 'the PDF is not empty')
})
