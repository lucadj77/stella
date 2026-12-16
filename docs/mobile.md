# App per tablet e telefono (prototipo)

La versione web di Stella (`src/web`, [web.md](web.md)) dentro un guscio [Capacitor](https://capacitorjs.com) per iPad, iPhone e Android. È un prototipo: serve a provare come gira Stella sui dispositivi e come si aprono i progetti che stanno in iCloud, Google Drive o nella memoria del dispositivo. Non si pubblica negli store.

## Com'è fatto

- `capacitor.config.ts`: identificativo `io.github.lucadj77.stella`, la cartella della versione web (`out/web`) e i progetti nativi in `mobile/android` e `mobile/ios`.
- `mobile/plugins/folders`: il plugin `StellaFolders` (Java per Android, Swift per iOS). Dà tre tipi di cartelle:
  - `app`: la cartella dei documenti dell'app (su iPad e iPhone l'app File la mostra in «Sul mio iPad»);
  - `data`: i dati privati dell'app (impostazioni, backup, cataloghi), al posto dello spazio privato del sito;
  - le cartelle scelte con il selettore del sistema, ricordate fra un avvio e l'altro (segnalibri su iOS, permessi persistenti dello Storage Access Framework su Android).
- `src/web/fs/native.ts`: le cartelle del plugin con la stessa forma delle cartelle del browser, così `shims/fs.ts` e il resto della versione web non cambiano.
- `src/web/probe.ts`: il pulsante «Prova accesso» (solo nell'app) che elenca, legge e scrive le cartelle e prepara un rapporto da copiare.

## Costruire

Serve Node 24 o più (Capacitor 9).

```
npm install
npx vite build -c vite.web.config.mts
npx cap sync
```

- **Android**: il workflow `Mobile` costruisce un APK di prova a ogni modifica, da scaricare dagli artefatti della corsa. In locale: `cd mobile/android && ./gradlew assembleDebug` (serve Android Studio o l'SDK Android).
- **iOS**: serve Xcode 27 su un Mac. `npx cap open ios`, poi in Xcode si sceglie il proprio team in Signing & Capabilities, si collega l'iPad o l'iPhone e si preme Run. Con un Apple ID gratuito l'app dura 7 giorni. Dopo aver scelto il team, `npm run ios:team` lo sposta in `mobile/ios/App/App/Team.xcconfig` (escluso da git): così il progetto condiviso non risulta modificato e `git pull` funziona.
