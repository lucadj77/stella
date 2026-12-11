// Legge da YouTube le descrizioni dei video tutorial e riscrive i capitoli in src/shared/videos.json.
// Serve dopo ogni video nuovo o rifatto: i minuti dei collegamenti nell'app vengono da qui.
//
//   YOUTUBE_CLIENT_ID=… YOUTUBE_CLIENT_SECRET=… YOUTUBE_REFRESH_TOKEN=… node scripts/video/chapters.mjs
//
// Un capitolo è una riga della descrizione che comincia con un minuto (0:00, 12:34, 1:02:03).
// Il primo deve essere 0:00, come vuole YouTube. Un video senza capitoli resta con l'elenco vuoto.

import { readFileSync, writeFileSync } from 'node:fs'

const file = new URL('../../src/shared/videos.json', import.meta.url)
const data = JSON.parse(readFileSync(file, 'utf8'))

const env = (k) => {
  const v = process.env[k]
  if (!v) throw new Error(`manca ${k}`)
  return v
}

/** I capitoli di una descrizione: [secondi, titolo] */
export function parseChapters(description) {
  const out = []
  for (const line of description.split('\n')) {
    const m = /^\s*\(?(\d{1,2}(?::\d{2}){1,2})\)?\s*[-–—·]?\s*(.+?)\s*$/.exec(line)
    if (!m) continue
    const secs = m[1].split(':').reduce((a, p) => a * 60 + Number(p), 0)
    out.push([secs, m[2]])
  }
  return out.length && out[0][0] === 0 ? out : []
}

/** Il file con un video per blocco e un capitolo per riga, per leggere bene le differenze */
export function format(d) {
  const j = (x) => JSON.stringify(x)
  const chapters = (list) =>
    list.length ? `[\n${list.map((c) => `          ${j(c)}`).join(',\n')}\n        ]` : '[]'
  const video = (v) =>
    [
      '    {',
      `      "n": ${v.n},`,
      `      "title": ${j(v.title)},`,
      `      "id": ${j(v.id)},`,
      `      "chapters": {`,
      `        "it": ${chapters(v.chapters.it)},`,
      `        "en": ${chapters(v.chapters.en)}`,
      '      }',
      '    }'
    ].join('\n')
  return `{\n  "videos": [\n${d.videos.map(video).join(',\n')}\n  ]\n}\n`
}

async function token() {
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: env('YOUTUBE_CLIENT_ID'),
      client_secret: env('YOUTUBE_CLIENT_SECRET'),
      refresh_token: env('YOUTUBE_REFRESH_TOKEN'),
      grant_type: 'refresh_token'
    })
  })
  if (!r.ok) throw new Error(`token: ${r.status} ${await r.text()}`)
  return (await r.json()).access_token
}

async function main() {
  const access = await token()
  const ids = data.videos.flatMap((v) => [v.id.it, v.id.en])
  const desc = new Map()
  for (let i = 0; i < ids.length; i += 50) {
    const q = new URLSearchParams({ part: 'snippet', id: ids.slice(i, i + 50).join(',') })
    const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?${q}`, {
      headers: { Authorization: `Bearer ${access}` }
    })
    if (!r.ok) throw new Error(`videos: ${r.status} ${await r.text()}`)
    for (const item of (await r.json()).items) desc.set(item.id, item.snippet.description)
  }
  for (const v of data.videos) {
    for (const lang of ['it', 'en']) {
      const d = desc.get(v.id[lang])
      if (d === undefined)
        throw new Error(`video ${v.n} ${lang}: ${v.id[lang]} non trovato su YouTube`)
      v.chapters[lang] = parseChapters(d)
    }
    const [it, en] = [v.chapters.it.length, v.chapters.en.length]
    console.log(
      `${String(v.n).padStart(2)}  ${it} capitoli IT, ${en} EN${it !== en ? '  ← diversi' : ''}`
    )
  }
  writeFileSync(file, format(data))
}

if (import.meta.url === `file://${process.argv[1]}`) await main()
