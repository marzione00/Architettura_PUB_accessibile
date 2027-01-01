'use strict';
SL.registra('1.1.6', {
  titolo: 'Seguire hello attraverso il sistema',
  obiettivo: 'Obiettivo: indicare la destinazione della riga scritta da hello in base al comando di avvio e prevedere il contenuto di un file dopo una sequenza di comandi.',
  concetti: [['terminale', 'Terminale'], ['output', 'Uscita standard'], ['file', 'File']],
  filigrana: ['file', 'terminale', 'output'],
  richiami: {
    carte: [
      { sim: 'output', da: 'Dall’unità 1.1.1', t: 'L’uscita standard', d: 'È il canale su cui puts scrive la riga. All’avvio di hello è già aperto.' },
      { sim: 'file', da: 'Dalle unità 1.1.1 e 1.1.4', t: 'Il file', d: 'Un percorso permette di raggiungere un file. Nel laboratorio il file contiene righe di testo.' },
      { sim: 'process', da: 'Dall’unità 1.1.5', t: 'Il processo figlio', d: 'Nel modello dell’unità 1.1.5 la shell crea un figlio. Il figlio esegue hello e mantiene il proprio PID.' }
    ],
    domanda: { d: 'Prima di proseguire: chi chiede di creare il processo in cui verrà eseguito hello?', o: [
      { t: 'Il file eseguibile', fb: 'Il file su disco è inerte. La creazione è richiesta dalla shell al sistema operativo.' },
      { t: 'La shell', ok: true, fb: 'La shell richiede un processo figlio, nel quale viene poi caricato hello.' },
      { t: 'Il programma hello', fb: 'All’avvio di hello il processo esiste già: è stato richiesto dalla shell.' }
    ] }
  },
  idea: {
    titolo: 'Due destinazioni per la stessa riga',
    termini: ['terminale', 'redirezione'],
    testo: [
      'Il comando `./hello` fa comparire una riga di testo sul [[terminale]], la finestra in cui si digitano i comandi e si leggono le risposte. Nell’esempio la shell ha l’uscita standard collegata al terminale. Quando crea il figlio, gli trasmette questo collegamento.',
      'Per conservare la riga in un file si può chiedere alla shell una [[redirezione]]. Prima di avviare hello, il figlio collega la propria uscita standard al file. L’uscita della shell resta collegata al terminale.',
      'Con `./hello > esito` il figlio apre il file `esito` per la scrittura. Se il file esiste, l’apertura ne cancella il contenuto prima ancora che hello inizi a scrivere. Al termine rimane la sola riga scritta da hello.',
      'Con `./hello >> esito` il figlio apre il file per aggiungere dati in coda. Se contiene già due righe complete, al termine ne contiene tre. Entrambi i comandi creano il file se manca. Si suppone che l’apertura, l’avvio e la scrittura riescano.',
      { fig: 'scena', w: 700, h: 190, titolo: 'Tre comandi, due destinazioni', nota: 'Senza redirezione la riga compare sul terminale. Con `>` sostituisce il contenuto di esito, con `>>` si aggiunge in coda.', els: [
        SL.el.box('a1', 10, 10, 240, 46, null, './hello', '', { sim: 'terminale', riga: true }),
        SL.el.linea('l1', 250, 33, 420, 33, 'att'),
        SL.el.box('b1', 420, 10, 270, 46, null, 'terminale', 'att', { sim: 'output', riga: true }),
        SL.el.box('a2', 10, 72, 240, 46, null, './hello > esito', '', { sim: 'terminale', riga: true }),
        SL.el.linea('l2', 250, 95, 420, 95, 'on'),
        SL.el.box('b2', 420, 72, 270, 46, null, 'esito, una sola riga', 'on', { sim: 'file', riga: true }),
        SL.el.box('a3', 10, 134, 240, 46, null, './hello >> esito', '', { sim: 'terminale', riga: true }),
        SL.el.linea('l3', 250, 157, 420, 157, 'on'),
        SL.el.box('b3', 420, 134, 270, 46, null, 'file esito, in coda', 'on', { sim: 'file', riga: true })] },
      'In tutti e tre i casi hello chiama `puts("hello")`. Il nome `esito` e il simbolo di redirezione servono alla shell. Il programma riceve un canale già aperto e può scrivervi senza conoscere il nome del file.'
    ]
  },
  esperimento: {
    faremo: [
      'Il file `esito` esiste già. Si sceglie quante righe complete contiene all’inizio e si ripete lo stesso comando da una a tre volte.',
      'Per prevedere il numero finale di righe conviene annotare il contenuto del file subito dopo ogni apertura e poi dopo ogni scrittura. Sul terminale si contano soltanto le righe prodotte da hello, escludendo i comandi e il prompt.'
    ],
    vedrai: [
      ['terminale', 'La shell e il processo', 'In alto. La shell legge il comando. Accanto compare il processo figlio nel quale viene eseguito hello.'],
      ['output', 'L’uscita standard', 'Al centro. Il riquadro indica la destinazione alla quale il canale è collegato in quel momento.'],
      ['file', 'Le due destinazioni', 'In basso. A sinistra le righe comparse sul terminale, a destra le righe contenute nel file esito.']
    ]
  },
  lab: {
    titolo: 'Tre modi di avviare hello',
    scena: { w: 860, h: 372 },
    atti: ['Stato iniziale', 'Prima esecuzione', 'Seconda esecuzione', 'Terza esecuzione', 'Conteggio finale'],
    nota: 'Ogni esecuzione aggiunge sei passi. Il comando, le righe iniziali e il numero di esecuzioni sono modificabili.',
    controlli: [
      { id: 'cmd', tipo: 'scelta', eti: 'Comando', opzioni: [['t', './hello'], ['s', './hello > esito'], ['a', './hello >> esito']], valore: 's' },
      { id: 'n', tipo: 'num', eti: 'Righe iniziali nel file', min: 0, max: 3, salti: [1], valore: 2 },
      { id: 'k', tipo: 'num', eti: 'Esecuzioni', min: 1, max: 3, salti: [1], valore: 2 }
    ],
    previsione: {
      domanda: (p) => 'Il file esito contiene ' + p.n + (p.n === 1 ? ' riga' : ' righe') + '. Viene eseguito ' + (p.k === 1 ? 'una volta' : p.k + ' volte') + ' il comando ' + ({ t: './hello', s: './hello > esito', a: './hello >> esito' })[p.cmd] + '. Quante righe contiene il file al termine?',
      opzioni: (p) => Array.from(new Set([0, 1, p.n, p.k, p.n + p.k])).sort((a, b) => a - b)
    },
    confronto: (pred, esito, p) => 'La previsione indicava ' + pred + (pred === 1 ? ' riga' : ' righe') + ' nel file. Il file ne contiene ' + esito + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' :
      p.cmd === 't' ? 'In assenza di redirezione l’uscita standard resta collegata al terminale, e il file resta invariato.' :
      p.cmd === 's' ? 'Il simbolo semplice svuota il file a ogni esecuzione: al termine resta soltanto la riga scritta dall’ultima.' :
      'Il simbolo raddoppiato conserva il contenuto: ogni esecuzione aggiunge una riga a quelle già presenti.'),
    costruisci(p) {
      const el = SL.el, passi = [];
      const CMD = { t: './hello', s: './hello > esito', a: './hello >> esito' }[p.cmd];
      const ORD = ['prima', 'seconda', 'terza'];
      let file = Array.from({ length: p.n }, (_, i) => ({ id: 'v' + i, t: 'nota' })), schermo = [], seriale = 0;
      let shell = 'in attesa di un comando', proc = null, canale = '·', verso = '', giro = 0;
      const quadro = (o) => {
        o = o || {};
        const els = [
          el.box('sh', 20, 10, 290, 78, 'shell · processo 700', shell, o.att === 'sh' ? 'att' : '', { sim: 'terminale' }),
          el.box('us', 300, 116, 260, 78, 'uscita standard · collegata a', canale, o.att === 'us' ? 'att' : (verso ? 'on' : ''), { sim: 'output' }),
          el.zona('zt', 20, 232, 390, 126, 'terminale · righe comparse', verso === 't' ? 'on' : ''),
          el.zona('zf', 450, 232, 390, 126, 'file esito · righe contenute', verso === 'f' ? 'on' : ''),
          el.linea('lt', 360, 194, 215, 232, verso === 't' ? 'on' : '', verso !== 't'),
          el.linea('lf', 500, 194, 645, 232, verso === 'f' ? 'on' : '', verso !== 'f')
        ];
        if (proc) els.push(el.box('pr', 550, 10, 290, 78, 'processo ' + (701 + giro) + ' · figlio', proc, o.att === 'pr' ? 'att' : 'on', { sim: 'process' }),
          el.linea('l1', 310, 49, 550, 49, o.via === 'crea' ? 'att' : ''), el.linea('l2', 640, 88, 480, 116, o.via === 'scrive' ? 'att' : ''));
        schermo.forEach((r, i) => els.push(el.cella('s' + i, 34 + i * 62, 276, 58, 52, r, o.nuova === 's' + i ? 'att' : 'on', { cls: 'minuta', gi: 'riga ' + (i + 1) })));
        if (!schermo.length) els.push(el.nota('vs', 34, 292, 'nessuna riga', 'mono'));
        file.forEach((r, i) => els.push(el.cella(r.id, 464 + i * 62, 276, 58, 52, r.t, o.nuova === r.id ? 'att' : (r.t === 'hello' ? 'on' : ''), { cls: 'minuta', gi: 'riga ' + (i + 1) })));
        if (!file.length) els.push(el.nota('vf', 464, 292, 'file vuoto', 'mono', o.vuoto ? 'att' : ''));
        if (o.pacco) els.push(el.pacco('pk', o.pacco[0], o.pacco[1], o.pacco[2], o.pacco[3]));
        return els;
      };
      const hud = () => [['Righe nel file', file.length, 'a'], ['Righe sul terminale', schermo.length], ['Esecuzione', giro ? giro + ' di ' + p.k : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({ att: 'sh' }, 0, 'Stato iniziale', 'La shell attende un comando. Il file esito ' + (p.n === 0 ? 'esiste ed è vuoto' : 'contiene ' + p.n + (p.n === 1 ? ' riga, scritta' : ' righe, scritte') + ' in precedenza') + '. Sul terminale hello non ha ancora scritto righe.');

      for (giro = 1; giro <= p.k; giro++) {
        const a = giro, prima = file.length;
        shell = 'ha letto: ' + CMD; proc = null; canale = '·'; verso = '';
        P({ att: 'sh' }, a, 'La shell legge il comando', (p.k > 1 ? 'Comincia la ' + ORD[giro - 1] + ' esecuzione. ' : '') + (p.cmd === 't'
          ? 'È stato digitato ./hello. Il comando contiene soltanto il percorso del programma, senza simboli di redirezione.'
          : 'È stato digitato ' + CMD + '. La shell interpreta il simbolo di redirezione e il nome esito. Al programma hello arriva il canale già predisposto.'));
        shell = 'attende la fine del figlio'; proc = 'programma: shell (copia)'; canale = 'terminale'; verso = 't';
        P({ att: 'pr', via: 'crea' }, a, 'Creazione del processo figlio', 'Come nell’unità 1.1.5, la shell richiede al sistema operativo un processo figlio, al quale è assegnato il PID ' + (701 + giro) + '. Il figlio è una copia della shell e ne eredita anche l’uscita standard, per ora collegata al terminale.',
          giro === 1 && p.cmd !== 't' && prima > 0 ? { chiedi: { d: 'Prima del caricamento di hello il figlio predispone la redirezione verso il file esito, che contiene ' + prima + (prima === 1 ? ' riga' : ' righe') + '. Con il comando ' + CMD + ', che cosa accade alle righe già presenti?', o: ['Si cancellano', 'Restano e la nuova riga va in coda', 'Restano e la nuova riga va in testa'], g: p.cmd === 's' ? 0 : 1, no: p.cmd === 's' ? 'Il simbolo semplice richiede un file svuotato: il contenuto precedente è cancellato prima della scrittura.' : 'Il simbolo raddoppiato conserva il contenuto, e colloca la scrittura in coda al file.' } } : undefined);
        if (p.cmd === 't') {
          P({ att: 'us' }, a, 'Collegamento invariato', 'Senza redirezione il figlio mantiene il collegamento al terminale. Il file esito resta chiuso.');
        } else if (p.cmd === 's') {
          canale = 'file esito'; verso = 'f';
          file = [];
          P({ att: 'us', vuoto: true }, a, 'Apertura in scrittura', 'Il figlio apre esito con > e vi collega l’uscita standard. ' + (prima === 0 ? 'Il file era già vuoto.' : 'L’apertura ha cancellato ' + prima + (prima === 1 ? ' riga.' : ' righe.')) + ' Ora hello può scrivere la prima riga.', { calc: 'righe nel file: ' + prima + ' → 0' });
        } else {
          canale = 'esito (in coda)'; verso = 'f';
          P({ att: 'us' }, a, 'Apertura in aggiunta', 'Il figlio apre esito con >> e vi collega l’uscita standard. ' + (prima === 0 ? 'La prima scrittura comincerà all’inizio del file vuoto.' : 'La prossima scrittura comincerà dopo l’ultima riga.'), { calc: 'righe nel file: ' + prima });
        }
        proc = 'programma: hello';
        P({ att: 'pr', via: 'scrive', pacco: [590, 92, 'hello'] }, a, 'Avvio di hello e scrittura', 'Il figlio esegue hello al posto della shell. La funzione puts scrive una riga sull’uscita standard.',
          giro === 1 ? { chiedi: { d: 'Dopo questa scrittura, dove comparirà il prompt della shell?', o: ['Sul terminale', 'Nel file esito', 'In entrambe le destinazioni'], g: 0, no: 'Solo il figlio può aver cambiato il collegamento. La shell usa ancora il terminale.' } } : undefined);
        if (verso === 't') {
          schermo.push('hello');
          P({ att: 'us', nuova: 's' + (schermo.length - 1), pacco: [200, 204, 'hello'] }, a, 'La riga giunge sul terminale', 'Il sistema operativo trasmette la riga al terminale, dove compare sotto il comando. Il file esito è rimasto con ' + file.length + (file.length === 1 ? ' riga.' : ' righe.'), { calc: 'righe nel file: ' + file.length + ' (invariate)' });
        } else {
          file.push({ id: 'h' + (seriale++), t: 'hello' });
          P({ att: 'us', nuova: file[file.length - 1].id, pacco: [590, 204, 'hello'] }, a, 'La riga è scritta nel file', 'Il sistema operativo scrive la riga nel file esito, ' + (file.length === 1 ? 'che ora contiene una riga sola' : 'in coda alle altre: ora le righe sono ' + file.length) + '. Sul terminale non compare la riga di hello.', { calc: 'righe nel file: ' + (file.length - 1) + ' + 1 = ' + file.length });
        }
        proc = 'terminato · codice 0'; shell = 'ha raccolto il codice 0';
        P({ att: 'sh' }, a, 'hello termina', 'La shell riceve il codice di uscita 0 e mostra il prompt sul terminale.' + (p.cmd === 't' ? ' Il prompt compare sotto la riga scritta da hello.' : ' La redirezione riguardava solo il figlio.'),
          giro < p.k && p.cmd === 's' && giro === 1 ? { chiedi: { d: 'Il file contiene ora 1 riga. Sta per essere eseguito di nuovo ' + CMD + '. Quante righe conterrà al termine?', o: ['1', '2'], g: 0, no: 'Anche la prossima esecuzione svuota il file prima della scrittura: la riga attuale sarà cancellata e sostituita da una nuova.' } } : undefined);
      }
      giro = p.k; proc = null; canale = '·'; verso = ''; shell = 'in attesa di un comando';
      const fine = file.length;
      P({}, p.k + 1, 'Conteggio finale', 'Dopo ' + (p.k === 1 ? 'una esecuzione' : p.k + ' esecuzioni') + ' di ' + CMD + ' il file esito contiene ' + fine + (fine === 1 ? ' riga' : ' righe') + ', e sul terminale ' + (schermo.length === 0 ? 'non è comparsa alcuna riga.' : schermo.length === 1 ? 'è comparsa una riga.' : 'sono comparse ' + schermo.length + ' righe.'),
        { calc: p.cmd === 't' ? 'righe nel file = ' + p.n + ' (mai aperto)' : p.cmd === 's' ? 'righe nel file = 1, per qualunque numero di esecuzioni' : 'righe nel file = ' + p.n + ' + ' + p.k + ' = ' + fine });
      return { passi, esito: fine, atti: ['Stato iniziale'].concat(['Prima esecuzione', 'Seconda esecuzione', 'Terza esecuzione'].slice(0, p.k), ['Conteggio finale']) };
    }
  },
  bilancio: {
    regola: [
      'La shell interpreta il comando e il figlio prepara l’uscita standard prima di avviare hello. Nel caso studiato, senza redirezione il figlio eredita il collegamento al terminale.',
      'Con `>` ogni apertura svuota il file. Con `>>` ogni scrittura aggiunge una riga in coda. In entrambi i casi il prompt della shell continua a comparire sul terminale.'
    ],
    errori: [
      ['Impiegare il simbolo semplice per aggiungere.', 'Il comando con `>` cancella il contenuto precedente del file, anche quando la nuova scrittura è più corta.'],
      ['Attendersi la riga anche sullo schermo.', 'Il canale ha una sola destinazione. Se è collegato al file, la riga è assente dal terminale.'],
      ['Ritenere che hello riceva il nome del file.', 'La shell interpreta il simbolo e il nome del file. Il programma viene avviato con l’uscita già collegata.']
    ],
    saFare: ['Indicare la destinazione dell’uscita di un programma per ciascuno dei tre comandi.', 'Prevedere il numero di righe contenute in un file dopo una sequenza di redirezioni.', 'Spiegare perché il programma resta identico nei tre casi.'],
    esercizi: [
      { d: 'Il file esito contiene 2 righe. Si esegue una volta `./hello > esito` e poi due volte `./hello >> esito`. Quante righe contiene il file al termine?', segnaposto: 'Un numero', giuste: ['3'],
        ok: 'Il primo comando svuota il file e scrive una riga. Gli altri due ne aggiungono una ciascuno.',
        diagnosi: [
          { se: ['5'], msg: 'Cinque sarebbe il totale con tre aggiunte. Il primo comando cancella le due righe iniziali.' },
          { se: ['1'], msg: 'Una riga sola resterebbe se tutti e tre i comandi usassero il simbolo semplice. Gli ultimi due usano quello raddoppiato.' },
          { se: ['4'], msg: 'Le due righe iniziali sono cancellate dal primo comando. Il conto va ripreso dal file svuotato.' }
        ],
        altro: 'Il conteggio è diverso. Si seguano i tre comandi uno alla volta, annotando il numero di righe dopo ciascuno.',
        indizi: ['Il primo comando usa il simbolo semplice.', 'Dopo il primo comando il file contiene una riga sola.', 'Ciascuno dei due comandi successivi aggiunge una riga in fondo.'],
        svolgimento: ['Dopo `./hello > esito` il file contiene 1 riga: le 2 iniziali sono state cancellate.', 'Dopo il primo `./hello >> esito` le righe sono 2.', 'Dopo il secondo `./hello >> esito` le righe sono 3.'] },
      { d: 'Viene eseguito `./hello > esito`. Che cosa compare sul terminale subito dopo il comando?', guida: 'Si scelga la risposta.', o: [
        { t: 'La riga hello', fb: 'L’uscita standard di hello è collegata al file. La riga viene scritta lì.' },
        { t: 'Soltanto il nuovo prompt', ok: true, fb: 'La riga è stata registrata nel file. Sul terminale la shell presenta il prompt successivo.' },
        { t: 'Il contenuto del file esito', fb: 'La visualizzazione del file non è stata richiesta. La redirezione scrive nel file senza presentarne il contenuto.' }] },
      { d: 'Quale comando lascia nel file esito esattamente una riga, qualunque fosse il suo contenuto precedente?', guida: 'Si scelga la risposta.', o: [
        { t: './hello', fb: 'In assenza di redirezione il file resta invariato, e conserva le righe che aveva.' },
        { t: './hello > esito', ok: true, fb: 'Il file viene svuotato e riceve l’unica riga scritta da hello.' },
        { t: './hello >> esito', fb: 'L’aggiunta in coda conserva le righe precedenti, alle quali si somma la nuova.' }] }
    ],
    sfida: ['lez01_04_filesystem_ops', 'Operazioni elementari sui file']
  }
});
