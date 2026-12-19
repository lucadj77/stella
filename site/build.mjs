// Costruisce il sito di presentazione in una cartella: index.html (italiano), en/index.html, stile, script,
// immagini (logo e screenshot presi dalla guida). Uso: node site/build.mjs <cartella di uscita>
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { contactKey, playlists, promoVideos, texts, videoGroups, videos } from './texts.mjs'

const here = new URL('.', import.meta.url).pathname
const repo = new URL('..', import.meta.url).pathname
const out = process.argv[2] || `${repo}pages`
const template = readFileSync(`${here}template.html`, 'utf8')
const contactTemplate = readFileSync(`${here}contact.html`, 'utf8')
const tableTemplate = readFileSync(`${here}table.html`, 'utf8')
const codesignTemplate = readFileSync(`${here}codesign.html`, 'utf8')
const privacyTemplate = readFileSync(`${here}privacy.html`, 'utf8')
const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
// testo già scappato con i link scritti come [testo](indirizzo)
const links = (s) => esc(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
// la pagina Code signing policy (nata per la domanda a SignPath Foundation; oggi dice che le versioni non sono firmate)
const CODESIGN_DIR = { en: 'code-signing-policy/', it: 'it/code-signing-policy/' }
// informativa sulla privacy (chiesta da Google per StellaSync)
const PRIVACY_DIR = { en: 'privacy/', it: 'it/privacy/' }
// indirizzo pubblico del sito: serve a canonical, hreflang, sitemap e dati strutturati
const SITE = 'https://stella.lucadj.eu/'
// le pagine pubbliche, con la cartella inglese e quella italiana (la home inglese è la radice)
const PAGES = {
  home: { en: '', it: 'it/' },
  table: { en: 'table/', it: 'it/table/' },
  contact: { en: 'contact/', it: 'it/contact/' },
  codesign: CODESIGN_DIR,
  privacy: PRIVACY_DIR
}
// righe del <head> per i motori di ricerca: indirizzo canonico, versioni nelle due lingue
// (l'inglese è anche quella predefinita) e indirizzo per le anteprime dei link
const seoHead = (page, lang) =>
  [
    `<link rel="canonical" href="${SITE}${PAGES[page][lang]}" />`,
    `<link rel="alternate" hreflang="en" href="${SITE}${PAGES[page].en}" />`,
    `<link rel="alternate" hreflang="it" href="${SITE}${PAGES[page].it}" />`,
    `<link rel="alternate" hreflang="x-default" href="${SITE}${PAGES[page].en}" />`,
    `<meta property="og:url" content="${SITE}${PAGES[page][lang]}" />`,
    `<meta property="og:site_name" content="Stella Game Center" />`
  ].join('\n    ')
// dati strutturati della home: dicono a Google che il sito si chiama Stella Game Center e che
// descrive un programma gratuito per Mac, Windows e Linux
const jsonLd = (lang, t) =>
  `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE}#website`,
        name: 'Stella Game Center',
        alternateName: 'Stella',
        url: SITE,
        inLanguage: ['en', 'it']
      },
      {
        '@type': 'SoftwareApplication',
        name: 'Stella Game Center',
        alternateName: 'Stella',
        description: t.description,
        url: `${SITE}${PAGES.home[lang]}`,
        inLanguage: lang,
        applicationCategory: 'DesignApplication',
        operatingSystem: 'macOS, Windows, Linux',
        downloadUrl: 'https://github.com/lucadj77/stella/releases/latest',
        image: `${SITE}img/${lang}/progetto.jpg`,
        license: 'https://www.gnu.org/licenses/gpl-3.0.html',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        author: { '@type': 'Person', name: 'Luca Di Gialleonardo' },
        sameAs: [
          'https://github.com/lucadj77/stella',
          'https://www.youtube.com/@lucadjit',
          'https://discord.gg/bkP3a3CwkP'
        ]
      }
    ]
  }).replace(/</g, '\\u003c')}</script>`
// bandierine nel tasto della lingua, disegnate qui per non dipendere dalle emoji del sistema
const FLAGS = {
  it: '<svg class="flag" viewBox="0 0 3 2" width="21" height="14" aria-hidden="true"><rect width="1" height="2" fill="#009246"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#ce2b37"/></svg>',
  en: '<svg class="flag" viewBox="0 0 60 30" width="21" height="14" aria-hidden="true"><clipPath id="f"><rect width="60" height="30"/></clipPath><g clip-path="url(#f)"><rect width="60" height="30" fill="#012169"/><path d="M0 0l60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30M60 0L0 30" stroke="#c8102e" stroke-width="2"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#c8102e" stroke-width="6"/></g></svg>'
}
// le foto del sito, fatte sul progetto Wunderkammer (non quelle della guida)
const shots = ['progetto.jpg', 'editor.jpg', 'documento.jpg', 'griglia.jpg']
// icone delle funzioni, a linea, nel colore della funzione (currentColor)
const icon = (d) =>
  `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const ICONS = [
  // livelli: tre carte sfalsate
  icon(
    '<rect x="3" y="9" width="12" height="12" rx="2"/><path d="M7 6h12v12"/><path d="M11 3h10v10"/>'
  ),
  // foglio: tabella
  icon(
    '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/>'
  ),
  // testo con markup
  icon('<path d="M4 18V6h5l3 6 3-6h5v12"/><path d="M4 18h4M16 18h4"/>'),
  // dado
  icon(
    '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>'
  ),
  // regolamento: libro aperto
  icon(
    '<path d="M12 6c-2-1.5-4.5-2-8-2v14c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4c-3.5 0-6 .5-8 2z"/><path d="M12 6v14"/>'
  ),
  // importa: freccia dentro una cartella
  icon(
    '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 10v6M9.5 13.5 12 16l2.5-2.5"/>'
  ),
  // tavolo di gioco: piano con due pedine
  icon(
    '<rect x="3" y="11" width="18" height="9" rx="2"/><circle cx="9" cy="6.5" r="2"/><path d="M7.5 11l1.5-2.5 1.5 2.5"/><circle cx="15" cy="6.5" r="2"/><path d="M13.5 11l1.5-2.5 1.5 2.5"/>'
  ),
  // playtest: grafico a barre
  icon(
    '<path d="M4 20h16"/><rect x="6" y="11" width="3" height="7"/><rect x="11" y="6" width="3" height="12"/><rect x="16" y="9" width="3" height="9"/>'
  ),
  // per cominciare: freccia di avvio in un cerchio
  icon('<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z"/>')
]
// icone della sezione sui dati locali: computer con lucchetto, documento, cartella con freccia
const LOCAL_ICONS = [
  icon(
    '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><rect x="9" y="10" width="6" height="4" rx="1"/><path d="M10.5 10V8.5a1.5 1.5 0 0 1 3 0V10"/>'
  ),
  icon('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/>'),
  icon(
    '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 14h6M13 11.5 15.5 14 13 16.5"/>'
  )
]
// fregio delle sezioni: le cinque carte della stella, in fila
const ORNAMENT = `<svg class="ornament" viewBox="0 0 92 18" width="92" height="18" aria-hidden="true">${[
  '#a33a2a',
  '#c9c7f3',
  '#e5b400',
  '#2f5da8',
  '#8c9c7a'
]
  .map(
    (c, i) =>
      `<rect x="${i * 19}" y="${i % 2 ? 3 : 0}" width="14" height="14" rx="3" fill="${c}" transform="rotate(${i % 2 ? -8 : 8} ${i * 19 + 7} ${i % 2 ? 10 : 7})"/>`
  )
  .join('')}</svg>`

