// Testi del sito in italiano e inglese. Le chiavi sono le stesse del template.
export const texts = {
  it: {
    lang: 'it',
    otherLang: 'en',
    otherLangLabel: 'English',
    otherLangHref: '../',
    root: '../',
    img: '../img/it/',
    title: 'Stella Game Center – carte, plance e regolamenti per i tuoi prototipi',
    description:
      'Stella è un programma libero per Mac, Windows e Linux che disegna carte, plance, segnalini, dadi e gli altri componenti di un gioco a partire da un foglio di calcolo.',
    nav: {
      download: 'Scarica',
      web: 'Browser, tablet e telefono',
      tutorial: 'Tutorial',
      guide: 'Guida',
      news: 'Novità',
      discord: 'Discord',
      table: 'Tavolo di gioco'
    },
    hero: {
      claim: 'Carte, plance, segnalini e dadi del tuo gioco, da un foglio di calcolo',
      text: 'Disegni il template una volta, scrivi i dati in un foglio di calcolo e Stella disegna tutti i componenti: anteprime, PDF per la stampa, mazzi, segnalini, tessere, plance e dadi pronti da caricare in Tabletop Simulator, e il regolamento con le carte vere dentro. Software libero, per Mac, Windows e Linux.',
      download: 'Scarica per',
      downloadGeneric: 'Scarica',
      version: 'versione stabile',
      web: 'Prova nel browser',
      shot: 'Una carta costruita in Stella livello per livello, dallo schizzo alle 40 carte del mazzo',
      loading: 'cerco l’ultima versione…',
      install: 'Come si installa',
      watch: '▶ Guarda con la musica su YouTube'
    },
    features: {
      title: 'Cosa fa',
      items: [
        [
          'Template a livelli',
          'Testi, immagini, forme, icone e griglie; ogni livello può prendere il suo valore da una colonna del foglio o da una formula.'
        ],
        [
          'Dati in Excel',
          'Ogni set di carte è un foglio: una riga per carta. Modifichi dall’app o da Excel, Numbers e Google Sheets, e le carte si aggiornano.'
        ],
        [
          'Testo con markup',
          'Grassetto, colori, icone e variabili dentro il testo delle carte, con stili condivisi e traduzioni in più lingue.'
        ],
        [
          'Stampa e Tabletop Simulator',
          'PDF da stampare con crocini e fronte-retro, oppure immagini singole. Per Tabletop Simulator Stella crea direttamente gli oggetti del gioco: mazzi, segnalini, tessere, plance e dadi a sei facce compaiono già pronti in Saved Objects, da mettere sul tavolo con un clic.'
        ],
        [
          'Regolamento con le carte',
          'I documenti in Markdown mostrano le carte vere, l’anatomia della carta e lo schema del tavolo, e si esportano in PDF, Word e HTML.'
        ],
        [
          'Importa da altri programmi',
          'I progetti di Tabletop Creator, nanDECK e Dextrous si convertono in progetti di Stella, con template, dati e immagini; di nanDECK gli script più complessi si convertono solo in parte. Il progetto originale resta com’è.'
        ],
        [
          'Tavolo di gioco',
          'Provi il gioco sul tavolo di Stella, da solo o in rete con altri nel browser: regole automatiche, bot che giocano al posto di chi manca, varianti per numero di giocatori.'
        ],
        [
          'Playtest che decidono',
          'Le partite sul tavolo di Stella e su Tabletop Simulator si registrano da sole: riassunto, dati, confronto fra versioni e un questionario da mandare ai tester.'
        ],
        [
          'Per cominciare',
          'Otto percorsi guidati accompagnano i primi lavori dentro il tuo progetto, e l’esempio Meraviglie mostra un gioco finito, in versione semplice o completa.'
        ]
      ]
    },
    local: {
      title: 'I tuoi dati restano sul tuo computer',
      intro:
        'Un progetto di Stella è una normale cartella sul tuo computer: il foglio di calcolo con i dati, i template, le immagini e i documenti. Niente account, niente cloud, niente abbonamenti.',
      items: [
        [
          'Nessun dato inviato',
          'Stella non manda i tuoi progetti da nessuna parte e non raccoglie statistiche su come la usi. Il tuo gioco resta tuo, anche prima di annunciarlo.'
        ],
        [
          'File aperti, sempre leggibili',
          'Fogli Excel, immagini e testi in Markdown: si aprono con altri programmi anche senza Stella, oggi e tra dieci anni.'
        ],
        [
          'La cartella va dove vuoi',
          'Su una chiavetta, in Dropbox o Google Drive per lavorare da più computer, in un repository git per tenere la storia delle modifiche.'
        ]
      ],
      note: 'Stella si collega a internet solo per controllare gli aggiornamenti, per scaricare font e icone quando li scegli tu e per leggere un foglio Google se ne colleghi uno.',
      ai: 'Stella è progettata, diretta e provata da me, Luca Di Gialleonardo, sui miei prototipi; buona parte del codice è scritta con un assistente di programmazione IA (Claude Code), come si vede nella storia dei commit. Nell’app non c’è IA: non genera immagini né testi e non manda i tuoi dati a nessun servizio. L’unica parte legata all’IA è facoltativa: un progetto è fatto di file, quindi puoi farci lavorare un agente IA che usi già, con lo strumento a riga di comando e il file di istruzioni che Stella offre. La skill non è dentro l’app: la finestra Strumenti IA la scarica da GitHub solo se premi il pulsante per salvarla o copiarla.'
    },
    shots: {
      title: 'Uno sguardo',
      items: [
        ['editor.jpg', 'L’editor del template: livelli, tela e proprietà'],
        ['documento.jpg', 'Il regolamento con le carte vere e l’anteprima della pagina'],
        ['griglia.jpg', 'Il tabellone con il percorso dei punti, fatto con una griglia']
      ],
      shortsTitle: 'Stella in 40 secondi',
      shorts: [
        ['carta', '0KvUnGmKd9g', 'Una carta, dallo schizzo al mazzo'],
        ['tabellone', 'esgl4jDumOE', 'Il tabellone'],
        ['gioca', 'wFcK9XKaUtI', 'Si gioca: automazioni e bot'],
        ['stampa', 'W3KCitYgurs', 'Pronto da stampare']
      ]
    },
    download: {
      title: 'Scarica',
      intro:
        'L’ultima versione stabile è la {version}. Stella non è firmata con un certificato Apple o Microsoft: alla prima apertura macOS e Windows chiedono conferma.',
      mac: 'Mac',
      macArm: 'Chip Apple (M1 e successivi)',
      macIntel: 'Processore Intel',
      macNote:
        'Apri il .dmg e trascina Stella in Applicazioni. Al primo avvio: Impostazioni di Sistema → Privacy e sicurezza → Apri comunque.',
      macBrew: 'Oppure con Homebrew:',
      win: 'Windows',
      winSetup: 'Installer',
      winPortable: 'Versione portable (non si installa)',
      winNote:
        'Se SmartScreen mostra «Windows ha protetto il PC»: Ulteriori informazioni → Esegui comunque.',
      linux: 'Linux',
      linuxAppImage: 'AppImage',
      linuxDeb: 'Pacchetto .deb (Debian, Ubuntu)',
      linuxNote: 'L’AppImage va reso eseguibile (chmod +x) e richiede libfuse2.',
      linuxArm: 'Processore ARM (anche Chromebook):',
      install: 'Come si installa e come si supera l’avviso di macOS e Windows, passo per passo',
      all: 'Tutte le versioni su GitHub',
      beta: 'Le versioni beta si attivano dall’app, in ⚙ Aggiornamenti.',
      support: 'Stella è gratuita: se ti è utile, puoi offrirmi un caffè con PayPal.',
      failed: 'Non riesco a leggere l’ultima versione: scaricala dalla pagina delle release.'
    },
    web: {
      title: 'Nel browser, su tablet e telefono',
      text: 'Stella funziona anche nel browser, senza installare nulla: sul computer, sul Chromebook, sul tablet e sul telefono. Aggiunta alla schermata Home si apre a tutto schermo, come un’app.',
      steps: [
        ['Apri il sito', 'Vai su stella.lucadj.eu/app dal browser del dispositivo.'],
        [
          'Aggiungilo alla schermata Home',
          'Su iPhone e iPad, in Safari: Condividi › Aggiungi alla schermata Home. Su Android, in Chrome: menu ⋮ › Installa app.'
        ],
        [
          'Collega StellaSync',
          'Da ⚙ › StellaSync… colleghi il tuo Google Drive: i progetti passano dal computer al tablet e al telefono.'
        ]
      ],
      devices:
        'Sul tablet c’è quasi tutto: carte, dati, template e documenti, con le dita. Sul telefono guardi le carte, correggi i dati e giochi sul tavolo; template, anatomia e schema del tavolo si lavorano su tablet e computer.',
      limits:
        'Rispetto all’app per computer ha dei limiti: il PDF passa dalla finestra di stampa del browser e non c’è la conversione in CMYK, l’esportazione per Tabletop Simulator chiede qualche passaggio in più, i font di Google hanno solo l’alfabeto latino, mancano il comando stella e gli aggiornamenti dei cataloghi di icone e font. Per usare al meglio tutte le funzioni ti consiglio la versione desktop.',
      download: 'Scarica la versione desktop',
      open: 'Apri la versione web',
      beta: 'versione beta',
      more: 'Cosa manca rispetto all’app',
      moreHref:
        'https://github.com/lucadj77/stella/blob/main/docs/guida/README.md#17-la-versione-web',
      // il video su StellaSync: finché l'indirizzo è vuoto il link non compare
      sync: 'Guarda il video su StellaSync',
      syncHref: '',
      videoLabel:
        'Stella su tablet e telefono: aggiungerla alla schermata Home, StellaSync, cosa si fa su ogni dispositivo'
    },
    tutorial: {
      title: 'Tutorial',
      text: 'Video brevi per imparare subito a usare Stella Game Center, e approfondimenti su un argomento alla volta.',
      soon: 'I primi video arrivano a breve.',
      playlist: 'Tutti i video nella playlist di YouTube',
      news: 'Escono di continuo nuovi tutorial: iscriviti al canale YouTube per sapere ogni volta che ne pubblico uno.',
      subscribe: 'Iscriviti al canale',
      // i gruppi della sezione, nell'ordine in cui compaiono
      groups: {
        start: ['Inizia qui', 'Il percorso consigliato per cominciare.'],
        wunder: [
          'Un esempio di gioco completo',
          'Quattro video collegati: un gioco di carte con grafica professionale, dal primo template all’esportazione per la stampa.'
        ],
        components: ['Componenti', 'Carte, plance, segnalini, tessere e dadi.'],
        text: ['Testo e formule', 'Cosa c’è scritto sulle carte e come cambia da una all’altra.'],
        data: ['Dati e lingue', 'Il foglio di calcolo e i giochi in più lingue.'],
        play: [
          'Il tavolo di gioco',
          'Giocare il prototipo dentro Stella, prepararne il tavolo e le regole.'
        ],
        table: ['Dal file al tavolo', 'Stampa, Tabletop Simulator e regolamento.'],
        tools: ['Strumenti', 'Per lavorare meglio e senza perdere niente.'],
        deep: [
          'Approfondimenti',
          'Un argomento alla volta, con tutte le opzioni e un progetto da scaricare per seguire passo passo.'
        ]
      },
      project: 'Scarica il progetto del video {n}',
      watch: 'Guarda su YouTube'
    },
    guide: {
      title: 'Guida e novità',
      guideTitle: 'Guida utente',
      guideText:
        'Tutte le funzioni, capitolo per capitolo, con gli screenshot. Si legge su GitHub.',
      guideLink: 'Apri la guida (italiano)',
      guideLinkEn: 'User guide (English)',
      newsTitle: 'Novità',
      newsText: 'Cosa cambia a ogni versione, in italiano e inglese.',
      newsLink: 'Leggi il changelog',
      cliTitle: 'Per chi lavora con un agente IA',
      cliText: 'Il comando stella e una skill lasciano a un agente la modifica di template e dati.',
      cliLink: 'Leggi docs/cli.md',
      cliHref: 'https://github.com/lucadj77/stella/blob/main/docs/cli.md',
      discordTitle: 'Domande e aiuto',
      discordText:
        'Sul server Discord, in italiano e in inglese, si chiede aiuto, si propongono idee e si mostrano i propri prototipi.',
      discordLink: 'Entra nel server Discord'
    },
    wunderPromo: {
      title: 'Un esempio di gioco completo, passo per passo',
      text: 'Un gioco inventato solo per mostrare Stella: carte reperto illustrate con tavole naturalistiche, mecenati, sale, gettoni, un dado e un tabellone con il percorso dei punti. Quattro video mostrano come nasce tutto in Stella, dal primo template ai file per la stampa a casa.',
      button: 'Guarda il primo video',
      short: 'Guarda in 40 secondi',
      project: 'Scarica il progetto completo (34 MB)',
      alt: 'I componenti del gioco d’esempio: tabellone, carte reperto, mecenate, sala, gettoni e dado'
    },
    tablePromo: {
      title: 'Il tavolo di gioco',
      text: 'Il prototipo si gioca dentro Stella: i componenti del progetto su un tavolo dove si prendono, si girano e si muovono come su un tavolo vero. Da soli, con amici allo stesso computer o in rete, con turni, regole automatiche e punteggi calcolati.',
      button: 'Scopri il tavolo di gioco',
      alt: 'Una partita a Bottega sul tavolo di gioco, con il foglio dei punteggi'
    },
    tablePage: {
      pageTitle: 'Il tavolo di gioco – Stella Game Center',
      title: 'Il tavolo di gioco',
      intro:
        'Il prototipo si gioca dentro Stella: le carte, le plance, i segnalini e i dadi del progetto su un tavolo dove si prendono, si girano e si muovono come su un tavolo vero. Da soli per provare una regola, con amici allo stesso computer, o in rete con chi entra da un link nel browser.',
      beta: 'Il tavolo di gioco è nella versione beta di Stella, che si scarica dalle release di GitHub.',
      betaLink: 'Scarica la beta',
      doors: [
        [
          'Giocare',
          'Aprire un tavolo, muovere i pezzi, pescare, tirare i dadi, seguire i turni.',
          'play'
        ],
        [
          'Preparare un tavolo',
          'Disporre componenti, griglie e mazzi, poi turni, regole automatiche e punteggi.',
          'prepare'
        ],
        [
          'Giocare in rete',
          'Aprire la partita a chi è sulla tua rete Wi-Fi o altrove, con un link.',
          'online'
        ]
      ],
      play: {
        title: 'Giocare',
        steps: [
          'Nella barra laterale, sezione Tavoli di gioco, apri un tavolo del progetto.',
          'Trascina i pezzi; trascinando sul tavolo vuoto ne scegli tanti insieme. F gira, Q ed E ruotano, R mescola un mazzo o tira un dado, L blocca un pezzo.',
          'Il clic destro, o il pulsante ⋯ accanto al pezzo scelto, apre il menu con tutti i comandi: non serve ricordare i tasti.',
          'La mano in basso la vedi solo tu; un numero da 1 a 9 su un mazzo pesca altrettante carte.',
          'Se il tavolo ha i turni, la barra in alto dice di chi è il turno e a che passo si è: Inizia la partita, Passo successivo, Fine turno.',
          'Dal menu Partita: Salva partita la conserva, e da lì si salva a ogni mossa; Replay la rivede mossa per mossa; Fine partita scrive il riassunto nella sezione Playtest, con le note e i punteggi.'
        ]
      },
      prepare: {
        title: 'Preparare un tavolo',
        steps: [
          '+ nella sezione Tavoli di gioco crea un tavolo; Prepara il tavolo passa alla modalità per costruirlo.',
          'Nella scheda Giocatori scegli quanti giocatori. L’area comune è di tutti; l’area del giocatore si ripete per ogni posto, nel suo colore.',
          'Aggiungi… mette sul tavolo plance, griglie che accolgono le carte, mazzi, zone, contatori, dadi, riserve, pulsanti e aree nascoste come la mano.',
          'Turni: round, fasi e passi di ogni turno. Automazioni: le regole che il tavolo applica da solo, come incassare all’inizio del turno o riempire il mercato alla fine.',
          'Punteggi: le righe del foglio dei punti, calcolate da quello che c’è sul tavolo. Varianti: quello che cambia con il numero di giocatori o con le opzioni scelte all’inizio.',
          'Salva schema scrive il tavolo in un file di testo, che si legge e si modifica con Codice. Un agente IA con la skill di Stella può prepararlo partendo dal regolamento.'
        ]
      },
      online: {
        title: 'Giocare in rete',
        steps: [
          'Gioca in rete → Partita nuova in rete: quanti giocatori, se giochi anche tu, i posti liberi per gli altri e, se vuoi, un codice per entrare.',
          'Sulla mia rete Wi-Fi dà un link per chi è nella stessa casa o nello stesso ufficio; Altrove, via Internet crea un link pubblico per chi è lontano, dopo averti spiegato cosa comporta.',
          'Manda il link: gli altri entrano dal browser, anche da tablet o telefono, senza installare niente. Scelgono nome, colore e posto.',
          'Le mosse di tutti arrivano al tuo Stella, che applica le automazioni; ognuno vede solo le proprie carte nascoste.',
          'Nella scheda Persone vedi chi c’è e cambi i ruoli, per esempio da giocatore a osservatore. Tenendo premuto Tab indichi un punto del tavolo agli altri.'
        ]
      },
      videosTitle: 'I video',
      videosText:
        'Tutti i video usano Bottega, un piccolo gioco da 2-4 giocatori fatto apposta: scarica il progetto per seguirli passo passo.',
      projectFull: 'Il progetto Bottega, con il tavolo pronto',
      projectStart: 'Bottega senza tavolo, per costruirlo seguendo il video 37',
      guide: 'Il capitolo della guida sul tavolo di gioco, con tutti i comandi',
      back: '← Torna alla pagina principale'
    },
    contact: {
      title: 'Scrivimi',
      pageTitle: 'Scrivimi – Stella Game Center',
      intro:
        'Domande, problemi, idee per Stella o il racconto del gioco che stai creando: scrivimi qui e ti rispondo all’indirizzo che indichi.',
      name: 'Nome',
      email: 'La tua email',
      subject: 'Oggetto',
      subjectHint: 'facoltativo',
      message: 'Messaggio',
      send: 'Invia',
      sending: 'Invio in corso…',
      ok: 'Grazie, il messaggio è partito. Ti rispondo appena posso.',
      error:
        'Il messaggio non è partito. Riprova tra poco, oppure apri una segnalazione su GitHub.',
      inactive: 'Il modulo non è ancora attivo.',
      privacy:
        'Il modulo invia solo quello che scrivi qui (nome, email, oggetto e messaggio), tramite il servizio Web3Forms, e solo a me. L’email mi serve per risponderti: non la uso per altro e non la passo a nessuno. Il resto del sito e il programma non raccolgono dati personali.',
      issues: 'Per segnalare un errore puoi anche aprire una segnalazione su GitHub.',
      back: 'Torna al sito'
    },
    privacy: {
      title: 'Privacy',
      pageTitle: 'Privacy – Stella Game Center',
      intro: 'Quali dati usa Stella, dove vanno e come si spegne ciò che va in rete.',
      updated: 'Ultimo aggiornamento: 15 dicembre 2026.',
      sections: [
        [
          'In breve',
          [
            'Stella è un programma per computer che tiene i progetti sul tuo disco. Non ha account e non ha un server suo: l’autore non riceve i tuoi progetti né i tuoi dati.'
          ]
        ],
        [
          'Google Drive (StellaSync)',
          [
            'StellaSync è facoltativo e parte solo se colleghi il tuo account Google in Stella (⚙ › StellaSync…). Serve a tenere una copia dei progetti che scegli nel tuo Google Drive, per lavorarci da altri computer o dispositivi.',
            'Stella chiede a Google solo il permesso «drive.file»: può vedere e cambiare soltanto i file e le cartelle che ha creato lei (la cartella StellaSync, i progetti che sincronizzi e le loro copie di sicurezza in StellaSync/Backups). Non vede, non legge e non cambia nessun altro file del tuo Drive. Legge anche l’indirizzo email dell’account, solo per mostrarti a quale account è collegata.',
            'I dati passano direttamente fra il tuo computer e Google: non attraversano server dell’autore né di altri. Il permesso di accesso resta sul tuo computer, cifrato con il portachiavi del sistema dove c’è (Mac, Windows e la maggior parte dei Linux). Stella non usa i dati di Google per pubblicità, non li vende, non li condivide con nessuno e non li usa per addestrare modelli di intelligenza artificiale.',
            'Scollega, nella finestra di StellaSync, toglie il permesso da quel computer; puoi toglierlo anche dal tuo [account Google](https://myaccount.google.com/permissions). I file in StellaSync restano nel tuo Drive finché non li cancelli tu.',
            'L’uso dei dati ricevuti dalle API di Google rispetta le [norme sui dati utente dei servizi API di Google](https://developers.google.com/terms/api-services-user-data-policy), compresi i requisiti di uso limitato.'
          ]
        ],
        [
          'Cosa altro va in rete',
          [
            'All’avvio Stella chiede a GitHub (api.github.com) se esiste una versione più recente e, una volta al giorno, manda a GoatCounter un conteggio d’uso con la versione di Stella, il sistema (Mac, Windows o Linux) e la lingua dell’interfaccia. Nessuna delle due richieste contiene dati dei progetti né identificativi. Il conteggio si spegne in ⚙ › Conteggio d’uso; GoatCounter non usa cookie e non conserva l’indirizzo IP.',
            'Solo quando lo chiedi tu, Stella contatta GitHub, Google Fonts, game-icons.net, Iconify e npm per aggiornamenti, font e icone, YouTube per i video tutorial e Cloudflare per le partite in rete. I dettagli sono nella pagina [Code signing policy](../code-signing-policy/).'
          ]
        ],
        [
          'Contatti',
          [
            'Stella è scritta da Luca Di Gialleonardo. Per domande sulla privacy usa la [pagina dei contatti](../contact/).'
          ]
        ]
      ]
    },
    codesign: {
      title: 'Code signing policy',
      pageTitle: 'Code signing policy – Stella Game Center',
      intro:
        'Se le versioni di Stella sono firmate, come si costruiscono, chi le approva e cosa l’app manda in rete.',
      updated: 'Ultimo aggiornamento: 12 dicembre 2026.',
      sections: [
        [
          'Firma del codice',
          [
            'Le versioni di Stella non sono firmate con un certificato di firma del codice. Su Windows l’installazione (Stella-…-windows-setup.exe) e la versione portable (Stella-…-windows-portable.exe) fanno comparire l’avviso di SmartScreen; su macOS l’app ha solo una firma ad hoc (nessun Developer ID Apple); i pacchetti per Linux non sono firmati.',
            'Scarica Stella solo da questo sito o dalle [release su GitHub](https://github.com/lucadj77/stella/releases). Se in futuro le versioni saranno firmate, questa pagina dirà con quale certificato e da quale versione.'
          ]
        ],
        [
          'Come si costruiscono le versioni',
          [
            'Ogni versione si costruisce dal codice sorgente pubblico su [github.com/lucadj77/stella](https://github.com/lucadj77/stella), con GitHub Actions su macchine di GitHub, dal commit della versione. I file costruiti su un computer personale non vengono mai pubblicati. Ogni versione è pubblicata a mano da Luca.',
            'Stella contiene solo componenti open source (Electron e i pacchetti npm elencati in package-lock.json). cloudflared, che serve solo per le partite in rete, non è incluso: Stella lo scarica dalle release di Cloudflare su GitHub, ne controlla l’impronta SHA-256 e lo usa con la firma di Cloudflare.'
          ]
        ],
        [
          'Ruoli',
          [
            'Autore, revisore e responsabile delle pubblicazioni: Luca Di Gialleonardo ([lucadj77](https://github.com/lucadj77)).',
            'I contributi di altre persone passano da pull request riviste da Luca. L’account GitHub usa l’autenticazione a più fattori.',
            'Gran parte del codice è scritta con un assistente di programmazione IA, sotto la guida e la revisione di Luca: lo spiega il [README](https://github.com/lucadj77/stella#ai-assisted-development).'
          ]
        ],
        [
          'Privacy',
          [
            'Stella tiene i progetti sul tuo computer e non ha account. Non manda informazioni ad altri sistemi in rete se non lo chiedi tu, con due eccezioni: all’avvio chiede a GitHub (api.github.com) se esiste una versione più recente e, una volta al giorno, manda a GoatCounter il conteggio d’uso descritto più sotto. Nessuna delle due richieste contiene dati dei progetti né identificativi; i due servizi vedono l’indirizzo IP, come per qualsiasi pagina web.',
            'Se colleghi un account Google per StellaSync, Stella scambia con Google Drive i progetti che scegli di sincronizzare: lo spiega la pagina [Privacy](../privacy/).',
            'Solo quando lo chiedi tu, Stella contatta: GitHub per scaricare un aggiornamento o il file della skill degli strumenti IA; Google Fonts, game-icons.net, Iconify e npm per cercare e scaricare font e icone; YouTube, aperto nel browser, per i video tutorial; Cloudflare per le partite in rete, dove lo stato della partita passa da Cloudflare per arrivare agli altri giocatori.',
            'Il conteggio d’uso manda tre eventi: la versione di Stella, il sistema (Mac, Windows o Linux) e la lingua dell’interfaccia. Serve a sapere quante persone usano Stella e in quali lingue tradurla. Al primo avvio un messaggio lo spiega e permette di spegnerlo; si spegne anche in ⚙ › Conteggio d’uso. GoatCounter non usa cookie e non conserva l’indirizzo IP. Anche il sito conta le visite con GoatCounter.'
          ]
        ],
        [
          'Problemi e segnalazioni',
          [
            'Per segnalare un file sospetto o un problema di sicurezza usa la [pagina dei contatti](../contact/) o le [issue su GitHub](https://github.com/lucadj77/stella/issues). Se si sospetta una compromissione, le pubblicazioni si fermano finché il problema non è chiarito.'
          ]
        ]
      ]
    },
    footer: {
      license: 'Stella è software libero, licenza GNU GPL 3 o successive. Il gioco che crei è tuo.',
      source: 'Codice sorgente su GitHub',
      discord: 'Discord',
      support: 'Offrimi un caffè',
      contact: 'Scrivimi',
      codesign: 'Code signing policy',
      privacy: 'Privacy',
      by: 'Un progetto di Luca Di Gialleonardo · Predigarama Games'
    }
  },
  en: {
    lang: 'en',
    otherLang: 'it',
    otherLangLabel: 'Italiano',
    otherLangHref: 'it/',
    root: './',
    img: 'img/en/',
    title: 'Stella Game Center – cards, boards and rulebooks for your prototypes',
    description:
      'Stella is a free program for Mac, Windows and Linux that draws cards, boards, tokens, dice and the other components of a game from a spreadsheet.',
    nav: {
      download: 'Download',
      web: 'Browser, tablet, phone',
      tutorial: 'Tutorials',
      guide: 'Guide',
      news: 'What’s new',
      discord: 'Discord',
      table: 'Game table'
    },
    hero: {
      claim: 'Your game’s cards, boards, tokens and dice, from a spreadsheet',
      text: 'Draw the template once, write the data in a spreadsheet and Stella draws every component: previews, PDFs for printing, decks, tokens, tiles, boards and dice ready to load into Tabletop Simulator, and the rulebook with the real cards inside. Free software, for Mac, Windows and Linux.',
      download: 'Download for',
      downloadGeneric: 'Download',
      version: 'stable version',
      web: 'Try in the browser',
      shot: 'A card built in Stella layer by layer, from the sketch to the 40 cards of the deck',
      loading: 'looking for the latest version…',
      install: 'How to install',
      watch: '▶ Watch with music on YouTube'
    },
    features: {
      title: 'What it does',
      items: [
        [
          'Layered templates',
          'Text, images, shapes, icons and grids; every layer can take its value from a sheet column or a formula.'
        ],
        [
          'Data in Excel',
          'Each card set is a sheet: one row per card. Edit in the app or in Excel, Numbers and Google Sheets, and the cards follow.'
        ],
        [
          'Text with markup',
          'Bold, colours, icons and variables inside the card text, with shared styles and translations in several languages.'
        ],
        [
          'Print and Tabletop Simulator',
          'Print-ready PDFs with crop marks and duplex, or single images. For Tabletop Simulator, Stella creates the game objects directly: decks, tokens, tiles, boards and six-sided dice show up ready-made in Saved Objects, one click away from the table.'
        ],
        [
          'Rulebook with the cards',
          'Markdown documents show the real cards, the card anatomy and the table setup, and export to PDF, Word and HTML.'
        ],
        [
          'Import from other programs',
          'Tabletop Creator, nanDECK and Dextrous projects convert into Stella projects, with templates, data and images; the most complex nanDECK scripts convert only in part. The original project stays as it is.'
        ],
        [
          'Game table',
          'Try the game on the Stella table, alone or online with others in the browser: automatic rules, bots that play for whoever is missing, variants by number of players.'
        ],
        [
          'Playtests that decide',
          'Games on the Stella table and on Tabletop Simulator are recorded by themselves: summary, data, comparison between versions and a questionnaire to send to the testers.'
        ],
        [
          'Getting started',
          'Eight guided paths go with your first jobs inside your own project, and the Marvels example shows a finished game, in a simple or a complete version.'
        ]
      ]
    },
    local: {
      title: 'Your data stays on your computer',
      intro:
        'A Stella project is an ordinary folder on your computer: the spreadsheet with the data, the templates, the images and the documents. No account, no cloud, no subscription.',
      items: [
        [
          'Nothing is sent',
          'Stella does not send your projects anywhere and does not collect statistics on how you use it. Your game stays yours, even before you announce it.'
        ],
        [
          'Open files, always readable',
          'Excel sheets, images and Markdown text: they open in other programs even without Stella, today and ten years from now.'
        ],
        [
          'The folder goes where you want',
          'On a USB stick, in Dropbox or Google Drive to work from several computers, in a git repository to keep the history of your changes.'
        ]
      ],
      note: 'Stella goes online only to check for updates, to download fonts and icons when you pick them, and to read a Google sheet if you link one.',
      ai: 'Stella is designed, directed and tested by me, Luca Di Gialleonardo, on my own prototypes; a large part of the code was written with an AI coding assistant (Claude Code), as the commit history shows. There is no AI inside the app: it doesn’t generate images or text and sends none of your data to any service. The only AI-related part is optional: a project is just files, so you can let an AI agent you already use work on it, with the command-line tool and the instruction file Stella provides. The skill is not inside the app: the AI tools window downloads it from GitHub only if you press the button to save or copy it.'
    },
    shots: {
      title: 'A look',
      items: [
        ['editor.jpg', 'The template editor: layers, canvas and properties'],
        ['documento.jpg', 'The rulebook with the real cards and the page preview'],
        ['griglia.jpg', 'The board with the score track, made with a grid']
      ],
      shortsTitle: 'Stella in 40 seconds',
      shorts: [
        ['carta', '4naErBrHKqU', 'A card, from sketch to deck'],
        ['tabellone', '4tU3guIGa8o', 'The board'],
        ['gioca', 'ep7niXPavBw', 'Playtest: automations and bots'],
        ['stampa', 'J1h6R-whLhQ', 'Ready to print']
      ]
    },
    download: {
      title: 'Download',
      intro:
        'The latest stable version is {version}. Stella is not signed with an Apple or Microsoft certificate: macOS and Windows ask for confirmation the first time.',
      mac: 'Mac',
      macArm: 'Apple silicon (M1 and later)',
      macIntel: 'Intel processor',
      macNote:
        'Open the .dmg and drag Stella to Applications. On first launch: System Settings → Privacy & Security → Open Anyway.',
      macBrew: 'Or with Homebrew:',
      win: 'Windows',
      winSetup: 'Installer',
      winPortable: 'Portable version (no install)',
      winNote: 'If SmartScreen says “Windows protected your PC”: More info → Run anyway.',
      linux: 'Linux',
      linuxAppImage: 'AppImage',
      linuxDeb: '.deb package (Debian, Ubuntu)',
      linuxNote: 'Make the AppImage executable (chmod +x); it needs libfuse2.',
      linuxArm: 'ARM processor (Chromebooks too):',
      install: 'How to install and get past the macOS and Windows warning, step by step',
      all: 'All versions on GitHub',
      beta: 'Beta versions are enabled in the app, under ⚙ Updates.',
      support: 'Stella is free: if you find it useful, you can buy me a coffee with PayPal.',
      failed: 'The latest version could not be read: download it from the releases page.'
    },
    web: {
      title: 'In the browser, on tablets and phones',
      text: 'Stella also runs in the browser, with nothing to install: on computers, Chromebooks, tablets and phones. Added to the Home Screen, it opens full screen, like an app.',
      steps: [
        ['Open the site', 'Go to stella.lucadj.eu/app in the device’s browser.'],
        [
          'Add it to the Home Screen',
          'On iPhone and iPad, in Safari: Share › Add to Home Screen. On Android, in Chrome: ⋮ menu › Install app.'
        ],
        [
          'Connect StellaSync',
          'From ⚙ › StellaSync… connect your Google Drive: your projects move between computer, tablet and phone.'
        ]
      ],
      devices:
        'A tablet has almost everything: cards, data, templates and documents, by touch. On a phone you browse cards, edit data and play on the table; templates, anatomy and table layout are done on a tablet or computer.',
      limits:
        'Compared with the desktop app it has limits: PDFs go through the browser print dialog with no CMYK conversion, the Tabletop Simulator export needs a few extra steps, Google fonts come with the Latin alphabet only, and there is no stella command and no catalog updates for icons and fonts. To get the most out of every feature, I recommend the desktop version.',
      download: 'Download the desktop version',
      open: 'Open the web version',
      beta: 'beta version',
      more: 'What the desktop app adds',
      moreHref:
        'https://github.com/lucadj77/stella/blob/main/docs/guide/README.md#17-the-web-version',
      // the StellaSync video: while the address is empty the link is hidden
      sync: 'Watch the StellaSync video',
      syncHref: '',
      videoLabel:
        'Stella on tablets and phones: adding it to the Home Screen, StellaSync, what you do on each device'
    },
    tutorial: {
      title: 'Tutorials',
      text: 'Short videos to start using Stella Game Center right away, and deep dives on one topic at a time.',
      soon: 'The first videos are coming soon.',
      playlist: 'All the videos in the YouTube playlist',
      news: 'New tutorials come out all the time: subscribe to the YouTube channel to hear about each new one.',
      subscribe: 'Subscribe to the channel',
      groups: {
        start: ['Start here', 'The suggested path to get started.'],
        wunder: [
          'An example of a complete game',
          'Four connected videos: a card game with professional graphics, from the first template to the print export.'
        ],
        components: ['Components', 'Cards, boards, tokens, tiles and dice.'],
        text: [
          'Text and formulas',
          'What is written on the cards and how it changes from one to the next.'
        ],
        data: ['Data and languages', 'The spreadsheet and games in several languages.'],
        play: [
          'The game table',
          'Playing your prototype inside Stella, preparing its table and rules.'
        ],
        table: ['From file to table', 'Printing, Tabletop Simulator and the rulebook.'],
        tools: ['Tools', 'To work better and never lose anything.'],
        deep: [
          'Deep dives',
          'One topic at a time, with every option and a project to download and follow along.'
        ]
      },
      project: 'Download the project of video {n}',
      watch: 'Watch on YouTube'
    },
    guide: {
      title: 'Guide and news',
      guideTitle: 'User guide',
      guideText: 'Every feature, chapter by chapter, with screenshots. It is read on GitHub.',
      guideLink: 'Open the guide (English)',
      guideLinkEn: 'Guida utente (italiano)',
      newsTitle: 'What’s new',
      newsText: 'What changes in each version, in English and Italian.',
      newsLink: 'Read the changelog',
      cliTitle: 'Working with an AI agent',
      cliText: 'The stella command and a skill let an agent edit templates and data.',
      cliLink: 'Read docs/cli.en.md',
      cliHref: 'https://github.com/lucadj77/stella/blob/main/docs/cli.en.md',
      discordTitle: 'Questions and help',
      discordText:
        'On the Discord server, in English and Italian, you can ask for help, suggest ideas and show your prototypes.',
      discordLink: 'Join the Discord server'
    },
    wunderPromo: {
      title: 'An example of a complete game, step by step',
      text: 'A game made up only to show Stella: specimen cards illustrated with natural history plates, patrons, rooms, tokens, a die and a board with the score track. Four videos show how it all comes together in Stella, from the first template to the files for printing at home.',
      button: 'Watch the first video',
      short: 'Watch it in 40 seconds',
      project: 'Download the complete project (34 MB)',
      alt: 'The components of the example game: board, specimen cards, patron, room, tokens and die'
    },
    tablePromo: {
      title: 'The game table',
      text: 'You play your prototype inside Stella: the project’s components on a table where you take, flip and move them like on a real table. Alone, with friends at the same computer or online, with turns, automatic rules and computed scores.',
      button: 'Discover the game table',
      alt: 'A game of Workshop on the game table, with the score sheet'
    },
    tablePage: {
      pageTitle: 'The game table – Stella Game Center',
      title: 'The game table',
      intro:
        'You play your prototype inside Stella: the project’s cards, boards, tokens and dice on a table where you take, flip and move them like on a real table. Alone to try out a rule, with friends at the same computer, or online with people who join from a link in their browser.',
      beta: 'The game table is in the beta version of Stella, which you download from the GitHub releases.',
      betaLink: 'Download the beta',
      doors: [
        [
          'Playing',
          'Open a table, move the pieces, draw, roll the dice, follow the turns.',
          'play'
        ],
        [
          'Preparing a table',
          'Lay out components, grids and decks, then turns, automatic rules and scores.',
          'prepare'
        ],
        [
          'Playing online',
          'Open the game to people on your Wi-Fi network or elsewhere, with a link.',
          'online'
        ]
      ],
      play: {
        title: 'Playing',
        steps: [
          'In the sidebar, Game tables section, open one of the project’s tables.',
          'Drag the pieces; dragging on the empty table picks many at once. F flips, Q and E rotate, R shuffles a deck or rolls a die, L locks a piece.',
          'Right click, or the ⋯ button next to the chosen piece, opens the menu with every command: no need to remember the keys.',
          'Only you see the hand at the bottom; a number from 1 to 9 on a deck draws that many cards.',
          'If the table has turns, the bar at the top shows whose turn it is and the current step: Start the game, Next step, End turn.',
          'From the Game menu: Save game keeps it, and from then on it saves at every move; Replay goes through it move by move; End game writes the summary into the Playtest section, with notes and scores.'
        ]
      },
      prepare: {
        title: 'Preparing a table',
        steps: [
          '+ in the Game tables section creates a table; Prepare the table switches to the mode for building it.',
          'In the Players tab choose how many players. The common area belongs to everyone; the player area repeats for every seat, in its color.',
          'Add… puts boards, grids that hold cards, decks, zones, counters, dice, supplies, buttons and hidden areas such as the hand on the table.',
          'Turns: rounds, phases and the steps of each turn. Automations: the rules the table applies by itself, such as collecting at the start of the turn or refilling the market at the end.',
          'Scores: the rows of the score sheet, computed from what is on the table. Variants: what changes with the number of players or with the options chosen at the start.',
          'Save schema writes the table into a text file, which you can read and edit with Code. An AI agent with the Stella skill can prepare it from the rulebook.'
        ]
      },
      online: {
        title: 'Playing online',
        steps: [
          'Play online → New online game: how many players, whether you play too, the free seats for the others and, if you like, a code to join.',
          'On my Wi-Fi network gives a link for people in the same home or office; Elsewhere, over the Internet creates a public link for people far away, after explaining what that means.',
          'Send the link: the others join from their browser, even on a tablet or phone, without installing anything. They choose a name, a color and a seat.',
          'Everyone’s moves reach your Stella, which applies the automations; each player sees only their own hidden cards.',
          'The People tab shows who is there and changes roles, for example from player to observer. Holding Tab points at a spot on the table for the others.'
        ]
      },
      videosTitle: 'The videos',
      videosText:
        'All the videos use Workshop, a small 2-4 player game made for them: download the project to follow along step by step.',
      projectFull: 'The Workshop project, with the table ready',
      projectStart: 'Workshop without a table, to build it along with video 37',
      guide: 'The guide chapter on the game table, with every command',
      back: '← Back to the main page'
    },
    contact: {
      title: 'Contact me',
      pageTitle: 'Contact – Stella Game Center',
      intro:
        'Questions, problems, ideas for Stella, or the story of the game you are making: write here and I will reply to the address you give.',
      name: 'Name',
      email: 'Your email',
      subject: 'Subject',
      subjectHint: 'optional',
      message: 'Message',
      send: 'Send',
      sending: 'Sending…',
      ok: 'Thank you, your message is on its way. I will reply as soon as I can.',
      error: 'The message was not sent. Try again in a moment, or open an issue on GitHub.',
      inactive: 'The form is not active yet.',
      privacy:
        'The form sends only what you write here (name, email, subject and message), through the Web3Forms service, and only to me. I need your email to reply: I do not use it for anything else and I do not pass it on. The rest of the site and the program collect no personal data.',
      issues: 'To report a bug you can also open an issue on GitHub.',
      back: 'Back to the site'
    },
    privacy: {
      title: 'Privacy policy',
      pageTitle: 'Privacy policy – Stella Game Center',
      intro: 'What data Stella uses, where it goes, and how to turn off what goes online.',
      updated: 'Last updated: 15 December 2026.',
      sections: [
        [
          'In short',
          [
            'Stella is a desktop program that keeps projects on your disk. It has no accounts and no server of its own: the author never receives your projects or your data.'
          ]
        ],
        [
          'Google Drive (StellaSync)',
          [
            'StellaSync is optional and starts only if you connect your Google account in Stella (⚙ › StellaSync…). It keeps a copy of the projects you choose in your Google Drive, so you can work on them from other computers or devices.',
            'Stella asks Google only for the "drive.file" permission: it can see and change only the files and folders it created itself (the StellaSync folder, the projects you sync and their backups in StellaSync/Backups). It does not see, read or change any other file in your Drive. It also reads the account’s email address, only to show you which account it is connected to.',
            'Data travels directly between your computer and Google: it does not pass through servers of the author or anyone else. The access permission stays on your computer, encrypted with the system keychain where there is one (Mac, Windows and most Linux desktops). Stella does not use Google data for advertising, does not sell it, does not share it with anyone and does not use it to train artificial intelligence models.',
            'Disconnect, in the StellaSync window, removes the permission from that computer; you can also remove it from your [Google account](https://myaccount.google.com/permissions). The files in StellaSync stay in your Drive until you delete them.',
            'Stella’s use of information received from Google APIs adheres to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements.'
          ]
        ],
        [
          'What else goes online',
          [
            'At startup Stella asks GitHub (api.github.com) whether a newer version exists and, once a day, sends GoatCounter a usage count with the Stella version, the system (Mac, Windows or Linux) and the interface language. Neither request contains project data or identifiers. The count can be turned off in ⚙ › Usage count; GoatCounter uses no cookies and does not keep IP addresses.',
            'Only when you ask, Stella contacts GitHub, Google Fonts, game-icons.net, Iconify and npm for updates, fonts and icons, YouTube for the video tutorials and Cloudflare for online games. Details are on the [Code signing policy](../code-signing-policy/) page.'
          ]
        ],
        [
          'Contact',
          [
            'Stella is written by Luca Di Gialleonardo. For privacy questions use the [contact page](../contact/).'
          ]
        ]
      ]
    },
    codesign: {
      title: 'Code signing policy',
      pageTitle: 'Code signing policy – Stella Game Center',
      intro:
        'Whether Stella’s releases are signed, how they are built, who approves them and what the app sends over the network.',
      updated: 'Last updated: 12 December 2026.',
      sections: [
        [
          'Code signing',
          [
            'Stella’s releases are not signed with a code signing certificate. On Windows the installer (Stella-…-windows-setup.exe) and the portable version (Stella-…-windows-portable.exe) show the SmartScreen warning; on macOS the app has only an ad hoc signature (no Apple Developer ID); the Linux packages are not signed.',
            'Download Stella only from this website or from the [GitHub releases](https://github.com/lucadj77/stella/releases). If releases are signed in the future, this page will say with which certificate and from which version.'
          ]
        ],
        [
          'How releases are built',
          [
            'Every release is built from the public source code at [github.com/lucadj77/stella](https://github.com/lucadj77/stella) by GitHub Actions on GitHub-hosted runners, from the release commit. Files built on a personal computer are never published. Every release is published manually by Luca.',
            'Stella contains only open source components (Electron and the npm packages listed in package-lock.json). cloudflared, used only for online games, is not included: Stella downloads it from Cloudflare’s releases on GitHub, checks its SHA-256 fingerprint and runs it with Cloudflare’s own signature.'
          ]
        ],
        [
          'Roles',
          [
            'Committer, reviewer and release approver: Luca Di Gialleonardo ([lucadj77](https://github.com/lucadj77)).',
            'Contributions from other people go through pull requests reviewed by Luca. The GitHub account uses multi-factor authentication.',
            'A large part of the code is written with an AI coding assistant, directed and reviewed by Luca: see the [README](https://github.com/lucadj77/stella#ai-assisted-development).'
          ]
        ],
        [
          'Privacy',
          [
            'Stella keeps your projects on your computer and has no accounts. It does not send information to other networked systems unless you ask for it, with two exceptions: when it starts, it asks GitHub (api.github.com) whether a newer version exists and, once a day, it sends GoatCounter the usage count described below. Neither request carries project data or identifiers; both services see your IP address, as with any web page.',
            'If you connect a Google account for StellaSync, Stella exchanges the projects you choose to sync with Google Drive: see the [Privacy policy](../privacy/) page.',
            'Only when you ask for it, Stella contacts: GitHub, to download an update or the AI tools skill file; Google Fonts, game-icons.net, Iconify and npm, to search and download fonts and icons; YouTube, opened in your browser, for the video tutorials; Cloudflare, for online games, where the game state goes through Cloudflare to reach the other players.',
            'The usage count sends three events: the Stella version, the system (Mac, Windows or Linux) and the interface language. It tells how many people use Stella and which languages to translate it into. On first launch a message explains it and lets you turn it off; you can also turn it off in ⚙ › Usage count. GoatCounter uses no cookies and does not keep the IP address. The website counts visits with GoatCounter too.'
          ]
        ],
        [
          'Problems and reports',
          [
            'To report a suspicious file or a security problem, use the [contact page](../contact/) or the [GitHub issues](https://github.com/lucadj77/stella/issues). If a compromise is suspected, publishing stops until the problem is cleared up.'
          ]
        ]
      ]
    },
    footer: {
      license: 'Stella is free software, GNU GPL 3 or later. The game you make is yours.',
      source: 'Source code on GitHub',
      discord: 'Discord',
      support: 'Buy me a coffee',
      contact: 'Contact me',
      codesign: 'Code signing policy',
      privacy: 'Privacy',
      by: 'A project by Luca Di Gialleonardo · Predigarama Games'
    }
  }
}

