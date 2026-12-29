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
        'Rispetto all’app per computer ha dei limiti: il PDF passa dalla finestra di stampa del browser e non c’è la conversione in CMYK, l’esportazione per Tabletop Simulator chiede qualche passaggio in più, i font di Google hanno solo l’alfabeto latino, non si collegano cartelle di immagini condivise fra più progetti (il browser non può aprire cartelle del computer o chiede ogni volta il permesso), mancano il comando stella e gli aggiornamenti dei cataloghi di icone e font. Per usare al meglio tutte le funzioni ti consiglio la versione desktop.',
      download: 'Scarica la versione desktop',
      open: 'Apri la versione web',
      beta: 'versione beta',
      more: 'Cosa manca rispetto all’app',
      moreHref:
        'https://github.com/lucadj77/stella/blob/main/docs/guida/README.md#17-la-versione-web',
      // il video su StellaSync: finché l'indirizzo è vuoto il link non compare
      sync: 'Guarda il video su StellaSync',
      syncHref: 'https://www.youtube.com/watch?v=xITfiTfY-Ps',
      videoLabel:
        'Stella su tablet e telefono: aggiungerla alla schermata Home, StellaSync, cosa si fa su ogni dispositivo'
    },
    tutorial: {
      title: 'Tutorial',
      text: 'Una serie di video che costruisce un gioco intero, Meraviglie, da un progetto vuoto fino alla stampa e al tavolo di gioco: ogni video spiega una parte di Stella Game Center.',
      soon: 'I primi video arrivano a breve.',
      playlist: 'Tutti i video nella playlist di YouTube',
      news: 'Escono di continuo nuovi tutorial: iscriviti al canale YouTube per sapere ogni volta che ne pubblico uno.',
      subscribe: 'Iscriviti al canale',
      // i gruppi della sezione, nell'ordine in cui compaiono
      groups: {
        start: [
          'Inizia qui',
          'Il gioco d’esempio in tre minuti, l’installazione e una prima carta.'
        ],
        game: [
          'Il gioco passo per passo',
          'Meraviglie costruito da un progetto vuoto: template, dati, formule, gli altri componenti, il regolamento e la stampa.'
        ],
        play: [
          'Dal gioco al tavolo',
          'Tabletop Simulator, il tavolo di gioco di Stella con turni, automazioni, bot e partite in rete.'
        ],
        tools: [
          'Strumenti',
          'Gestire il progetto, lavorare con un agente IA e tenere i progetti su Google Drive.'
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
      title: 'Meraviglie, un gioco completo passo per passo',
      text: 'Un gioco inventato solo per mostrare Stella: carte reperto illustrate con tavole naturalistiche, mecenati, sale, gettoni, un dado e un tabellone con il percorso dei punti. I tutorial lo costruiscono da un progetto vuoto, un video per ogni passo, fino alla stampa e al tavolo di gioco.',
      button: 'Guarda Meraviglie in tre minuti',
      short: 'Guarda in 40 secondi',
      project: 'Scarica il progetto completo (12 MB)',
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
            'Solo quando lo chiedi tu, Stella contatta: GitHub per scaricare un aggiornamento o il file della skill degli strumenti IA; Google Fonts, game-icons.net, Iconify e npm per cercare e scaricare font e icone; YouTube, aperto nel browser, per i video tutorial; il ripetitore di Stella (sui server di Cloudflare) per le partite in rete, dove lo stato della partita passa dal ripetitore, senza essere salvato, per arrivare agli altri giocatori.',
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
        'Compared with the desktop app it has limits: PDFs go through the browser print dialog with no CMYK conversion, the Tabletop Simulator export needs a few extra steps, Google fonts come with the Latin alphabet only, shared image folders used by several projects cannot be connected (the browser cannot open folders on the computer, or asks for permission every time), and there is no stella command and no catalog updates for icons and fonts. To get the most out of every feature, I recommend the desktop version.',
      download: 'Download the desktop version',
      open: 'Open the web version',
      beta: 'beta version',
      more: 'What the desktop app adds',
      moreHref:
        'https://github.com/lucadj77/stella/blob/main/docs/guide/README.md#17-the-web-version',
      // the StellaSync video: while the address is empty the link is hidden
      sync: 'Watch the StellaSync video',
      syncHref: 'https://www.youtube.com/watch?v=Sc_oQqnmw3E',
      videoLabel:
        'Stella on tablets and phones: adding it to the Home Screen, StellaSync, what you do on each device'
    },
    tutorial: {
      title: 'Tutorials',
      text: 'A series of videos that builds a whole game, Marvels, from an empty project to printing and the game table: each video explains one part of Stella Game Center.',
      soon: 'The first videos are coming soon.',
      playlist: 'All the videos in the YouTube playlist',
      news: 'New tutorials come out all the time: subscribe to the YouTube channel to hear about each new one.',
      subscribe: 'Subscribe to the channel',
      groups: {
        start: ['Start here', 'The example game in three minutes, installing and a first card.'],
        game: [
          'The game step by step',
          'Marvels built from an empty project: templates, data, formulas, the other components, the rulebook and printing.'
        ],
        play: [
          'From the game to the table',
          'Tabletop Simulator, and Stella’s game table with turns, automations, bots and online games.'
        ],
        tools: [
          'Tools',
          'Managing the project, working with an AI agent and keeping projects on Google Drive.'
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
      title: 'Marvels, a complete game step by step',
      text: 'A game made up only to show Stella: specimen cards illustrated with natural history plates, patrons, rooms, tokens, a die and a board with the score track. The tutorials build it from an empty project, one video for each step, up to printing and the game table.',
      button: 'Watch Marvels in three minutes',
      short: 'Watch it in 40 seconds',
      project: 'Download the complete project (12 MB)',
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
            'Only when you ask for it, Stella contacts: GitHub, to download an update or the AI tools skill file; Google Fonts, game-icons.net, Iconify and npm, to search and download fonts and icons; YouTube, opened in your browser, for the video tutorials; the Stella relay (on Cloudflare’s servers), for online games, where the game state goes through the relay, without being stored, to reach the other players.',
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
    it: 'Stella in tre minuti',
    en: 'Stella in three minutes',
    about: {
      it: 'Un giro veloce su Meraviglie, il gioco d’esempio finito: le quattro aree di Stella, un componente con il suo template, il regolamento, la stampa e il tavolo di gioco.',
      en: 'A quick tour of Marvels, the finished example game: Stella’s four areas, a component with its template, the rulebook, printing and the game table.'
    },
    minutes: 3,
    url: {
      it: 'https://www.youtube.com/watch?v=mJ4Y82qX1gg',
      en: 'https://www.youtube.com/watch?v=zUDfCUXEGA0'
    }
  },
  {
    n: 2,
    it: 'Installare e aggiornare',
    en: 'Install and update',
    about: {
      it: 'Come installare Stella su Mac, Windows e Linux, come aprire la versione web nel browser e come arrivano gli aggiornamenti, anche quelli beta.',
      en: 'How to install Stella on Mac, Windows and Linux, how to open the web version in the browser, and how updates arrive, beta ones included.'
    },
    minutes: 4,
    url: {
      it: 'https://www.youtube.com/watch?v=6qwgoeyZu3U',
      en: 'https://www.youtube.com/watch?v=BhghDDWihxs'
    }
  },
  {
    n: 3,
    it: 'La prima carta in dieci minuti',
    en: 'Your first card in ten minutes',
    about: {
      it: 'Una prima carta da zero, semplificata: un progetto nuovo, un componente, titolo, immagine e testo, tre carte e il PDF da stampare.',
      en: 'A first card from scratch, simplified: a new project, a component, title, image and text, three cards and the PDF to print.'
    },
    minutes: 3,
    url: {
      it: 'https://www.youtube.com/watch?v=OCKwNXL67-o',
      en: 'https://www.youtube.com/watch?v=DwqSU9vyyXA'
    }
  },
  {
    n: 4,
    it: 'Il lavoro preparatorio',
    en: 'The groundwork',
    about: {
      it: 'Si parte da un progetto vuoto e dallo schizzo della carta: prima di disegnare si preparano le immagini, i colori, le icone, i caratteri e gli stili che il gioco userà.',
      en: 'We start from an empty project and a sketch of the card: before drawing, we prepare the images, colours, icons, fonts and styles the game will use.'
    },
    minutes: 9,
    url: {
      it: 'https://www.youtube.com/watch?v=RxZRGuGuap8',
      en: 'https://www.youtube.com/watch?v=Npyv1GJq_jw'
    }
  },
  {
    n: 5,
    it: 'I livelli del template',
    en: 'The template layers',
    about: {
      it: 'Il componente Reperti e il suo template, costruito livello per livello sulla tela vuota: fondo e cornice, la finestra dell’illustrazione, i testi e il medaglione dei punti.',
      en: 'The Specimens component and its template, built layer by layer on the empty canvas: background and frame, the illustration window, the texts and the points medallion.'
    },
    minutes: 6,
    url: {
      it: 'https://www.youtube.com/watch?v=ZE2Nfrbpjv0',
      en: 'https://www.youtube.com/watch?v=CvyFU3bmiyA'
    }
  },
  {
    n: 6,
    it: 'Le decorazioni',
    en: 'The decorations',
    about: {
      it: 'Le decorazioni del reperto: bordo e filetti, il fregio d’angolo raggruppato e duplicato, la finestra dell’illustrazione con ombra e bordo, il medaglione con sfumature e ombra.',
      en: 'The specimen’s decorations: border and rules, the corner ornament grouped and duplicated, the illustration window with shadow and border, the medallion with gradients and shadow.'
    },
    minutes: 8,
    url: {
      it: 'https://www.youtube.com/watch?v=6leL9m6F9_s',
      en: 'https://www.youtube.com/watch?v=3vpHbPC9yuc'
    }
  },
  {
    n: 7,
    it: 'Cosa cambia da una carta all’altra',
    en: 'What changes from card to card',
    about: {
      it: 'Che cosa cambia da una carta all’altra: i livelli Campo, le prime carte nel modulo, un elenco per la famiglia e la fascia con il suo nome, fino a tre carte diverse.',
      en: 'What changes from card to card: Field layers, the first cards in the form, a list for the family and the band with its name, up to three different cards.'
    },
    minutes: 4,
    url: {
      it: 'https://www.youtube.com/watch?v=9nUHhVKTTnk',
      en: 'https://www.youtube.com/watch?v=oOPAp8F3r8Q'
    }
  },
  {
    n: 8,
    it: 'Valore e Formula',
    en: 'Value and Formula',
    about: {
      it: 'Livelli Valore calcolati con una formula: la fascia prende il colore e il simbolo della famiglia, le stelle si ripetono secondo la rarità e il prezzo si calcola da solo.',
      en: 'Value layers calculated with a formula: the band takes the family’s colour and symbol, the stars repeat according to rarity and the price works itself out.'
    },
    minutes: 10,
    url: {
      it: 'https://www.youtube.com/watch?v=fIpg_-NRIOA',
      en: 'https://www.youtube.com/watch?v=bGG3ectZQ64'
    }
  },
  {
    n: 9,
    it: 'Testo, icone e stili',
    en: 'Text, icons and styles',
    about: {
      it: 'Il testo dell’effetto con icone e stili scelti dai pulsanti dell’editor, le variabili che cambiano un colore su tutte le carte, il testo che si riduce per stare nel riquadro e il retro della carta.',
      en: 'The effect text with icons and styles picked from the editor buttons, variables that change a colour on every card, text that shrinks to fit its box, and the card back.'
    },
    minutes: 7,
    url: {
      it: 'https://www.youtube.com/watch?v=JbMrUWr6MzA',
      en: 'https://www.youtube.com/watch?v=czavAf-D-cQ'
    }
  },
  {
    n: 10,
    it: 'Variabili con parametri',
    en: 'Variables with parameters',
    about: {
      it: 'Le regole simili si scrivono una volta sola, come variabili di testo con parametri: ogni carta dà solo i numeri.',
      en: 'Similar rules are written only once, as text variables with parameters: each card just gives the numbers.'
    },
    minutes: 6,
    url: {
      it: 'https://www.youtube.com/watch?v=1BsUQj30sTk',
      en: 'https://www.youtube.com/watch?v=62FymRvv5Vw'
    }
  },
  {
    n: 11,
    it: 'Il set delle carte',
    en: 'The card set',
    about: {
      it: 'Dalle prime carte alle 40 del gioco: la vista Tabella, il foglio Excel preparato a parte, l’importazione con il confronto riga per riga, poi cercare, filtrare e ordinare.',
      en: 'From the first cards to the game’s 40: the Table view, the Excel sheet prepared separately, the import with its row-by-row comparison, then searching, filtering and sorting.'
    },
    minutes: 3,
    url: {
      it: 'https://www.youtube.com/watch?v=Yj_8oDWDEGg',
      en: 'https://www.youtube.com/watch?v=lAI_HnDhfN4'
    }
  },
  {
    n: 12,
    it: 'Template derivati o varianti?',
    en: 'Derived templates or variants?',
    about: {
      it: 'Varianti o template derivati: il reperto raro come variante dello stesso template, il mecenate come template derivato con un set suo, e una modifica al template base che arriva a entrambi.',
      en: 'Variants or derived templates: the rare specimen as a variant of the same template, the patron as a derived template with its own set, and a change to the base template that reaches both.'
    },
    minutes: 6,
    url: {
      it: 'https://www.youtube.com/watch?v=1VMFbt4A6xU',
      en: 'https://www.youtube.com/watch?v=wI1T60vLY0g'
    }
  },
  {
    n: 13,
    it: 'Tessere, segnalini e dadi',
    en: 'Tiles, tokens and dice',
    about: {
      it: 'Tre componenti nuovi, ognuno con il suo tipo e formato: il gettone rotondo con le monete, la sala come tessera quadrata e la faccia del dado.',
      en: 'Three new components, each with its own type and format: the round token with coins, the hall as a square tile, and the die face.'
    },
    minutes: 12,
    url: {
      it: 'https://www.youtube.com/watch?v=V9Tnht8q0aU',
      en: 'https://www.youtube.com/watch?v=bS5BKKi7K7E'
    }
  },
  {
    n: 14,
    it: 'Generare i componenti',
    en: 'Generating components',
    about: {
      it: 'Genera… crea i componenti al posto nostro: le facce del dado da un elenco, i gettoni da tutte le combinazioni, il retro delle sale da un’immagine divisa in quattro.',
      en: 'Generate… creates components for us: the die faces from a list, the tokens from every combination, the backs of the halls from one image split in four.'
    },
    minutes: 3,
    url: {
      it: 'https://www.youtube.com/watch?v=8K-aELFg3Os',
      en: 'https://www.youtube.com/watch?v=th8FDZpDQls'
    }
  },
  {
    n: 15,
    it: 'Il tabellone',
    en: 'The board',
    about: {
      it: 'Il tabellone A3 del gioco finito: tavola di fondo sfumata, cornici e fregi presi dalle carte, il titolo, il percorso dei punti, il mercato e lo spazio del dado.',
      en: 'The finished game’s A3 board: a faded background plate, frames and ornaments taken from the cards, the title, the score track, the market and the die spot.'
    },
    minutes: 14,
    url: {
      it: 'https://www.youtube.com/watch?v=j0eXsEYM1fQ',
      en: 'https://www.youtube.com/watch?v=nm35mHQzoCI'
    }
  },
  {
    n: 16,
    it: 'Statistiche e bilanciamento',
    en: 'Statistics and balance',
    about: {
      it: 'I numeri del mazzo di 40 reperti: famiglie, rarità, punti, la probabilità di pesca e il dado; poi leggibilità e daltonismo.',
      en: 'The numbers of the 40-specimen deck: families, rarity, points, drawing odds and the die; then legibility and colour blindness.'
    },
    minutes: 2,
    url: {
      it: 'https://www.youtube.com/watch?v=kE4dht9xkGs',
      en: 'https://www.youtube.com/watch?v=Di6lEfUs6Kc'
    }
  },
  {
    n: 17,
    it: 'Il regolamento e gli altri documenti',
    en: 'The rulebook and the other documents',
    about: {
      it: 'Il regolamento di Meraviglie importato da Word: pagina e caratteri, icone nel testo, l’anatomia della carta e lo schema del tavolo dentro le regole, il PDF e le note.',
      en: 'The Marvels rulebook imported from Word: page and fonts, icons in the text, the card anatomy and the table layout inside the rules, the PDF and notes.'
    },
    minutes: 6,
    url: {
      it: 'https://www.youtube.com/watch?v=KEWsc4Q7FfU',
      en: 'https://www.youtube.com/watch?v=g8WI3QC1VUo'
    }
  },
  {
    n: 18,
    it: 'Una seconda lingua',
    en: 'A second language',
    about: {
      it: 'Meraviglie anche in inglese: aggiungere una lingua, le colonne da tradurre, le carte e il regolamento in inglese.',
      en: 'Marvels in English too: adding a language, the columns to translate, the cards and the rulebook in English.'
    },
    minutes: 3,
    url: {
      it: 'https://www.youtube.com/watch?v=PEV0v74eYCM',
      en: 'https://www.youtube.com/watch?v=j6NrOT4g-SM'
    }
  },
  {
    n: 19,
    it: 'Stampare',
    en: 'Printing',
    about: {
      it: 'Stampare il gioco: il PDF a casa fronte e retro, il tabellone su più fogli, i file per la tipografia, i plotter da taglio casalinghi, i profili e i crediti.',
      en: 'Printing the game: the home PDF front and back, the board over several sheets, files for a print shop, home cutting plotters, profiles and credits.'
    },
    minutes: 2,
    url: {
      it: 'https://www.youtube.com/watch?v=AA6vg4VT9ow',
      en: 'https://www.youtube.com/watch?v=kGBoOfBgIhw'
    }
  },
  {
    n: 20,
    it: 'Tabletop Simulator',
    en: 'Tabletop Simulator',
    about: {
      it: 'Meraviglie su Tabletop Simulator: tag e snap point, l’esportazione, il caricamento su Steam Cloud, il tavolo aperto che si aggiorna e la registrazione di un playtest.',
      en: 'Marvels on Tabletop Simulator: tags and snap points, exporting, uploading to Steam Cloud, the open table that updates, and recording a playtest.'
    },
    minutes: 4,
    url: {
      it: 'https://www.youtube.com/watch?v=5Vov2tCEBkA',
      en: 'https://www.youtube.com/watch?v=_I_vyCWEib4'
    }
  },
  {
    n: 21,
    it: 'Preparare il tavolo',
    en: 'Preparing the table',
    about: {
      it: 'Il tavolo di Meraviglie costruito da zero: la mostra con tabellone, mercato, mazzo, dado e riserve, e la sala di ogni giocatore, da 2 a 4 giocatori.',
      en: 'The Marvels table built from scratch: the display with board, market, deck, die and supplies, and each player’s hall, for 2 to 4 players.'
    },
    minutes: 6,
    url: {
      it: 'https://www.youtube.com/watch?v=uVkNY5j579k',
      en: 'https://www.youtube.com/watch?v=NObK7VPeHc0'
    }
  },
  {
    n: 22,
    it: 'Giocare sul tavolo',
    en: 'Playing on the table',
    about: {
      it: 'Si gioca sul tavolo preparato nel video precedente: il mazzo e il mercato, prendere un reperto, la mano, la vista di ogni giocatore e il registro delle mosse.',
      en: 'Playing on the table prepared in the previous video: the deck and the market, taking a specimen, the hand, each player’s view and the move log.'
    },
    minutes: 2,
    url: {
      it: 'https://www.youtube.com/watch?v=K-iIzle7S2s',
      en: 'https://www.youtube.com/watch?v=gc7jBNCDzqg'
    }
  },
  {
    n: 23,
    it: 'Turni, automazioni e punteggi',
    en: 'Turns, automations and scoring',
    about: {
      it: 'Il tavolo impara le regole: turni con due passi, l’automazione che fa pagare il reperto e quella che riempie il mercato, i punti calcolati dalla vetrina.',
      en: 'The table learns the rules: two-step turns, the automation that makes you pay for a specimen and the one that refills the market, points calculated from the showcase.'
    },
    minutes: 3,
    url: {
      it: 'https://www.youtube.com/watch?v=efwLX8Z9HTE',
      en: 'https://www.youtube.com/watch?v=MkFNnUW8q48'
    }
  },
  {
    n: 24,
    it: 'Varianti, salvare e rivedere',
    en: 'Variants, saving and replaying',
    about: {
      it: 'Da 2 a 4 giocatori, la variante dei mecenati con il suo mazzo e la mano segreta, salvare la partita e rivederla.',
      en: 'From 2 to 4 players, the patrons variant with its own deck and secret hand, saving the game and replaying it.'
    },
    minutes: 2,
    url: {
      it: 'https://www.youtube.com/watch?v=-qIk3JJB02Y',
      en: 'https://www.youtube.com/watch?v=vt_37UwqD2w'
    }
  },
  {
    n: 25,
    it: 'Bot e partite fra bot',
    en: 'Bots and bot-only games',
    about: {
      it: 'Due profili di bot fatti con le mosse pronte, un bot come avversario e cento partite fra soli bot per vedere se il gioco è bilanciato.',
      en: 'Two bot profiles built from ready-made moves, a bot as an opponent, and a hundred bot-only games to see whether the game is balanced.'
    },
    minutes: 2,
    url: {
      it: 'https://www.youtube.com/watch?v=sbB9SWdeeKg',
      en: 'https://www.youtube.com/watch?v=PvH432_Zb_E'
    }
  },
  {
    n: 26,
    it: 'Giocare in rete',
    en: 'Playing online',
    about: {
      it: 'Una partita di Meraviglie con altri giocatori su computer, tablet e telefono: il pannello Gioca in rete, Wi-Fi o Internet, il codice per entrare, le persone al tavolo e la chiusura della partita.',
      en: 'A game of Marvels with other players on computers, tablets and phones: the Play online panel, Wi-Fi or Internet, the join code, the people at the table and closing the game.'
    },
    minutes: 3,
    url: {
      it: 'https://www.youtube.com/watch?v=JVne9iHLW5k',
      en: 'https://www.youtube.com/watch?v=y4hF789Tw64'
    }
  },
  {
    n: 27,
    it: 'Gestire il progetto',
    en: 'Managing the project',
    about: {
      it: 'Gestire il progetto: che cosa usa che cosa, le immagini, i backup, il cestino e le informazioni del progetto.',
      en: 'Managing the project: what uses what, images, backups, the bin and the project information.'
    },
    minutes: 2,
    url: {
      it: 'https://www.youtube.com/watch?v=4mbT1O0cLC4',
      en: 'https://www.youtube.com/watch?v=51_uWr4PVEg'
    }
  },
  {
    n: 28,
    it: 'Stella con un agente IA',
    en: 'Stella with an AI agent',
    about: {
      it: 'Stella si usa da sola, ma un agente IA collegato con la skill e la riga di comando può fare molto lavoro: dallo schizzo al template, le carte, l’ordine nel progetto, il regolamento da Word, il tavolo e i bot.',
      en: 'Stella works on its own, but an AI agent connected through the skill and the command line can do a lot of the work: from sketch to template, the cards, tidying the project, the rulebook from Word, the table and the bots.'
    },
    minutes: 5,
    url: {
      it: 'https://www.youtube.com/watch?v=7rwsGeZXTeA',
      en: 'https://www.youtube.com/watch?v=A4esNKSrOdA'
    }
  },
  {
    n: 29,
    it: 'StellaSync: i progetti su Google Drive',
    en: 'StellaSync: projects on Google Drive',
    about: {
      it: 'StellaSync tiene i progetti su Google Drive: collegare l’account, sincronizzare un progetto e aprirlo su un altro computer, quando si sincronizza, i conflitti, le copie di sicurezza, il browser, il tablet e il telefono.',
      en: 'StellaSync keeps projects on Google Drive: connecting the account, syncing a project and opening it on another computer, when it syncs, conflicts, backups, the browser, tablets and phones.'
    },
    minutes: 5,
    url: {
      it: 'https://www.youtube.com/watch?v=xITfiTfY-Ps',
      en: 'https://www.youtube.com/watch?v=Sc_oQqnmw3E'
    }
  }
]

// Le playlist con tutti i video, una per lingua
// i gruppi della sezione Tutorial e l'ordine dei video in ciascuno (i numeri restano quelli di YouTube)
export const videoGroups = {
  start: [1, 2, 3],
  game: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19],
  play: [20, 21, 22, 23, 24, 25, 26],
  tools: [27, 28, 29]
}

// i video mostrati nella sezione di Meraviglie, il gioco d'esempio costruito nei tutorial
export const promoVideos = [1, 4, 15, 21]

export const playlists = {
  it: 'https://www.youtube.com/playlist?list=PLd3mtbjgiPEo',
  en: 'https://www.youtube.com/playlist?list=PLC6t-d7-3DO0'
}

// Chiave di Web3Forms per il modulo di contatto (manda i messaggi solo all'indirizzo di Luca, quindi può
// stare nella pagina). Vuota: il modulo resta visibile ma dice che non è ancora attivo.
export const contactKey = 'bf5614a4-6724-4594-b19c-7ce1473a371a'
