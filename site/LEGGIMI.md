# Il sito di presentazione

<https://stella.lucadj.eu/>: presenta Stella, propone il download dell'ultima versione stabile (letta
dalle release di GitHub, con il file adatto al sistema di chi visita), i video tutorial e i rimandi alla guida,
alle novità e alla CLI. In inglese alla radice, in italiano in `it/`. La versione web dell'app sta accanto, in
`app/` (stabile) e `beta/`.

- `template.html`: la pagina, con segnaposto `{{chiave}}` presi da `texts.mjs`.
- `texts.mjs`: tutti i testi nelle due lingue e l'elenco dei video (`videos`: titolo per lingua, minuti,
  indirizzo YouTube per lingua; finché l'indirizzo è vuoto il video non compare).
- `style.css`, `site.js`: stile e script del download; `img/`: logo e logo Predigarama; gli screenshot vengono
  da `docs/guida/img` e `docs/guide/img` (elenco `shots` in `build.mjs`).
- `codesign.html`: la pagina «Code signing policy» (`code-signing-policy/` e `it/code-signing-policy/`, testi in `codesign` di `texts.mjs`), dice che le versioni non sono firmate (domanda a SignPath Foundation respinta a dicembre 2026, da ripresentare con più visibilità); il link sta nel footer di tutte le pagine e accanto al download. Se cambia cosa l'app manda in rete, va aggiornata la sezione Privacy.
- `dcount/index.html`: pagina nascosta con i download letti dalle release di GitHub, su `/dcount/` (nessun link dal sito, `noindex`).
- `feedback/index.html`: il questionario di fine partita, su `/feedback/` (nessun link dal sito, `noindex`). Stella crea il link (Playtest › «Invia il questionario…»): domande, nome del playtest e email del creatore stanno dopo il #, che il browser non manda al server. La pagina non salva niente e non conta le visite (niente GoatCounter, di proposito); «Invia» apre la mail di chi risponde, con in fondo il codice `STELLA-FEEDBACK:…:END` che Stella legge quando si incolla la risposta. Formato in `src/shared/feedbackLink.ts`: se cambia, va cambiato anche lo script della pagina.
- `build.mjs <cartella>`: costruisce il sito nella cartella data (`node site/build.mjs pages`). L'azione Web lo fa a
  ogni tag e sulle PR che toccano `site/`, e pubblica tutto su GitHub Pages.

Per vedere il sito in locale: `node site/build.mjs /tmp/pages && npx serve /tmp/pages` (o un qualsiasi server
statico; aperto come file:// il download non legge GitHub).

## Motori di ricerca

`build.mjs` scrive `sitemap.xml` (le pagine dell'elenco `PAGES`, ognuna con la versione nell'altra lingua) e `robots.txt`, che la indica. Ogni pagina ha nel `<head>` (segnaposto `{{seoHead}}`) l'indirizzo canonico, le versioni en/it con l'inglese come predefinita (`x-default`) e `og:url`; la home ha anche i dati strutturati JSON-LD (`WebSite` e `SoftwareApplication`, nome «Stella Game Center»). Una pagina pubblica nuova va aggiunta a `PAGES` e il suo template deve avere `{{seoHead}}`. La beta della versione web (`/beta/`) prende `noindex` dall'azione Web. Search Console: proprietà del dominio `lucadj.eu`, verificata con un record TXT su Hostinger; lì si invia la sitemap.

## Dominio

Il sito risponde a `stella.lucadj.eu`: un record CNAME `stella` → `lucadj77.github.io` nel DNS di `lucadj.eu` (Hostinger) e il dominio personalizzato nelle impostazioni Pages del repo (Settings → Pages → Custom domain, con «Enforce HTTPS»). Con la pubblicazione tramite GitHub Actions il file `CNAME` non serve. Il vecchio indirizzo `lucadj77.github.io/stella/` rimanda a quello nuovo, sottocartelle comprese.

## Privacy

Il sito non usa cookie e non salva niente nel browser, quindi non serve un banner. I font (`fonts/`, dai pacchetti
@fontsource, sottoinsieme latino) e le copertine dei video (scaricate da `build.mjs` in `img/yt/` durante la
costruzione) stanno dentro il sito: chi visita non contatta Google né YouTube finché non apre un video, che è un
semplice link. Le visite si contano con GoatCounter (account `lucadj77`, pannello su
<https://lucadj77.goatcounter.com/>), che non usa cookie né raccoglie dati personali. Anche i clic sui link dei file da scaricare sono eventi di GoatCounter, `download-<sistema>-<versione>` (per esempio `download-mac-arm64-1.7.0`) con il nome del file come titolo: separano i download dal sito dagli aggiornamenti automatici dell'app, che i conteggi di GitHub mettono insieme. L'unica altra richiesta
esterna è quella a GitHub per sapere l'ultima versione da scaricare.

Anche l'app desktop conta su GoatCounter (`src/main/usage.ts`): una volta al giorno, se chi la usa non ha spento il conteggio, tre eventi `app-version-<versione>`, `app-os-<mac|windows|linux>` e `app-lang-<lingua dell'interfaccia>`. Il totale degli avvii giornalieri è la somma degli eventi `app-os-…`. Con `npm run dev` non conta (per provarlo: `STELLA_USAGE_DEV=1`). Se cambia, aggiornare la sezione Privacy di `codesign` in `texts.mjs`.

La pagina dei contatti (`contact.html` → `contact/` e `it/contact/`, script `contact.js`) manda nome, email, oggetto e messaggio a Web3Forms, che li inoltra per email a Luca con `[STELLA]` nell'oggetto e la risposta all'email di chi scrive. La chiave (`contactKey` in `texts.mjs`) può stare nella pagina perché manda messaggi solo a quell'indirizzo; contro lo spam c'è un campo nascosto (`botcheck`). Se arrivasse spam: hCaptcha di Web3Forms o una chiave nuova su web3forms.com.
