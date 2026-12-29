# Ripetitore dei tavoli in rete

Un Worker di Cloudflare con un Durable Object per ogni tavolo (`src/index.ts`). L'app di chi ospita
apre un WebSocket verso una stanza; gli ospiti, nella versione web di Stella, entrano nella stessa
stanza e ogni loro richiesta passa al server del tavolo sul computer di chi ospita
(`src/main/table/relay.ts` e `hostCaller` in `src/renderer/src/table/net.ts`). La stanza non
salva la partita.

## Provare in locale

```sh
cd relay
npm install
npx wrangler dev --port 8787
```

In un altro terminale, dalla cartella del repository:

```sh
STELLA_RELAY_TEST=http://127.0.0.1:8787 npx vitest run src/main/table/__tests__/relay.test.ts
STELLA_RELAY=http://127.0.0.1:8787 npm run dev
```

Con `STELLA_RELAY` l'app usa quel ripetitore; `STELLA_RELAY=off` torna al solo tunnel di
Cloudflare. In sviluppo il link per gli ospiti apre la pagina del server del tavolo
(`npm run build:web` prima), per provare con un browser sullo stesso computer;
`STELLA_GUEST_PAGE` sceglie un'altra pagina.

## Pubblicare

```sh
cd relay
npx wrangler login
npx wrangler deploy
```

L'indirizzo che `wrangler deploy` stampa va in `RELAY_URL` (`src/main/table/relay.ts`). Il piano
gratuito di Workers basta finché i tavoli restano entro 100.000 richieste al giorno (i messaggi
WebSocket in arrivo contano 1 ogni 20).