mkdirSync(`${out}/img/it`, { recursive: true })
mkdirSync(`${out}/img/en`, { recursive: true })
mkdirSync(`${out}/it`, { recursive: true })
for (const f of ['style.css', 'site.js', 'contact.js']) cpSync(`${here}${f}`, `${out}/${f}`)
cpSync(`${here}fonts`, `${out}/fonts`, { recursive: true })
// pagina nascosta con i conteggi dei download (nessun link dal sito, noindex)
cpSync(`${here}dcount`, `${out}/dcount`, { recursive: true })
// il questionario di fine partita mandato per link: le domande stanno nel # (nessun link dal sito)
cpSync(`${here}feedback`, `${out}/feedback`, { recursive: true })
// i progetti dimostrativi dei video di approfondimento
cpSync(`${here}progetti`, `${out}/progetti`, { recursive: true })
// lo short in loop in cima alla home (senza audio)
cpSync(`${here}video`, `${out}/video`, { recursive: true })
for (const f of [
  'stella.svg',
  'predigarama.png',
  'tavolo-it.jpg',
  'tavolo-en.jpg',
  'wunderkammer-it.jpg',
  'wunderkammer-en.jpg'
])
  cpSync(`${here}img/${f}`, `${out}/img/${f}`)
for (const lang of ['it', 'en'])
  for (const f of shots) cpSync(`${here}img/shots/${lang}/${f}`, `${out}/img/${lang}/${f}`)

