'use strict';
SL.registra('1.1.5', {
  titolo: 'Dal file eseguibile al processo',
  obiettivo: 'Obiettivo: descrivere la sequenza di operazioni compresa fra il comando digitato e l’esecuzione del programma e distinguere un programma da un processo.',
  concetti: [['process', 'Processo'], ['fork', 'Padre e figlio'], ['terminale', 'Shell']],
  filigrana: ['process', 'fork', 'file'],
  richiami: {
    carte: [
      { sim: 'terminale', da: 'Dall’unità 1.1.4', t: 'La shell', d: 'È il programma che interpreta i comandi digitati, come ./hello.' },
      { sim: 'riproduci', da: 'Dall’unità 1.1.3', t: 'Il file eseguibile', d: 'Contiene le istruzioni del programma in una forma che il sistema operativo può caricare e avviare.' },
      { sim: 'gate', da: 'Dall’unità 1.1.1', t: 'Il sistema operativo', d: 'Gestisce le risorse del calcolatore e fornisce ai programmi servizi come la scrittura su un file.' }
    ],
    domanda: { d: 'Prima di proseguire: che cosa indica il punto nel comando ./hello?', o: [
      { t: 'La radice', fb: 'La radice è indicata da una barra. Il punto indica la directory corrente.' },
      { t: 'La directory corrente', ok: true, fb: 'Il percorso ./hello richiede la ricerca di hello nella directory corrente.' },
      { t: 'La directory superiore', fb: 'La risalita richiede due punti. Un solo punto indica la directory corrente.' }
    ] }
  },
  idea: {
    titolo: 'Programma e processo',
    termini: ['processo', 'pid', 'codice di uscita'],
    testo: [
      'Il file eseguibile `hello` resta sul disco anche mentre il programma è in esecuzione. Il sistema operativo tiene traccia di ciascuna esecuzione, dello stato in cui si trova e delle risorse che usa. Una singola istanza del programma in esecuzione si chiama [[processo]].',
      'Due esecuzioni dello stesso programma possono essere in corso nello stesso momento. Il sistema operativo le distingue assegnando a ciascun processo un numero, il [[pid|PID]]. Anche la shell in esecuzione ha un PID, 700 nell’esempio.',
      'Si consideri una shell Unix interattiva che avvia `./hello` e ne attende la conclusione. Nella sequenza mostrata, la shell chiede prima al sistema operativo di creare un processo figlio. All’inizio il figlio esegue lo stesso programma del padre, la shell, ma ha un PID diverso, 702.',
      'Il figlio chiede poi di sostituire il programma che sta eseguendo con `hello`. Il sistema operativo prepara la memoria del figlio per le nuove istruzioni. Il caricamento può proseguire man mano che servono i dati. Il PID resta 702.',
      { fig: 'scena', w: 700, h: 150, titolo: 'Le due operazioni', nota: 'La shell 700 crea il figlio 702. I due riquadri con il numero 702 mostrano lo stesso figlio prima e dopo la sostituzione del programma.', els: [
        SL.el.box('a', 10, 30, 190, 80, 'processo 700', 'programma: shell', '', { sim: 'process' }),
        SL.el.linea('l1', 200, 70, 255, 70, 'att'), SL.el.nota('n1', 210, 118, 'crea', 'mono', 'att'),
        SL.el.box('b', 255, 30, 190, 80, 'processo 702', 'programma: shell', 'att', { sim: 'process' }),
        SL.el.linea('l2', 445, 70, 500, 70, 'on'), SL.el.nota('n2', 427, 118, 'sostituisce', 'mono', 'on'),
        SL.el.box('c', 500, 30, 190, 80, 'processo 702', 'programma: hello', 'on', { sim: 'process' })] },
      'Mentre hello scrive la riga, la shell attende. Al termine hello restituisce un numero, il [[codice di uscita]]. Per convenzione, 0 indica che l’operazione è riuscita. Il sistema operativo comunica l’esito alla shell, che mostra di nuovo il prompt, il segnale che è pronta a leggere un altro comando.'
    ]
  },
  esperimento: {
    faremo: [
      'La scena segue la shell e il figlio dal momento in cui si preme Invio fino al ritorno del prompt. Il sistema operativo assegna un PID al figlio e, alla fine, comunica al padre l’esito dell’esecuzione.',
      'Nella versione della dispensa, hello termina con 0. Per confrontare due esiti, l’esperimento permette anche di simulare un programma che segnala un errore con 1 dopo la scrittura.'
    ],
    vedrai: [
      ['process', 'I processi', 'In alto. La shell resta a sinistra. Il figlio compare a destra dopo la creazione.'],
      ['gate', 'Il sistema operativo', 'In basso al centro. Riceve le richieste e le esegue.'],
      ['file', 'Il file eseguibile', 'In basso a destra. Il file rimane sul disco anche dopo il caricamento.']
    ]
  },
  lab: {
    titolo: 'Avvio di hello e ritorno alla shell',
    scena: { w: 860, h: 330 },
    atti: ['Preparazione', 'Creazione del figlio', 'Sostituzione del programma', 'Termine e ritorno'],
    nota: 'Il conteggio comprende il figlio anche dopo la terminazione, fino alla raccolta dell’esito da parte del padre.',
    controlli: [{ id: 'cod', tipo: 'scelta', eti: 'hello termina', opzioni: [[0, 'Senza errori'], [1, 'Con un errore']], valore: 0 }],
    previsione: {
      domanda: () => 'La shell ha PID 700. Al figlio viene assegnato il PID 702. Con quale PID viene eseguito hello?',
      opzioni: () => [[700, '700, quello della shell'], [702, '702, quello del figlio'], [703, 'Un PID nuovo, assegnato al caricamento']]
    },
    confronto: (pred, esito) => 'PID previsto: ' + pred + '. PID di hello: ' + esito + '. ' + (pred === 700 ? 'Il PID 700 identifica la shell in attesa.' : 'La sostituzione cambia il programma che il figlio esegue e ne conserva il PID.'),
    costruisci(p) {
      const el = SL.el, passi = [];
      let figlio = null, padre = 'shell · attende un comando', processi = 1, cod = null;
      const quadro = (o) => {
        o = o || {};
        const els = [
          el.box('pa', 30, 20, 300, 96, 'processo 700 · padre', padre, o.att === 'pa' ? 'att' : '', { sim: 'process' }),
          el.box('so', 250, 220, 330, 90, 'sistema operativo', o.so || 'in attesa di richieste', o.att === 'so' ? 'att' : '', { sim: 'gate' }),
          el.box('fi', 640, 220, 200, 90, 'file su disco', 'hello', o.att === 'fi' ? 'on' : '', { sim: 'file' }),
          el.linea('l1', 180, 116, 340, 220, o.via === 'pa' ? 'att' : ''), el.linea('l3', 580, 265, 640, 265, o.via === 'fi' ? 'on' : '')
        ];
        if (figlio) els.push(el.box('fg', 520, 20, 310, 96, 'processo 702 · figlio', figlio, o.att === 'fg' ? (o.fine ? 'off' : 'att') : (o.fine ? 'off' : 'on'), { sim: 'process' }), el.linea('l2', 680, 116, 500, 220, o.via === 'fg' ? 'att' : ''));
        if (o.pacco) els.push(el.pacco('pk', o.pacco[0], o.pacco[1], o.pacco[2], o.pacco[3]));
        return els;
      };
      const hud = () => [['Processi in scena', processi, 'a'], ['PID del figlio', figlio ? 702 : '·'], ['Codice di uscita', cod === null ? '·' : cod, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));
      P({ att: 'pa' }, 0, 'La shell in attesa', 'All’inizio della scena compare soltanto la shell con PID 700. Il prompt indica che attende un comando.');
      padre = 'shell · ha letto ./hello';
      P({ att: 'pa' }, 0, 'Il comando ./hello', 'Dopo la pressione del tasto Invio la shell legge il comando ./hello. Il percorso indica il file hello della directory corrente.',
        { chiedi: { d: 'Quale richiesta fa ora la shell al sistema operativo?', o: ['Caricare hello al proprio posto', 'Chiedere la creazione di un processo figlio', 'Chiedere al disco di eseguire il file'], g: 1, no: 'Se il processo 700 eseguisse hello al posto della shell, al termine mancherebbe la shell per leggere il prossimo comando.' } });
      P({ att: 'so', via: 'pa', so: 'richiesta: crea un figlio', pacco: [220, 160, 'crea un processo', 'att'] }, 1, 'La richiesta di creazione', 'La shell chiede al sistema operativo di creare un processo nuovo, copia di se stessa.');
      figlio = 'programma: shell (copia)'; processi = 2;
      P({ att: 'fg', so: 'creato il processo 702' }, 1, 'Creazione del processo 702', 'Il sistema operativo crea il figlio e gli assegna il PID 702. Per ora entrambi i processi eseguono il programma della shell.', { calc: 'PID del figlio = 702' });
      padre = 'shell · in attesa di 702';
      P({ att: 'pa', via: 'pa', pacco: [220, 160, '702'] }, 1, 'Il padre riceve il PID del figlio', 'La shell riceve il PID 702 e attende che quel processo termini.',
        { chiedi: { d: 'Il figlio sta per richiedere la sostituzione del proprio programma con hello. Quale PID avrà dopo la sostituzione?', o: ['702, lo stesso di prima', 'Un PID nuovo'], g: 0, no: 'La sostituzione cambia il programma all’interno del processo. Il figlio conserva il proprio PID.' } });
      P({ att: 'so', via: 'fg', so: 'richiesta: esegui ./hello', pacco: [590, 160, 'sostituisci con ./hello', 'att'] }, 2, 'La richiesta di sostituzione', 'Il figlio chiede al sistema operativo di sostituire il proprio programma con quello contenuto nel file hello.');
      P({ att: 'fi', via: 'fi', so: 'caricamento di hello', pacco: [556, 182, 'istruzioni'] }, 2, 'Caricamento del file', 'Il sistema operativo rende disponibili al processo 702 le istruzioni di hello. Il file eseguibile resta sul disco.');
      figlio = 'programma: hello';
      P({ att: 'fg', so: 'avvio di hello' }, 2, 'Il processo 702 esegue hello', 'Ora il processo 702 esegue hello. Il processo 700 continua ad attendere.', { calc: 'processo 702: shell → hello' });
      figlio = 'hello · scrive la sua riga';
      P({ att: 'fg' }, 2, 'Esecuzione di hello', 'Il programma chiama puts. La riga compare sullo schermo come nell’unità 1.1.1.');
      cod = p.cod; figlio = 'hello · terminato, codice ' + cod;
      P({ att: 'so', via: 'fg', so: 'il processo 702 è terminato', pacco: [590, 160, 'codice ' + cod, cod ? 'err' : ''] }, 3, 'hello termina', (cod === 0 ? 'Il programma termina con il codice 0, che indica il successo.' : 'Dopo la scrittura il programma segnala un errore con il codice 1.') + ' Il sistema operativo conserva il PID e il codice di uscita in attesa della raccolta.',
        { calc: 'codice di uscita = ' + cod, chiedi: { d: 'A chi viene comunicato il codice di uscita?', o: ['Allo schermo', 'Al processo padre, la shell', 'Al file hello'], g: 1, no: 'Il codice di uscita è destinato a chi ha avviato il programma: il padre, che era in attesa.' } });
      padre = 'esito di 702 · codice ' + cod;
      P({ att: 'pa', via: 'pa', fine: true, pacco: [220, 160, '702 · codice ' + cod, cod ? 'err' : ''] }, 3, 'Raccolta dell’esito da parte del padre', 'La shell riprende l’esecuzione e riceve il PID del figlio terminato insieme al codice di uscita.');
      figlio = null; processi = 1;
      P({ att: 'so', so: 'processo 702 eliminato' }, 3, 'Eliminazione del processo 702', 'Dopo la raccolta il sistema operativo può riutilizzare il PID 702 per un altro processo.');
      padre = 'shell · attende un comando';
      P({ att: 'pa' }, 3, 'Ritorno del prompt', 'La shell con PID 700 mostra di nuovo il prompt. Il processo 702 ha concluso l’esecuzione di hello.', { calc: 'hello è stato eseguito con il PID 702' });
      return { passi, esito: 702 };
    }
  },
  bilancio: {
    regola: [
      'Un processo ha un PID e uno stato proprio. Nel caso studiato, la shell crea un figlio che chiede di eseguire hello al posto della shell.',
      'La sostituzione cambia il programma e lascia invariato il PID. Al termine il figlio trasmette un codice di uscita, che il sistema operativo comunica al padre in attesa.'
    ],
    errori: [
      ['Confondere programma e processo.', 'Lo stesso file eseguibile può dare origine a più esecuzioni, ciascuna con il proprio PID.'],
      ['Contare un processo in più al caricamento.', 'Il processo 702 esiste già quando chiede di caricare hello.'],
      ['Trascurare il padre.', 'Durante l’esecuzione del figlio il padre resta in attesa, ed è il destinatario del codice di uscita.']
    ],
    saFare: ['Distinguere un programma da un processo.', 'Descrivere le due operazioni con cui la shell avvia un programma.', 'Indicare il destinatario del codice di uscita e il significato del valore 0.'],
    esercizi: [
      { d: 'Due shell avviano lo stesso file eseguibile, ciascuna in un figlio diverso. Entrambe le esecuzioni sono ancora in corso. Considerando soltanto i figli, quanti programmi e quanti processi si contano?', guida: 'Si scelga la risposta.', o: [
        { t: 'Due programmi, due processi', fb: 'Il file che contiene le istruzioni è uno solo. Sono due le sue esecuzioni.' },
        { t: 'Un programma, due processi', ok: true, fb: 'I due figli eseguono lo stesso programma. Ciascuno ha il proprio PID.' },
        { t: 'Un programma, un processo', fb: 'Le shell hanno creato due figli distinti, uno per ciascuna esecuzione.' }] },
      { d: 'Una shell con PID 1200 crea un figlio con PID 1207, che sostituisce poi il proprio programma con hello. Con quale PID viene eseguito hello?', segnaposto: 'Un PID', giuste: ['1207'],
        ok: 'La sostituzione avviene all’interno del figlio, che conserva il PID 1207.',
        diagnosi: [
          { se: ['1200'], msg: 'Il PID 1200 appartiene alla shell, che resta in attesa. Il programma hello viene caricato nel processo figlio.' },
          { se: ['1208'], msg: 'La sostituzione del programma lascia invariato il processo, PID compreso. Un PID nuovo è assegnato soltanto alla creazione di un processo.' }
        ],
        altro: 'Il PID è diverso. Ci si chieda in quale dei due processi viene caricato hello, e se la sostituzione cambia il PID.',
        indizi: ['I processi sono due: la shell e il figlio.', 'La sostituzione è richiesta dal figlio.', 'La sostituzione cambia il programma e lascia invariato il PID.'],
        svolgimento: ['La creazione produce il figlio, con PID 1207.', 'Il figlio sostituisce il proprio programma con hello e conserva il PID.', 'Il programma hello è eseguito con il PID 1207.'] }
    ]
  }
});