// I video dei tutorial: numero su YouTube, titolo e riga di presentazione per lingua, indirizzo YouTube
// (vuoto finché non è caricato)
export const videos = [
  {
    n: 1,
    it: 'Panoramica delle funzioni di base',
    en: 'An overview of the basic functions',
    about: {
      it: 'Cosa fa Stella, in quattro minuti: template, set, esportazione.',
      en: 'What Stella does, in four minutes: templates, sets, export.'
    },
    minutes: 4,
    url: {
      it: 'https://www.youtube.com/watch?v=GYwoJcKFGSg',
      en: 'https://www.youtube.com/watch?v=qe6E6msuJDw'
    }
  },
  {
    n: 2,
    it: 'Il tuo primo componente da zero',
    en: 'Your first component from scratch',
    about: {
      it: 'Un template e un set da un progetto vuoto, passo per passo.',
      en: 'A template and a set from an empty project, step by step.'
    },
    minutes: 10,
    url: {
      it: 'https://www.youtube.com/watch?v=l7tMw_gYE7k',
      en: 'https://www.youtube.com/watch?v=dIXdNuigAnY'
    }
  },
  {
    n: 3,
    it: 'Da Stella a Tabletop Simulator',
    en: 'From Stella to Tabletop Simulator',
    about: {
      it: 'Mazzi, segnalini e plance pronti da caricare in Tabletop Simulator.',
      en: 'Decks, tokens and boards ready to load into Tabletop Simulator.'
    },
    minutes: 5,
    url: {
      it: 'https://www.youtube.com/watch?v=73utF9RZoKU',
      en: 'https://www.youtube.com/watch?v=k01RVCPnH1s'
    }
  },
  {
    n: 4,
    it: 'Testo, icone, stili e formule',
    en: 'Text, icons, styles and formulas',
    about: {
      it: 'Il testo sulle carte: icone nel testo, stili e le prime formule.',
      en: 'Text on the cards: icons in the text, styles and the first formulas.'
    },
    minutes: 5,
    url: {
      it: 'https://www.youtube.com/watch?v=2I0ABob4DoQ',
      en: 'https://www.youtube.com/watch?v=SKoi6EaFY6k'
    }
  },
  {
    n: 5,
    it: 'Il regolamento e gli altri documenti',
    en: 'The rulebook and other documents',
    about: {
      it: 'Il regolamento con le carte vere dentro, esportato in PDF e Word.',
      en: 'The rulebook with the real cards in it, exported to PDF and Word.'
    },
    minutes: 6,
    url: {
      it: 'https://www.youtube.com/watch?v=DT5c1bqGnFk',
      en: 'https://www.youtube.com/watch?v=OANiGw-J0MQ'
    }
  },
  {
    n: 6,
    it: 'Stella con un agente IA',
    en: 'Stella with an AI agent',
    about: {
      it: 'Il comando stella e la skill per lavorare con un agente IA.',
      en: 'The stella command and the skill for working with an AI agent.'
    },
    minutes: 4,
    url: {
      it: 'https://www.youtube.com/watch?v=ymvGmxgpxgA',
      en: 'https://www.youtube.com/watch?v=7EylDX9GKOU'
    }
  },
  {
    n: 7,
    it: 'Plance, tessere, segnalini e dadi',
    en: 'Boards, tiles, tokens and dice',
    about: {
      it: 'Gli altri componenti oltre alle carte: forme, misure e dadi.',
      en: 'The components beyond cards: shapes, sizes and dice.'
    },
    minutes: 9,
    url: {
      it: 'https://www.youtube.com/watch?v=8wrjo3743w8',
      en: 'https://www.youtube.com/watch?v=uFpBpGkuAYc'
    }
  },
  {
    n: 8,
    it: 'Le griglie: caselle, numeri e regole',
    en: 'Grids: cells, numbers and rules',
    about: {
      it: 'Griglie di caselle per plance e tracciati: numeri, regole e contenuti diversi.',
      en: 'Grids of cells for boards and tracks: numbers, rules and different content.'
    },
    minutes: 10,
    url: {
      it: 'https://www.youtube.com/watch?v=uJCO9J_bdLI',
      en: 'https://www.youtube.com/watch?v=TtTKJ9p3pxA'
    }
  },
  {
    n: 9,
    it: 'Stampare i componenti',
    en: 'Printing your components',
    about: {
      it: 'Il PDF da stampare a casa o in tipografia, fronte e retro.',
      en: 'The PDF for home or print shop, fronts and backs.'
    },
    minutes: 9,
    url: {
      it: 'https://www.youtube.com/watch?v=y1hWXNolGC8',
      en: 'https://www.youtube.com/watch?v=lV4Sccgbm0I'
    }
  },
  {
    n: 10,
    it: 'I dati dal foglio di calcolo',
    en: 'Data from the spreadsheet',
    about: {
      it: 'Le carte da un foglio Excel, LibreOffice o Google Sheets.',
      en: 'Cards from an Excel, LibreOffice or Google Sheets file.'
    },
    minutes: 9,
    url: {
      it: 'https://www.youtube.com/watch?v=EtS5nl_aKAg',
      en: 'https://www.youtube.com/watch?v=hlKHMJOoNos'
    }
  },
  {
    n: 11,
    it: 'Immagini, icone e font',
    en: 'Images, icons and fonts',
    about: {
      it: 'Immagini, cataloghi di icone e font per i componenti.',
      en: 'Images, icon catalogs and fonts for your components.'
    },
    minutes: 6,
    url: {
      it: 'https://www.youtube.com/watch?v=LhgecwJeUWU',
      en: 'https://www.youtube.com/watch?v=Rw60_QDED9Q'
    }
  },
  {
    n: 12,
    it: 'Un gioco in più lingue',
    en: 'A game in several languages',
    about: {
      it: 'Gli stessi componenti in più lingue, dal foglio e nei testi fissi.',
      en: 'The same components in several languages, from the sheet and in fixed texts.'
    },
    minutes: 6,
    url: {
      it: 'https://www.youtube.com/watch?v=1eV4QzH_3XI',
      en: 'https://www.youtube.com/watch?v=gszofbPThzU'
    }
  },
  {
    n: 13,
    it: 'L’assistente formule',
    en: 'The formula assistant',
    about: {
      it: 'Le formule costruite a parole, senza scriverle a mano.',
      en: 'Formulas built in plain words, without typing them.'
    },
    minutes: 11,
    url: {
      it: 'https://www.youtube.com/watch?v=z-LHAFi0z3Y',
      en: 'https://www.youtube.com/watch?v=5Go9c8dgOSc'
    }
  },
  {
    n: 16,
    it: 'Generare le carte e dividere un’immagine',
    en: 'Generating cards and splitting an image',
    about: {
      it: 'Tante carte in un colpo solo, e una mappa divisa tra le carte.',
      en: 'Many cards in one go, and a map split across cards.'
    },
    minutes: 7,
    url: {
      it: 'https://www.youtube.com/watch?v=tiB1KT81WlE',
      en: 'https://www.youtube.com/watch?v=p46_avMl4dU'
    }
  },
  {
    n: 17,
    it: 'Backup e recupero',
    en: 'Backups and recovery',
    about: {
      it: 'Annullare, i backup automatici, il ripristino e il cestino.',
      en: 'Undo, automatic backups, restoring and the trash.'
    },
    minutes: 5,
    url: {
      it: 'https://www.youtube.com/watch?v=2fPQwU0LlFg',
      en: 'https://www.youtube.com/watch?v=AeSwGYOWRCs'
    }
  },
  {
    n: 18,
    it: 'Lavorare più veloce',
    en: 'Working faster',
    about: {
      it: 'Le scorciatoie e i gesti per il lavoro di tutti i giorni.',
      en: 'Shortcuts and gestures for everyday work.'
    },
    minutes: 5,
    url: {
      it: 'https://www.youtube.com/watch?v=p1nM-sH1cvE',
      en: 'https://www.youtube.com/watch?v=sdlhIDNbUyg'
    }
  },
  {
    n: 14,
    it: 'Un gioco completo, dall’idea al tavolo',
    en: 'A complete game, from idea to table',
    about: {
      it: 'Carte, monete, plancia, dado e regolamento, fino al PDF e a Tabletop Simulator.',
      en: 'Cards, coins, board, die and rulebook, all the way to the PDF and Tabletop Simulator.'
    },
    minutes: 20,
    url: {
      it: 'https://www.youtube.com/watch?v=hQx902sBZIQ',
      en: 'https://www.youtube.com/watch?v=zRINs94xW4o'
    }
  },
  {
    n: 15,
    it: 'Installare Stella e la versione web',
    en: 'Installing Stella and the web version',
    about: {
      it: 'Mac, Windows e Linux, gli avvisi della prima apertura, gli aggiornamenti e la versione nel browser.',
      en: 'Mac, Windows and Linux, the first-launch warnings, updates and the browser version.'
    },
    minutes: 3,
    url: {
      it: 'https://www.youtube.com/watch?v=Jx6QC7Ucfrw',
      en: 'https://www.youtube.com/watch?v=n_9rcC9e_14'
    }
  },
  {
    n: 19,
    it: 'Snap point e tag per Tabletop Simulator',
    en: 'Snap points and tags for Tabletop Simulator',
    about: {
      it: 'Dove si agganciano gli oggetti sulla plancia, e quali: tag dei template, snap su livelli e griglie.',
      en: 'Where objects snap on the board, and which ones: template tags, snaps on layers and grids.'
    },
    minutes: 6,
    url: {
      it: 'https://www.youtube.com/watch?v=nJ9AjWRp_0E',
      en: 'https://www.youtube.com/watch?v=XSceyDoLmw8'
    }
  },
  {
    n: 20,
    it: 'Approfondimento: il testo',
    en: 'Deep dive: text',
    about: {
      it: 'Formattazione, adattamento al riquadro, markup e stili, con tutte le opzioni.',
      en: 'Formatting, fitting the box, markup and styles, with every option.'
    },
    minutes: 13,
    url: {
      it: 'https://www.youtube.com/watch?v=zLVh4VNaADg',
      en: 'https://www.youtube.com/watch?v=-zQmXMRJBog'
    },
    // il progetto da scaricare per seguire il video
    project: {
      it: 'progetti/mercanti.zip',
      en: 'progetti/merchants.zip'
    }
  },
  {
    n: 21,
    it: 'Approfondimento: icone e variabili',
    en: 'Deep dive: icons and variables',
    about: {
      it: 'Icone nel testo, variabili di ogni tipo, icone ripetute, nei dati e dalle formule.',
      en: 'Icons in text, every kind of variable, repeated icons, icons in the data and from formulas.'
    },
    minutes: 11,
    url: {
      it: 'https://www.youtube.com/watch?v=gYUayFjoemo',
      en: 'https://www.youtube.com/watch?v=Sg-ktAAh1Ww'
    },
    project: {
      it: 'progetti/contratti.zip',
      en: 'progetti/contracts.zip'
    }
  },
  {
    n: 22,
    it: 'Approfondimento: due campi, tutta la carta',
    en: 'Deep dive: two fields, the whole card',
    about: {
      it: 'Due livelli Valore e tutto il resto della carta calcolato da formule e variabili.',
      en: 'Two Value layers, and the rest of the card computed by formulas and variables.'
    },
    minutes: 10,
    url: {
      it: 'https://www.youtube.com/watch?v=sOHOWDYIoPk',
      en: 'https://www.youtube.com/watch?v=43E0tSVZQHM'
    },
    project: {
      it: 'progetti/incontri.zip',
      en: 'progetti/encounters.zip'
    }
  },
  {
    n: 23,
    it: 'Approfondimento: le formule',
    en: 'Deep dive: formulas',
    about: {
      it: 'Le funzioni una alla volta su un bestiario: testo, calcoli, confronti, elenchi, colori, variabili di sistema e griglie.',
      en: 'The functions one at a time on a bestiary: text, calculations, comparisons, lists, colors, system variables and grids.'
    },
    minutes: 15,
    url: {
      it: 'https://www.youtube.com/watch?v=ipwS6RiEa50',
      en: 'https://www.youtube.com/watch?v=h3hayhBaID0'
    },
    project: {
      it: 'progetti/bestiario.zip',
      en: 'progetti/bestiary.zip'
    }
  },
  {
    n: 24,
    it: 'Approfondimento: il tabellone',
    en: 'Deep dive: the game board',
    about: {
      it: 'Un tabellone da 38 cm pezzo per pezzo, la plancia giocatore, le pedine, la stampa a poster e Tabletop Simulator.',
      en: 'A 38 cm board piece by piece, the player board, pawns, poster printing and Tabletop Simulator.'
    },
    minutes: 28,
    url: {
      it: 'https://www.youtube.com/watch?v=I2RtWcY2YWo',
      en: 'https://www.youtube.com/watch?v=_Dvf3MXblf0'
    },
    project: {
      it: 'progetti/tabellone.zip',
      en: 'progetti/game-board.zip'
    }
  },
  {
    n: 25,
    it: 'Approfondimento: giocare con il caso',
    en: 'Deep dive: playing with chance',
    about: {
      it: 'Una griglia di risorse riempita a caso: tutto a caso, con le quantità, con le caselle vuote e dal foglio.',
      en: 'A resource grid filled at random: all random, with quantities, with empty cells and from the sheet.'
    },
    minutes: 12,
    url: {
      it: 'https://www.youtube.com/watch?v=bp4MGWdtzHo',
      en: 'https://www.youtube.com/watch?v=NcbSnlPjj3o'
    },
    project: {
      it: 'progetti/risorse.zip',
      en: 'progetti/resources.zip'
    }
  },
  {
    n: 26,
    it: 'Approfondimento: impaginare un template',
    en: 'Deep dive: laying out a template',
    about: {
      it: 'Misure, guide e griglia, allineamenti, gruppi e maschere, Disponi i figli, Scala i livelli e vincoli, il retro e i template derivati.',
      en: 'Sizes, guides and grid, alignment, groups and masks, Arrange children, Scale layers and constraints, the back and derived templates.'
    },
    minutes: 16,
    url: {
      it: 'https://www.youtube.com/watch?v=9RCQ24GUg3Q',
      en: 'https://www.youtube.com/watch?v=bCB3t14oRGg'
    },
    project: {
      it: 'progetti/locanda.zip',
      en: 'progetti/tavern.zip'
    }
  },
  {
    n: 27,
    it: 'Approfondimento: immagini e forme',
    en: 'Deep dive: images and shapes',
    about: {
      it: 'Adattamenti, ritaglio, trama, colorazione, contorno, forme, riempimenti e la sezione Aspetto, su carte luogo, segnalini e tessere esagonali.',
      en: 'Fit, crop, texture, tint, stroke, shapes, fills and the Appearance section, on place cards, tokens and hexagonal tiles.'
    },
    minutes: 16,
    url: {
      it: 'https://www.youtube.com/watch?v=klhDqqy7_iw',
      en: 'https://www.youtube.com/watch?v=WJUt8pr3BTI'
    },
    project: {
      it: 'progetti/spedizione.zip',
      en: 'progetti/expedition.zip'
    }
  },
  {
    n: 28,
    it: 'Approfondimento: le statistiche del set',
    en: 'Deep dive: set statistics',
    about: {
      it: 'Valori, incrocio, dispersione, probabilità di pesca e dei dadi, testi, copia e colori della tabella, su un gioco di schermaglie.',
      en: 'Values, cross table, scatter, draw and dice odds, texts, copy and table colors, on a skirmish game.'
    },
    minutes: 8,
    url: {
      it: 'https://www.youtube.com/watch?v=PodvOU8QTGo',
      en: 'https://www.youtube.com/watch?v=LJ0VJqpbHIk'
    },
    project: {
      it: 'progetti/schermaglia.zip',
      en: 'progetti/skirmish.zip'
    }
  },
  {
    n: 29,
    it: 'Approfondimento: generare i componenti',
    en: 'Deep dive: generating components',
    about: {
      it: 'Genera in tutte le sue parti: combinazioni, filtro, giri, cartelle, estrazioni a caso con i pesi e sequenze, su un set di reclute.',
      en: 'Generate in all its parts: combinations, filter, rounds, folders, weighted random draws and sequences, on a recruits set.'
    },
    minutes: 10,
    url: {
      it: 'https://www.youtube.com/watch?v=rS9THc4awyM',
      en: 'https://www.youtube.com/watch?v=NH1moTH0Y6o'
    },
    project: {
      it: 'progetti/reclute.zip',
      en: 'progetti/recruits.zip'
    }
  },
  {
    n: 30,
    it: 'Approfondimento: variabili con parametri',
    en: 'Deep dive: variables with parameters',
    about: {
      it: 'Una frase che si ripete con un numero diverso, scritta una volta: {pesca:2}, singolare e plurale, un numero su un’icona, parametri dai campi e nel regolamento.',
      en: 'A sentence repeated with a different number, written once: {draw:2}, singular and plural, a number on an icon, parameters from fields and in the rulebook.'
    },
    minutes: 10,
    url: {
      it: 'https://www.youtube.com/watch?v=vm97xLxhHEw',
      en: 'https://www.youtube.com/watch?v=IeybeY3G3_o'
    },
    project: {
      it: 'progetti/gilda.zip',
      en: 'progetti/guild.zip'
    }
  },
  {
    n: 31,
    it: 'Approfondimento: elenchi e varianti',
    en: 'Deep dive: lists and variants',
    about: {
      it: 'Cornici, colori e ranghi scelti da un elenco deciso nel template, con miniature e campioni; le varianti del template, scelte carta per carta.',
      en: 'Frames, colors and ranks picked from a list set in the template, with thumbnails and swatches; template variants, picked card by card.'
    },
    minutes: 9,
    url: {
      it: 'https://www.youtube.com/watch?v=MKPHaSY_oE8',
      en: 'https://www.youtube.com/watch?v=O0851xdtCok'
    },
    project: {
      it: 'progetti/torneo.zip',
      en: 'progetti/tournament.zip'
    }
  },
  {
    n: 32,
    it: 'Approfondimento: template derivati o varianti?',
    en: 'Deep dive: derived templates or variants?',
    about: {
      it: 'Tre squadre di calcio: un mazzo per squadra con i template derivati e i set sullo stesso foglio, oppure un mazzo unico con le varianti. Quando scegliere l’uno o le altre.',
      en: 'Three soccer teams: one deck per team with derived templates and sets on the same sheet, or a single deck with variants. When to choose one or the other.'
    },
    minutes: 9,
    url: {
      it: 'https://www.youtube.com/watch?v=sML3oq7CRrQ',
      en: 'https://www.youtube.com/watch?v=4BpaDnG7CiQ'
    },
    project: {
      it: 'progetti/campionato.zip',
      en: 'progetti/league.zip'
    }
  },
  {
    n: 33,
    it: 'Approfondimento: gestisci il progetto e le immagini',
    en: 'Deep dive: manage the project and its images',
    about: {
      it: 'Dove è usato ogni set, template, stile, variabile e immagine; le immagini non usate da eliminare, le cartelle senza rompere le carte, le immagini nuove trascinate ovunque e i pacchetti trascinati sulla finestra.',
      en: 'Where each set, template, style, variable and image is used; unused images to delete, folders without breaking the cards, new images dropped anywhere and packages dropped on the window.'
    },
    minutes: 10,
    url: {
      it: 'https://www.youtube.com/watch?v=AVGgWvpGRnc',
      en: 'https://www.youtube.com/watch?v=BlM3cMkgkWQ'
    },
    project: {
      it: 'progetti/cripta.zip',
      en: 'progetti/crypt.zip'
    }
  },
  {
    n: 34,
    it: 'Registrare un playtest su Tabletop Simulator',
    en: 'Recording a playtest on Tabletop Simulator',
    about: {
      it: 'Una partita su Tabletop Simulator registrata da Stella: mosse, note in chat e nel notebook, il riassunto alla fine, la sezione Playtest e il log per un agente IA.',
      en: 'A game on Tabletop Simulator recorded by Stella: moves, notes in the chat and in the notebook, the summary at the end, the Playtest section and the log for an AI agent.'
    },
    minutes: 6,
    url: {
      it: 'https://www.youtube.com/watch?v=wp63rUw9DKQ',
      en: 'https://www.youtube.com/watch?v=FJYqhOqZdgg'
    }
  },
  {
    n: 35,
    it: 'Il tavolo di gioco in cinque minuti',
    en: 'The game table in five minutes',
    about: {
      it: 'Una partita a Bottega dentro Stella: la barra del turno, le automazioni, la mano, i punteggi e il riassunto alla fine.',
      en: 'A game of Workshop inside Stella: the turn bar, automations, the hand, scores and the summary at the end.'
    },
    minutes: 4,
    url: {
      it: 'https://www.youtube.com/watch?v=o04-FyQCcHo',
      en: 'https://www.youtube.com/watch?v=UIuzR_BHuVs'
    },
    project: { it: 'progetti/bottega.zip', en: 'progetti/workshop.zip' }
  },
  {
    n: 36,
    it: 'Giocare: pezzi, mano e vista',
    en: 'Playing: pieces, hand and view',
    about: {
      it: 'Prendere, girare e ruotare i pezzi, il mazzo, il dado, il menu dei pezzi, la mano e come muoversi nella vista.',
      en: 'Taking, flipping and rotating pieces, the deck, the die, the piece menu, the hand and moving around the view.'
    },
    minutes: 7,
    url: {
      it: 'https://www.youtube.com/watch?v=8r6VdChMxsw',
      en: 'https://www.youtube.com/watch?v=Bh9fgK46WR8'
    }
  },
  {
    n: 37,
    it: 'Preparare il tavolo di gioco',
    en: 'Preparing the game table',
    about: {
      it: 'Il tavolo di Bottega costruito da zero con i menu: aree, tabelloni, griglie, mazzo, contatori e mano.',
      en: 'The Workshop table built from scratch with the menus: areas, boards, grids, deck, counters and hand.'
    },
    minutes: 10,
    url: {
      it: 'https://www.youtube.com/watch?v=FSjjje0U_wE',
      en: 'https://www.youtube.com/watch?v=MXXw63TZROU'
    },
    project: { it: 'progetti/bottega-inizio.zip', en: 'progetti/workshop-start.zip' }
  },
  {
    n: 38,
    it: 'Turni e automazioni',
    en: 'Turns and automations',
    about: {
      it: 'I turni di Bottega e sei regole che il tavolo applica da solo, con un pulsante sul tavolo e una partita di prova.',
      en: 'Workshop’s turns and six rules the table applies by itself, with a button on the table and a test game.'
    },
    minutes: 17,
    url: {
      it: 'https://www.youtube.com/watch?v=ntlneZJe0nc',
      en: 'https://www.youtube.com/watch?v=htq2Jmv_DII'
    }
  },
  {
    n: 39,
    it: 'Le varianti',
    en: 'Variants',
    about: {
      it: 'Un solo tavolo per Bottega con due giocatori e con quattro varianti: durata, eventi, commissioni segrete e maestri.',
      en: 'One Workshop table for two players and four variants: length, events, secret commissions and masters.'
    },
    minutes: 11,
    url: {
      it: 'https://www.youtube.com/watch?v=tMoZ-mbDaow',
      en: 'https://www.youtube.com/watch?v=8tcXUw3sEEA'
    }
  },
  {
    n: 40,
    it: 'I punteggi',
    en: 'Scores',
    about: {
      it: 'Il tavolo conta i punti mentre si gioca: righe di punteggio senza formule, punti scritti a mano e punti di una singola carta.',
      en: 'The table counts the points while you play: score rows without formulas, points written by hand and points of a single card.'
    },
    minutes: 12,
    url: {
      it: 'https://www.youtube.com/watch?v=m6RjXuyczB0',
      en: 'https://www.youtube.com/watch?v=Z5U0UJsIwNI'
    }
  },
  {
    n: 41,
    it: 'Salvare, rivedere e chiudere il test',
    en: 'Saving, replaying and ending the test',
    about: {
      it: 'Note, salvataggio e ripresa di una partita di prova, il replay mossa per mossa e il riassunto del playtest.',
      en: 'Notes, saving and resuming a test game, move by move replay and the playtest summary.'
    },
    minutes: 6,
    url: {
      it: 'https://www.youtube.com/watch?v=W4INH2Kvl80',
      en: 'https://www.youtube.com/watch?v=DJVKR5C6lOM'
    }
  },
  {
    n: 42,
    it: 'Giocare in rete',
    en: 'Playing online',
    about: {
      it: 'Altre persone entrano dal browser con un link, da computer, tablet o telefono: posti, mani nascoste, note e fine della partita.',
      en: 'Other people join from their browser with a link, from a computer, tablet or phone: seats, hidden hands, notes and the end of the game.'
    },
    minutes: 7,
    url: {
      it: 'https://www.youtube.com/watch?v=zrG2r_af0UU',
      en: 'https://www.youtube.com/watch?v=j681y20uaTU'
    }
  },
  {
    n: 43,
    it: 'Un agente IA per il tavolo e per tutto il progetto',
    en: 'An AI agent for the table and the whole project',
    about: {
      it: 'Un agente prepara il tavolo dal regolamento e lavora sul resto del progetto; si controlla e si corregge con i menu di Stella.',
      en: 'An agent prepares the table from the rulebook and works on the rest of the project; you check and fix it with Stella’s menus.'
    },
    minutes: 6,
    url: {
      it: 'https://www.youtube.com/watch?v=2lJ3c4pX1og',
      en: 'https://www.youtube.com/watch?v=i7IH72Ky8k0'
    }
  },
  {
    n: 44,
    it: 'Un esempio di gioco completo (1 di 4): una carta professionale, passo per passo',
    en: 'An example of a complete game (1 of 4): a professional card, step by step',
    about: {
      it: 'Il lavoro preparatorio e il template della carta reperto: cornice, colori e icone per famiglia, testo e illustrazione.',
      en: 'The groundwork and the specimen card template: frame, colours and icons per family, text and illustration.'
    },
    minutes: 33,
    url: {
      it: 'https://www.youtube.com/watch?v=LG3D-stKdws',
      en: 'https://www.youtube.com/watch?v=rCsKC8hL9lw'
    }
  },
  {
    n: 45,
    it: 'Un esempio di gioco completo (2 di 4): il set di carte',
    en: 'An example of a complete game (2 of 4): the card set',
    about: {
      it: 'Le prime carte scritte a mano nel modulo, poi le altre importate da un foglio di calcolo.',
      en: 'The first cards written by hand in the form, then the others imported from a spreadsheet.'
    },
    minutes: 7,
    url: {
      it: 'https://www.youtube.com/watch?v=94OVrzbEMg4',
      en: 'https://www.youtube.com/watch?v=ZpRPuo0QjXw'
    }
  },
  {
    n: 46,
    it: 'Un esempio di gioco completo (3 di 4): mecenati, sale, gettoni e dado',
    en: 'An example of a complete game (3 of 4): patrons, rooms, tokens and die',
    about: {
      it: 'Un template derivato per i mecenati, le tessere delle sale, i gettoni creati con Genera e un dado con le facce delle famiglie.',
      en: 'A derived template for the patrons, the room tiles, tokens made with Generate and a die with the family faces.'
    },
    minutes: 13,
    url: {
      it: 'https://www.youtube.com/watch?v=fVJweSKEAzw',
      en: 'https://www.youtube.com/watch?v=P-JxkWdEmNI'
    }
  },
  {
    n: 47,
    it: 'Un esempio di gioco completo (4 di 4): il tabellone e la stampa',
    en: 'An example of a complete game (4 of 4): the board and printing',
    about: {
      it: 'Il tabellone A3 con il percorso dei punti numerato da solo, poi l’esportazione fronte-retro per stampare a casa.',
      en: 'The A3 board with a self-numbering score track, then the double-sided export for printing at home.'
    },
    minutes: 13,
    url: {
      it: 'https://www.youtube.com/watch?v=DbA1e0QA5pQ',
      en: 'https://www.youtube.com/watch?v=5OgKQjXvrCk'
    },
    // il progetto completo, in italiano e in inglese
    project: { it: 'progetti/wunderkammer.zip', en: 'progetti/wunderkammer.zip' }
  }
]

// Le playlist con tutti i video, una per lingua
// i gruppi della sezione Tutorial e l'ordine dei video in ciascuno (i numeri restano quelli di YouTube)
export const videoGroups = {
  start: [15, 1, 2, 14],
  wunder: [44, 45, 46, 47],
  components: [7, 8, 11, 16],
  text: [4, 13],
  data: [10, 12],
  play: [35, 36, 37, 38, 39, 40, 41, 42, 43],
  table: [9, 3, 19, 34, 5],
  tools: [6, 17, 18],
  deep: [20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33]
}

export const playlists = {
  it: 'https://www.youtube.com/playlist?list=PLd3mtbjgiPEo',
  en: 'https://www.youtube.com/playlist?list=PLC6t-d7-3DO0'
}

// Chiave di Web3Forms per il modulo di contatto (manda i messaggi solo all'indirizzo di Luca, quindi può
// stare nella pagina). Vuota: il modulo resta visibile ma dice che non è ancora attivo.
export const contactKey = 'bf5614a4-6724-4594-b19c-7ce1473a371a'
