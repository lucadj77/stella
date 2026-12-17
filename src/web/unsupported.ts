// Browser che non sa né aprire le cartelle né scrivere file nel suo spazio privato (versioni
// vecchie di Safari e Firefox): Stella non può tenere i progetti

export function showUnsupported(): void {
  const it = navigator.language.toLowerCase().startsWith('it')
  const root = document.getElementById('root')!
  root.innerHTML = `
    <div class="unsupported">
      <h1>Stella</h1>
      <p>${
        it
          ? 'Questo browser non permette ai siti di salvare file, e Stella lavora sui file dei progetti. Aggiorna il browser, oppure apri questa pagina con Chrome, Edge o Opera, o installa la versione desktop.'
          : 'This browser does not let websites save files, and Stella works on project files. Update the browser, or open this page in Chrome, Edge or Opera, or install the desktop app.'
      }</p>
      <p><a href="https://github.com/lucadj77/stella/releases">${
        it ? 'Scarica la versione desktop' : 'Download the desktop app'
      }</a></p>
    </div>`
}

/** Dopo «Esci e cancella tutto» (StellaSync nel browser) */
export function showWiped(): void {
  const it = navigator.language.toLowerCase().startsWith('it')
  const root = document.getElementById('root')!
  root.innerHTML = `
    <div class="unsupported">
      <h1>Stella</h1>
      <p>${
        it
          ? 'Stella ha cancellato da questo browser i progetti, le impostazioni e i recenti, e ha scollegato Google Drive. Il browser però resta collegato al tuo account Google: esci da Google, oppure chiudi la finestra in incognito.'
          : 'Stella has erased projects, settings and recent projects from this browser and disconnected Google Drive. The browser is still signed in to your Google account, though: sign out of Google, or close the private window.'
      }</p>
      <p><a href="${location.pathname}">${it ? 'Apri di nuovo Stella' : 'Open Stella again'}</a></p>
    </div>`
}