// lo short promozionale su YouTube (con la musica)
const SHORTS = {
  it: 'https://youtube.com/shorts/0KvUnGmKd9g',
  en: 'https://youtube.com/shorts/4naErBrHKqU'
}

// copertine dei video copiate nel sito durante la costruzione: chi visita non scarica niente da YouTube
// finché non apre un video. Se il download non riesce resta l'indirizzo di YouTube.
const ytId = (url) => (url.match(/(?:v=|youtu\.be\/)([\w-]+)/) || [])[1]
const thumbs = {}
mkdirSync(`${out}/img/yt`, { recursive: true })
for (const id of videos.flatMap((v) => Object.values(v.url).map(ytId)).filter(Boolean)) {
  try {
    // maxresdefault è 16:9 come la copertina; hqdefault è 4:3 con due bande nere, solo se manca l'altra
    let res = await fetch(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`)
    if (!res.ok) res = await fetch(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`)
    if (!res.ok) throw new Error(res.status)
    writeFileSync(`${out}/img/yt/${id}.jpg`, Buffer.from(await res.arrayBuffer()))
    thumbs[id] = `img/yt/${id}.jpg`
  } catch (e) {
    console.warn(`copertina di ${id} non scaricata (${e.message}): resta quella di YouTube`)
  }
}

/** La copertina di un video con titolo, durata e riga di presentazione; root porta alla radice del sito */
const videoCard = (v, lang, root) => {
  const id = ytId(v.url[lang])
  const thumb = id
    ? `<img src="${thumbs[id] ? root + thumbs[id] : `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`}" alt="" loading="lazy">`
    : esc(v[lang])
  return `<a class="video" href="${esc(v.url[lang])}"><div class="thumb">${thumb}</div><div class="meta"><h4><span class="num">${v.n}</span> ${esc(v[lang])}</h4><span>${v.minutes} min</span></div><p>${esc(v.about[lang])}</p></a>`
}

