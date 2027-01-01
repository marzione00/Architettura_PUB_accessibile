'use strict';
SL.registra('2.5.4', {
  titolo: 'Mappature e sostituzione dell’immagine di processo',
  obiettivo: 'Obiettivo: ricostruire gli effetti di execve su immagine, PID e descrittori e distinguere il successo da un errore nella ricerca del file.',
  concetti: [['memory', 'Mappature e pagine'], ['process', 'L’immagine di un processo'], ['fork', 'Lo stesso processo, un altro programma']],
  filigrana: ['process', 'memory', 'fork'],
  richiami: {
    carte: [
      { sim: 'process', da: 'Dall’unità 1.1.5', t: 'Processo e PID', d: 'Il PID identifica il processo. Per eseguire un comando esterno, la shell può creare un processo figlio e fargli caricare il programma richiesto.' },
      { sim: 'file', da: 'Dall’unità 1.1.3', t: 'File eseguibile', d: 'Un eseguibile contiene codice macchina e informazioni per il caricamento. Può richiedere anche librerie esterne.' },
      { sim: 'scudo', da: 'Dall’unità 2.5.2', t: 'Gli errori del kernel', d: 'Su Linux x86-64, un risultato diretto fra −4095 e −1 indica un errore. Per esempio, −2 può segnalare l’assenza del file richiesto.' }
    ],
    domanda: { d: 'Prima di proseguire: che cosa identifica un processo per tutta la sua esistenza?', o: [
      { t: 'Il PID', ok: true, fb: 'Il kernel assegna il PID alla creazione del processo e lo conserva finché il processo esiste.' },
      { t: 'Il nome del programma che esegue', fb: 'Del medesimo programma possono esistere più processi contemporaneamente. Il nome è il medesimo, i PID sono diversi.' },
      { t: 'L’indirizzo a cui si trova il suo codice', fb: 'Processi diversi impiegano spesso i medesimi indirizzi, ciascuno nella propria memoria. Li distingue il PID.' }
    ] }
  },
  idea: {
    titolo: 'Un nuovo programma nel medesimo processo',
    termini: ['mappatura', 'pagina', 'immagine di processo', 'execve'],
    testo: [
      'Il codice e i dati di un programma occupano intervalli di indirizzi con permessi diversi. Ciascun intervallo costituisce una [[mappatura]]. In questo modello l’[[immagine di processo|immagine del processo]] comprende le mappature, fra cui la zona di lavoro detta pila, e lo stato dei registri necessario a eseguire il programma.',
      'La memoria è organizzata in pagine. Negli esempi di questo capitolo una [[pagina]] misura 4096 byte, cioè 0x1000. Il servizio `mmap` dell’unità 2.5.2 può creare una mappatura anonima, inizialmente piena di zeri, senza leggere i dati da un file.',
      'Con [[execve]] un processo carica un nuovo programma. Su Linux x86-64 il servizio ha numero 59 e riceve tre indirizzi. RDI punta al percorso del file terminato da un byte nullo, RSI al vettore degli argomenti e RDX a quello delle variabili d’ambiente. Entrambi i vettori contengono puntatori a stringhe e terminano con un puntatore nullo.',
      { fig: 'scena', w: 720, h: 150, titolo: 'Il processo 417 prima e dopo una execve riuscita', nota: 'Il PID resta 417. Il kernel sostituisce le mappature e chiude il descrittore 3, l’unico contrassegnato con FD_CLOEXEC.', els: [
        SL.el.zona('z1', 0, 0, 340, 144, 'prima · PID 417', 'on'), SL.el.zona('z2', 380, 0, 340, 144, 'dopo · PID 417', 'att'),
        SL.el.box('a1', 16, 34, 150, 46, 'codice', 'programma A', 'on', { cls: 'stretta' }), SL.el.box('a2', 174, 34, 150, 46, 'dati e pila', 'di A', 'on', { cls: 'stretta' }), SL.el.box('a3', 16, 88, 308, 46, 'descrittori aperti', '0, 1, 2, 3', '', { cls: 'stretta' }),
        SL.el.box('b1', 396, 34, 150, 46, 'codice', 'programma B', 'att', { cls: 'stretta' }), SL.el.box('b2', 554, 34, 150, 46, 'dati e pila', 'di B', 'att', { cls: 'stretta' }), SL.el.box('b3', 396, 88, 308, 46, 'descrittori aperti', '0, 1, 2', '', { cls: 'stretta' }),
        SL.el.linea('l', 340, 72, 380, 72, 'att')] },
      'Se `execve` riesce, il nuovo programma prende il posto del precedente nello stesso processo. Il PID resta invariato. Il kernel chiude i descrittori con l’attributo `FD_CLOEXEC` e lascia aperti gli altri. Questo spiega la redirezione dell’unità 1.1.6. Se la shell collega il descrittore 1 a un file e lo lascia aperto al cambio di programma, l’uscita del nuovo programma va a quel file.',
      'Dopo il successo, il codice chiamante non riprende. Se il file manca o il permesso è negato, il kernel rifiuta la richiesta prima di sostituire l’immagine e restituisce un errore ad A. In casi rari, un guasto successivo alla rimozione dell’immagine precedente può portare alla terminazione del processo.'
    ]
  },
  esperimento: {
    faremo: [
      'Il processo 417 esegue A e chiede di caricare l’eseguibile statico `/bin/B`. I descrittori 0, 1, 2 e 3 sono aperti. Soltanto il 3 ha l’attributo FD_CLOEXEC.',
      'Il confronto fra una sostituzione riuscita e un errore nella ricerca del file mostra che cosa accade alla pagina anonima richiesta da A, al descrittore 3 e all’indirizzo di ripresa.'
    ],
    vedrai: [
      ['process', 'Il processo', 'A sinistra: le mappature del processo 417 e i suoi descrittori aperti.'],
      ['privilegi', 'Il kernel', 'A destra: il servizio richiesto, la ricerca del file e il valore restituito.'],
      ['register', 'RIP', 'In basso: l’indirizzo da cui il processo prosegue.']
    ]
  },
  lab: {
    titolo: 'Il processo 417 chiama execve',
    scena: { w: 860, h: 372 },
    atti: ['L’immagine del processo', 'La richiesta', 'La ricerca del file', 'L’immagine dopo la chiamata', 'La prosecuzione'],
    controlli: [
      { id: 'f', tipo: 'scelta', eti: 'Il file /bin/B', opzioni: [['ok', 'presente ed eseguibile'], ['no', 'assente'], ['perm', 'presente, senza permesso']], valore: 'ok' },
      { id: 'mm', tipo: 'scelta', eti: 'Zona anonima richiesta da A', opzioni: [['si', 'una pagina'], ['no', 'nessuna']], valore: 'si' }
    ],
    nota: 'Nel modello, se il file è presente ed eseguibile, il caricamento riesce. Gli altri due casi falliscono prima della sostituzione.',
    previsione: {
      domanda: (p) => 'Il processo 417 esegue il programma A e chiama execve per il file /bin/B, che è ' + ({ ok: 'presente ed eseguibile', no: 'assente', perm: 'presente e privo del permesso di esecuzione' })[p.f] + '. Quale programma eseguirà il processo dopo la chiamata, e con quale PID?',
      opzioni: () => ['A, con il PID 417', 'B, con il PID 417', 'B, con un PID nuovo']
    },
    confronto: (pred, esito, p) => 'Previsione «' + pred + '». Il processo esegue ' + esito + (p.f === 'ok' ? '. La nuova immagine ha sostituito quella di A e il kernel ha chiuso il descrittore 3.' : '. Il controllo del file è fallito prima della sostituzione e il descrittore 3 è ancora aperto.'),
    costruisci(p) {
      const el = SL.el, passi = [], OK = p.f === 'ok', MM = p.mm === 'si', COD = p.f === 'no' ? 2 : 13, esito = OK ? 'B, con il PID 417' : 'A, con il PID 417';
      // Le due immagini rappresentano gli stati prima e dopo la sostituzione.
      const quadro = (o) => {
        const B = o.imm === 'B', sM = B ? 'att' : 'on';
        const els = [el.zona('zp', 20, 0, 480, 304, 'il processo · PID 417', o.kernel ? '' : 'on'), el.zona('zk', 520, 0, 320, 304, 'il kernel', o.kernel ? 'att' : ''),
          el.box('m1', 36, 34, 448, 44, 'codice · da ' + (B ? '0x501000' : '0x401000'), B ? 'programma B' : 'programma A', sM, { cls: 'stretta' }),
          el.box('m2', 36, 86, 448, 44, 'dati · da ' + (B ? '0x504000' : '0x404000'), B ? 'variabili di B' : 'variabili di A', sM, { cls: 'stretta' }),
          el.box('m3', 36, 138, 448, 44, 'zona anonima · da 0x700000', !MM || !o.mm ? 'nessuna' : B ? 'eliminata' : 'una pagina, 4096 byte', !MM || !o.mm ? '' : B ? 'off' : o.nuovaMm ? 'att' : 'on', { cls: 'stretta' }),
          el.box('m4', 36, 190, 448, 44, 'pila', B ? 'nuova, con gli argomenti di B' : 'dati di lavoro di A', sM, { cls: 'stretta' }),
          el.box('m5', 36, 248, 448, 44, 'descrittori aperti', B ? '0, 1, 2' : '0, 1, 2, 3 (FD_CLOEXEC)', o.restano ? 'att' : 'on', { cls: 'stretta' }),
          el.box('k1', 536, 34, 288, 54, 'servizio richiesto', o.fase >= 1 ? 'numero 59: execve' : '·', o.fase === 1 ? 'att' : o.fase > 1 ? 'on' : '', { cls: 'stretta' }),
          el.box('k2', 536, 100, 288, 54, 'il file /bin/B', o.fase >= 2 ? ({ ok: 'trovato, eseguibile', no: 'assente', perm: 'trovato, senza permesso' })[p.f] : '·', o.fase === 2 ? (OK ? 'att' : 'err') : o.fase > 2 ? 'on' : '', { cls: 'stretta' }),
          el.box('k3', 536, 166, 288, 54, 'valore restituito in RAX', o.fase >= 3 ? (OK ? 'nessun ritorno ad A' : '−' + COD) : '·', o.fase >= 3 ? (OK ? 'on' : 'err') : '', { cls: 'stretta' }),
          el.box('k4', 536, 232, 288, 54, 'PID', '417', o.restano ? 'att' : 'on', { cls: 'stretta' }),
          el.box('rip', 20, 316, 400, 50, 'il processo prosegue da', o.rip || '·', o.rip ? 'att' : '', { cls: 'stretta' }),
          el.box('prg', 440, 316, 400, 50, 'immagine utente', o.imm, o.fine ? 'att' : '', { cls: 'stretta' })];
        return els;
      };
      const hud = (o) => [['PID', '417', 'a'], ['Immagine', o.imm], [o.fase < 3 ? 'RAX in ingresso' : 'Risultato per A', o.fase >= 3 ? (OK ? 'nessun ritorno' : '−' + COD) : o.fase >= 1 ? '59' : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o), els: quadro(o) }, extra));

      P({ fase: 0, imm: 'A' }, 0, 'Il processo e la sua immagine', 'Il processo 417 ha una mappatura per il codice di A a partire da 0x401000, una per i dati e una per la pila. Dei quattro descrittori aperti, solo il 3 deve essere chiuso se execve riesce.');
      if (MM) P({ fase: 0, imm: 'A', mm: true, nuovaMm: true }, 0, 'Una mappatura in più', 'Durante l’esecuzione A ha richiesto al kernel una zona di memoria con il servizio numero 9. Il kernel ha aggiunto all’immagine una pagina anonima di 4096 byte, a partire da 0x700000.', { calc: '1 pagina = 4096 byte' });
      P({ fase: 1, imm: 'A', mm: true, kernel: true }, 1, 'La richiesta', 'A prepara il numero 59 in RAX, l’indirizzo del percorso /bin/B in RDI e gli indirizzi dei vettori di argomenti e ambiente in RSI e RDX. Esegue SYSCALL a 0x401080. L’istruzione successiva di A è a 0x401082.',
        { calc: '59 · RDI → /bin/B · RSI → argv · RDX → envp', chiedi: { d: 'Si supponga che la sostituzione riesca. Quale PID avrà il processo durante l’esecuzione di B?', o: ['417', 'Un numero nuovo'], g: 0, no: 'Il servizio execve cambia il programma eseguito. Il processo è lo stesso, e conserva il PID 417.' } });
      P({ fase: 2, imm: 'A', mm: true, kernel: true }, 2, OK ? 'File eseguibile' : p.f === 'no' ? 'File inesistente' : 'Permesso negato', 'Il kernel cerca /bin/B. ' + (OK ? 'Il file è un eseguibile valido e il processo ha il permesso di eseguirlo.' : p.f === 'no' ? 'Nella directory /bin manca il file B.' : 'Il file esiste, ma il processo non ha il permesso di eseguirlo.'),
        { chiedi: { d: OK ? 'Il kernel sta per installare il programma B. Che cosa accade alle mappature di A?' : 'La chiamata è fallita. Che cosa accade alle mappature di A?', o: ['Sono eliminate', 'Restano invariate'], g: OK ? 0 : 1, no: OK ? 'La nuova immagine sostituisce la precedente per intero. Nessuna mappatura di A è conservata.' : 'Il controllo del file ha già dato esito negativo, prima che il kernel sostituisse l’immagine di A.' } });
      if (OK) {
        P({ fase: 3, imm: 'B', mm: true, kernel: true, restano: true }, 3, 'La nuova immagine', 'Le mappature di A sono state rimosse' + (MM ? ', compresa la pagina anonima a 0x700000.' : '.') + ' Il kernel ha predisposto il codice di B a 0x501000, i dati e una nuova pila. Il PID resta 417 e i descrittori 0, 1 e 2 rimangono aperti. Il 3 è stato chiuso per effetto di FD_CLOEXEC.', { calc: 'PID 417 · descrittori 0, 1, 2' });
        P({ fase: 4, imm: 'B', mm: true, rip: '0x501000, la prima istruzione di B', fine: true }, 4, 'Nessun ritorno', 'Il processore riparte dalla prima istruzione del programma B, a 0x501000, con i registri preparati dal kernel. L’istruzione che in A seguiva SYSCALL non esiste più, e nessun valore è restituito. Il processo 417 esegue ora B.', { calc: 'RIP = 0x501000', esito: [esito, 'si'] });
      } else {
        P({ fase: 3, imm: 'A', mm: true, kernel: true }, 3, 'Un’immagine invariata', 'Il kernel restituisce −' + COD + ' in RAX perché ' + (p.f === 'no' ? 'manca il file richiesto.' : 'il processo non può eseguire il file.') + ' Il descrittore 3 rimane aperto e le mappature di codice, dati' + (MM ? ', pagina anonima' : '') + ' e pila del programma A sono ancora presenti.', { calc: 'RAX = −' + COD });
        P({ fase: 4, imm: 'A', mm: true, rip: '0x401082, dopo SYSCALL', fine: true }, 4, 'Il ritorno con un errore', 'Il programma A riprende a 0x401082, due byte dopo l’inizio di SYSCALL. Ora può esaminare il valore negativo in RAX e gestire l’errore.', { calc: 'RIP = 0x401082', esito: [esito, 'si'] });
      }
      return { passi, esito };
    }
  },
  bilancio: {
    regola: [
      'In caso di successo execve sostituisce l’immagine del processo e trasferisce il controllo al nuovo programma. Il PID resta invariato e i descrittori con FD_CLOEXEC vengono chiusi.',
      'Se la ricerca del file o la verifica dei permessi fallisce, il programma chiamante conserva la sua immagine e riceve un codice negativo in RAX.'
    ],
    errori: [
      ['Ritenere che execve crei un nuovo processo.', 'Il PID resta il medesimo. Il cambiamento riguarda il programma eseguito dal processo.'],
      ['Fare affidamento sulla memoria richiesta prima di execve.', 'Tutte le mappature dell’immagine precedente sono eliminate, comprese le zone anonime.'],
      ['Attendersi che il codice successivo a execve sia sempre eseguito.', 'È eseguito soltanto se la chiamata fallisce. Dopo un esito positivo tale codice è stato eliminato.']
    ],
    saFare: ['Elencare le parti dell’immagine di un processo.', 'Indicare ciò che un processo conserva e ciò che perde dopo execve.', 'Indicare da quale indirizzo riprende l’esecuzione nei casi esaminati.'],
    esercizi: [
      { d: 'Una mappatura anonima comincia all’indirizzo 0x700000 e occupa 3 pagine da 4096 byte. Qual è il primo indirizzo dopo la sua fine? Si risponda in esadecimale.', segnaposto: 'Indirizzo esadecimale', giuste: ['0x703000', '703000', '703000h'],
        ok: 'Tre pagine occupano 0x3000 byte. L’ultimo byte si trova a 0x702FFF e il primo indirizzo successivo è 0x703000.',
        diagnosi: [
          { se: ['0x700003', '700003'], msg: 'In tal modo le pagine sono contate come byte. Ogni pagina ne occupa 4096.' },
          { se: ['0x712288', '712288'], msg: 'La dimensione di 12 288 byte è espressa in decimale. In esadecimale equivale a 0x3000. Il valore 0x12288 rappresenta una quantità diversa.' },
          { se: ['0x702000', '702000'], msg: 'Il valore indicato è l’indirizzo a cui comincia la terza pagina. Il primo indirizzo dopo la terza pagina si trova 0x1000 byte più avanti.' },
          { se: ['0x702fff', '702fff'], msg: 'Il valore indicato è l’ultimo byte della mappatura. È richiesto il primo indirizzo successivo.' }
        ],
        altro: 'Alla base della mappatura va sommata la dimensione complessiva delle tre pagine in esadecimale.',
        indizi: ['4096 è 16 × 16 × 16, cioè 0x1000.', 'Tre pagine occupano 3 × 0x1000 = 0x3000 byte.', '0x700000 + 0x3000.'],
        svolgimento: ['Una pagina: 4096 byte = 0x1000.', 'Tre pagine: 0x3000 byte.', 'Primo indirizzo escluso: 0x700000 + 0x3000 = 0x703000.'] },
      { d: 'Un processo con PID 512 ha il descrittore 1 collegato al file esito.txt, senza FD_CLOEXEC. Chiama execve con esito positivo. Quale condizione vale per il nuovo programma?', guida: 'Si scelga la risposta.', o: [
        { t: 'PID 512, descrittore 1 collegato a esito.txt', ok: true, fb: 'Il PID resta 512 e il descrittore 1 rimane aperto perché è privo di FD_CLOEXEC. È il meccanismo con cui la shell realizza la redirezione.' },
        { t: 'PID 512, descrittore 1 riportato al terminale', fb: 'Il descrittore 1 mantiene la sua destinazione. Il nuovo programma trova l’uscita già collegata al file.' },
        { t: 'PID nuovo, descrittore 1 collegato a esito.txt', fb: 'Il servizio execve cambia il programma, e il processo conserva il proprio PID.' }] }
    ]
  }
});