for (const lang of ['it', 'en']) {
  const t = texts[lang]
  const data = {
    ...t,
    flag: FLAGS[t.otherLang],
    toTop: lang === 'it' ? 'Torna a inizio pagina' : 'Back to top',
    zoomClose: lang === 'it' ? 'Chiudi' : 'Close',
    guideDir: lang === 'it' ? 'guida' : 'guide',
    guideDirOther: lang === 'it' ? 'guide' : 'guida',
    playlistHref: playlists[lang],
    // il canale con la richiesta di iscrizione già aperta
    channelHref: 'https://www.youtube.com/@lucadjit?sub_confirmation=1',
    tableHref: 'table/',
    seoHead: seoHead('home', lang),
    jsonLd: jsonLd(lang, t),
    codesignHref: `${t.root}${CODESIGN_DIR[lang]}`,
    privacyHref: `${t.root}${PRIVACY_DIR[lang]}`,
    tableImg: `${t.root}img/tavolo-${lang}.jpg`,
    wunderImg: `${t.root}img/wunderkammer-${lang}.jpg`,
    heroVideo: `${t.root}video/stella-${lang}`,
    webVideo: `${t.root}video/mobile-${lang}`,
    'web.steps': t.web.steps
      .map(([h, p]) => `<li><strong>${esc(h)}</strong> ${esc(p)}</li>`)
      .join('\n'),
    'web.syncLink': t.web.syncHref
      ? ` · <a href="${esc(t.web.syncHref)}">${esc(t.web.sync)}</a>`
      : '',
    shortHref: SHORTS[lang],
    wunderHref: videos.find((v) => v.n === 1)?.url[lang] ?? '#tutorial',
    wunderZip: `${t.root}progetti/${lang === 'it' ? 'meraviglie' : 'marvels'}.zip`,
    // alcuni video della serie di Meraviglie, nella sezione dedicata della home
    wunderVideos: promoVideos
      .map((n) => videos.find((v) => v.n === n))
      .filter((v) => v && v.url[lang])
      .map((v) => videoCard(v, lang, t.root))
      .join('\n'),
    installHref:
      lang === 'it'
        ? 'https://github.com/lucadj77/stella/blob/main/docs/guida/README.md#installare-stella'
        : 'https://github.com/lucadj77/stella/blob/main/docs/guide/README.md#installing-stella',
    ornament: ORNAMENT,
    'features.items': t.features.items
      .map(
        ([h, p], i) =>
          `<div class="feature"><div class="icon">${ICONS[i] ?? ''}</div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`
      )
      .join('\n'),
    'local.items': t.local.items
      .map(
        ([h, p], i) =>
          `<div class="local-item"><div class="icon">${LOCAL_ICONS[i]}</div><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></div>`
      )
      .join('\n'),
    'shots.items': t.shots.items
      .map(
        ([f, c]) =>
          `<figure><img class="zoomable" src="${t.img}${f}" alt="${esc(c)}" loading="lazy"><figcaption>${esc(c)}</figcaption></figure>`
      )
      .join('\n'),
    // gli short verticali: una locandina che porta a YouTube (niente lettore incorporato)
    'shots.shorts': t.shots.shorts
      .map(
        ([k, id, c]) =>
          `<a class="short" href="https://youtube.com/shorts/${id}"><span class="short-poster"><img src="${t.root}video/shorts/${k}-${lang}.jpg" alt="" width="360" height="640" loading="lazy"><span class="short-play" aria-hidden="true">▶</span></span><span class="short-title">${esc(c)}</span></a>`
      )
      .join('\n'),
    // un gruppo per riga di videoGroups, solo con i video già su YouTube; i gruppi vuoti non compaiono
    videos:
      videos.length && videos.some((v) => v.url[lang])
        ? Object.entries(videoGroups)
            .map(([key, ns]) => {
              const items = ns
                .map((n) => videos.find((v) => v.n === n))
                .filter((v) => v && v.url[lang])
              if (!items.length) return ''
              const [title, text] = t.tutorial.groups[key]
              const cards = items.map((v) => videoCard(v, lang, t.root)).join('\n')
              // a fisarmonica: con lo stesso name si apre un gruppo alla volta; Inizia qui parte aperto
              const count = `${items.length} ${lang === 'en' && items.length > 1 ? 'videos' : 'video'}`
              // i progetti da scaricare stanno sotto le copertine: un link dentro il link del video non si può
              const projects = items
                .filter((v) => v.project)
                .map(
                  (v) =>
                    `<p class="video-project"><a href="${t.root}${v.project[lang]}" download>${esc(t.tutorial.project.replace('{n}', v.n))}</a></p>`
                )
                .join('')
              return `<details class="video-group${key === 'start' ? ' start' : ''}" name="video-groups"${key === 'start' ? ' open' : ''}><summary><h3>${esc(title)} <span class="count">(${count})</span></h3><p class="group-text">${esc(text)}</p></summary><div class="videos">${cards}</div>${projects}</details>`
            })
            .join('\n')
        : `<p>${esc(t.tutorial.soon)}</p>`,
    downloadJson: JSON.stringify({
      zoomOpen: lang === 'it' ? 'Clic per ingrandire' : 'Click to enlarge',
      ...t.download,
      download: t.hero.download,
      downloadGeneric: t.hero.downloadGeneric,
      version: t.hero.version
    })
  }
  const render = (tpl, d) => {
    const get = (key) => {
      if (key in d) return typeof d[key] === 'string' ? d[key] : ''
      const v = key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), d)
      if (typeof v !== 'string') throw new Error(`chiave mancante nel template: ${key}`)
      return v
    }
    return tpl.replace(/\{\{([\w.]+)\}\}/g, (_, key) => (raw.has(key) ? get(key) : esc(get(key))))
  }
  const raw = new Set([
    'seoHead',
    'jsonLd',
    'features.items',
    'web.steps',
    'web.syncLink',
    'local.items',
    'shots.items',
    'shots.shorts',
    'videos',
    'downloadJson',
    'contactJson',
    'flag',
    'ornament',
    'tableDoors',
    'tableSections',
    'tableVideos',
    'codesignSections',
    'privacySections',
    'wunderVideos'
  ])
  const html = render(template, data)
  // pagina dei contatti: contact/ in inglese, it/contact/ in italiano
  const contactDir = lang === 'en' ? `${out}/contact` : `${out}/it/contact`
  mkdirSync(contactDir, { recursive: true })
  writeFileSync(
    `${contactDir}/index.html`,
    render(contactTemplate, {
      ...data,
      root: lang === 'en' ? '../' : '../../',
      home: '../',
      codesignHref: `${lang === 'en' ? '../' : '../../'}${CODESIGN_DIR[lang]}`,
      privacyHref: `${lang === 'en' ? '../' : '../../'}${PRIVACY_DIR[lang]}`,
      seoHead: seoHead('contact', lang),
      contactOtherHref: lang === 'en' ? '../it/contact/' : '../../contact/',
      contactKey,
      contactJson: JSON.stringify({
        ...t.contact,
        lang,
        defaultSubject: lang === 'it' ? 'Messaggio da' : 'Message from'
      }).replace(/</g, '\\u003c')
    })
  )
  // pagina del tavolo di gioco: table/ in inglese, it/table/ in italiano
  const tp = t.tablePage
  const tableDir = lang === 'en' ? `${out}/table` : `${out}/it/table`
  const tableRoot = lang === 'en' ? '../' : '../../'
  // il tavolo di gioco di Stella: i video dopo quello su Tabletop Simulator
  const tableVideos = videoGroups.play
    .filter((n) => n !== 20)
    .map((n) => videos.find((v) => v.n === n))
    .filter((v) => v && v.url[lang])
  mkdirSync(tableDir, { recursive: true })
  writeFileSync(
    `${tableDir}/index.html`,
    render(tableTemplate, {
      ...data,
      root: tableRoot,
      home: '../',
      codesignHref: `${tableRoot}${CODESIGN_DIR[lang]}`,
      privacyHref: `${tableRoot}${PRIVACY_DIR[lang]}`,
      seoHead: seoHead('table', lang),
      tableOtherHref: lang === 'en' ? '../it/table/' : '../../table/',
      tableImg: `${tableRoot}img/tavolo-${lang}.jpg`,
      guideHref:
        lang === 'it'
          ? 'https://github.com/lucadj77/stella/blob/main/docs/guida/README.md#13-il-tavolo-di-gioco'
          : 'https://github.com/lucadj77/stella/blob/main/docs/guide/README.md#13-the-game-table',
      betaHref: 'https://github.com/lucadj77/stella/releases',
      projectFullHref: `${tableRoot}progetti/${lang === 'it' ? 'bottega.zip' : 'workshop.zip'}`,
      projectStartHref: `${tableRoot}progetti/${lang === 'it' ? 'bottega-inizio.zip' : 'workshop-start.zip'}`,
      tableDoors: tp.doors
        .map(([h, p, id]) => `<a class="door" href="#${id}"><h3>${esc(h)}</h3><p>${esc(p)}</p></a>`)
        .join('\n'),
      tableSections: ['play', 'prepare', 'online']
        .map(
          (k) =>
            `<section id="${k}" class="table-steps"><h2>${esc(tp[k].title)}</h2><ol>${tp[k].steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section>`
        )
        .join('\n'),
      tableVideos: tableVideos.length
        ? `<div class="videos">${tableVideos.map((v) => videoCard(v, lang, tableRoot)).join('\n')}</div>`
        : `<p>${esc(t.tutorial.soon)}</p>`
    })
  )
  // pagina Code signing policy: code-signing-policy/ in inglese, it/code-signing-policy/ in italiano
  const codesignDir = `${out}/${CODESIGN_DIR[lang]}`
  const codesignRoot = lang === 'en' ? '../' : '../../'
  mkdirSync(codesignDir, { recursive: true })
  writeFileSync(
    `${codesignDir}index.html`,
    render(codesignTemplate, {
      ...data,
      root: codesignRoot,
      home: '../',
      codesignHref: `${codesignRoot}${CODESIGN_DIR[lang]}`,
      privacyHref: `${codesignRoot}${PRIVACY_DIR[lang]}`,
      seoHead: seoHead('codesign', lang),
      codesignOtherHref: `${codesignRoot}${CODESIGN_DIR[t.otherLang]}`,
      codesignSections: t.codesign.sections
        .map(
          ([h, ps]) =>
            `<div class="codesign-part"><h2>${esc(h)}</h2>${ps.map((p) => `<p>${links(p)}</p>`).join('')}</div>`
        )
        .join('\n')
    })
  )
  // informativa sulla privacy: privacy/ in inglese, it/privacy/ in italiano
  const privacyDir = `${out}/${PRIVACY_DIR[lang]}`
  mkdirSync(privacyDir, { recursive: true })
  writeFileSync(
    `${privacyDir}index.html`,
    render(privacyTemplate, {
      ...data,
      root: codesignRoot,
      home: '../',
      codesignHref: `${codesignRoot}${CODESIGN_DIR[lang]}`,
      privacyHref: `${codesignRoot}${PRIVACY_DIR[lang]}`,
      seoHead: seoHead('privacy', lang),
      privacyOtherHref: `${codesignRoot}${PRIVACY_DIR[t.otherLang]}`,
      privacySections: t.privacy.sections
        .map(
          ([h, ps]) =>
            `<div class="codesign-part"><h2>${esc(h)}</h2>${ps.map((p) => `<p>${links(p)}</p>`).join('')}</div>`
        )
        .join('\n')
    })
  )
  writeFileSync(lang === 'en' ? `${out}/index.html` : `${out}/it/index.html`, html)
}
// mappa del sito per i motori di ricerca, con le due lingue di ogni pagina, e robots.txt che la indica
const today = new Date().toISOString().slice(0, 10)
writeFileSync(
  `${out}/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.values(PAGES)
  .flatMap((p) =>
    ['en', 'it'].map(
      (lang) => `  <url>
    <loc>${SITE}${p[lang]}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${p.en}" />
    <xhtml:link rel="alternate" hreflang="it" href="${SITE}${p.it}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${p.en}" />
  </url>`
    )
  )
  .join('\n')}
</urlset>
`
)
writeFileSync(`${out}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`)
console.log(`sito in ${out}`)
