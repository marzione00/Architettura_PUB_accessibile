'use strict';
SL.unita511 = (() => {
  const BL = { A: 5, B: 8 }, PID = { A: 34, B: 35 };
  const blocco = (p, k) => p.pagine === 'comune' ? 5 : BL[k];
  // fase: 0 l'inizio · 1 entra chi scrive · 2 la traduzione · 3 la scrittura · 4 entra chi legge · 5 la lettura
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], att = f >= 4 ? p.r : f >= 1 ? p.w : '', val = (k) => (f >= 3 && blocco(p, k) === blocco(p, p.w) ? p.dato : 0), wc = (o.w - 2 * o.gap) / 3;
    ['A', 'B'].forEach((k, j) => {
      const y = o.y + j * (o.h + 14), on = att === k;
      els.push(el.box(pre + 'p' + k, o.x, y, wc, o.h, 'processo ' + k + ' · PID ' + PID[k], on ? 'in esecuzione' : 'attende la CPU', on ? 'att' : 'on', { cls: 'stretta' }),
        el.box(pre + 't' + k, o.x + wc + o.gap, y, wc, o.h, 'tabella di ' + k + ' · 0x1000', '→ blocco ' + blocco(p, k), on && (f === 2 || f === 5) ? 'att' : on ? 'on' : 'off', { cls: 'stretta' }),
        el.box(pre + 'm' + k, o.x + 2 * (wc + o.gap), y, wc, o.h, (p.pagine === 'comune' ? 'blocco comune ' : 'blocco privato ') + blocco(p, k), 'x = ' + val(k), (f === 3 && k === p.w) || (f === 5 && k === p.r) ? 'att' : 'on', { cls: 'stretta' }));
    });
    return els;
  };
  return { BL, PID, blocco, quadro };
})();
SL.registra('5.1.1', {
  titolo: 'Il processo come astrazione di esecuzione e protezione',
  obiettivo: 'Obiettivo: distinguere un programma dalle sue esecuzioni e ricavare il valore letto da ciascun processo in una pagina privata o condivisa.',
  concetti: [['process', 'Un programma, più esecuzioni'], ['tabella', 'Ogni processo ha la propria mappa'], ['scudo', 'Pagine private e condivise']],
  filigrana: ['process', 'tabella', 'memory'],
  richiami: {
    carte: [
      { sim: 'process', da: 'Dall’unità 1.1.5', t: 'Il processo', d: 'Un’istanza di un programma, con stato e risorse propri. Il PID identifica il processo durante la sua vita.' },
      { sim: 'privilegi', da: 'Dall’unità 2.5.1', t: 'Il kernel', d: 'La parte del sistema che amministra le risorse comuni.' },
      { sim: 'memory', da: 'Dall’unità 1.1.2', t: 'L’indirizzo', d: 'Il numero che individua una cella di memoria.' }
    ],
    domanda: { d: 'Prima di proseguire: un editor mostra due finestre. Quanti processi le gestiscono?', o: [
      { t: 'Il numero di finestre non basta per stabilirlo', ok: true, fb: 'Un solo processo può gestire entrambe le finestre. Per distinguere i processi si possono confrontare i loro PID.' },
      { t: 'Uno, perché il programma è lo stesso', fb: 'Più processi possono eseguire le istruzioni dello stesso programma.' },
      { t: 'Due, uno per finestra', fb: 'Un editor può aprire una seconda finestra in un processo già attivo.' }
    ] }
  },
  idea: {
    titolo: 'L’indirizzo 0x1000 nei processi A e B',
    termini: ['spazio di indirizzamento', 'indirizzo virtuale', 'tabella delle pagine'],
    testo: [
      'Il file eseguibile di un editor contiene le istruzioni e i dati iniziali del programma. Si supponga che il sistema crei due processi per eseguirlo. A ha PID 34 e B ha PID 35. Ciascuno ha il proprio stato di esecuzione, con registri e pila, e può tenere aperti file diversi. Una seconda finestra, da sola, non implica la creazione di un altro processo.',
      'In ciascun processo il codice, i dati, la pila e la memoria allocata durante l’esecuzione occupano regioni dello [[spazio di indirizzamento]]. Per leggere un byte a un dato [[indirizzo virtuale]], il processore usa la corrispondenza stabilita dalla [[tabella delle pagine]] attiva. La pagina individua il blocco in memoria fisica. La posizione del byte all’interno della pagina si conserva nel blocco. Il processore può riutilizzare una traduzione recente senza rileggere la tabella.',
      { fig: 'scena', w: 720, h: 138, titolo: 'Due pagine private dopo la scrittura di A', nota: 'La tabella di B conduce al blocco 8, dove x vale ancora 0. Il 7 è nel blocco 5, che appartiene ad A.', els: SL.unita511.quadro('g', { pagine: 'private', dato: 7, w: 'A', r: 'B' }, 5, { x: 10, y: 0, w: 700, gap: 12, h: 54 }) },
      'Nel primo caso la variabile x ha una copia privata per processo. Con pagine di 4096 byte, 0x1000 è il primo indirizzo della pagina 1. La tabella di A la associa al blocco 5 e quella di B al blocco 8. Entrambe le copie di x valgono inizialmente zero. A scrive 7 nel blocco 5. Quando la CPU passa a B, la lettura di x raggiunge il blocco 8 e restituisce ancora zero.',
      'Il kernel può anche consentire ai due processi di usare lo stesso blocco. Se entrambe le tabelle associano la pagina 1 al blocco 5 con permessi di lettura e scrittura, dopo la scrittura di A anche B legge 7. Nel laboratorio lo stesso numero di blocco compare allora in entrambe le righe. Le tabelle e i permessi spiegano perché B può leggere il dato scritto da A. Il PID serve a identificare il processo.'
    ]
  },
  esperimento: {
    faremo: [
      'A e B partono con x uguale a 0 all’indirizzo virtuale 0x1000. Si scelgono il valore da scrivere, chi scrive e chi legge dopo il completamento della scrittura.',
      'Con A che scrive e B che legge, il passaggio dalle pagine private a quella condivisa cambia il risultato. Se a leggere è ancora A, il confronto permette di isolare l’effetto della scelta del lettore.'
    ],
    vedrai: [
      ['process', 'I processi', 'Le due righe indicano i PID e il processo che ha la CPU. All’inizio entrambi attendono il turno.'],
      ['tabella', 'Le tabelle', 'Per ogni processo è indicato il blocco a cui corrisponde l’indirizzo 0x1000.'],
      ['memory', 'La memoria fisica', 'Accanto a ciascun blocco compare il valore di x. Lo stesso numero di blocco nelle due righe indica una sola cella per x.']
    ]
  },
  lab: {
    titolo: 'Due processi, un indirizzo',
    scena: { w: 860, h: 140 },
    atti: ['Due esecuzioni', 'La scrittura', 'La lettura'],
    controlli: [
      { id: 'pagine', tipo: 'scelta', eti: 'Memoria di x', opzioni: [['private', 'due pagine private'], ['comune', 'una pagina condivisa']], valore: 'private' },
      { id: 'dato', tipo: 'scelta', eti: 'Valore scritto', opzioni: [[7, '7'], [23, '23'], [99, '99']], valore: 7 },
      { id: 'w', tipo: 'scelta', eti: 'Scrive', opzioni: [['A', 'il processo A'], ['B', 'il processo B']], valore: 'A' },
      { id: 'r', tipo: 'scelta', eti: 'Poi legge', opzioni: [['A', 'il processo A'], ['B', 'il processo B']], valore: 'B' }
    ],
    nota: 'x parte da 0. Le pagine private usano i blocchi 5 e 8. La pagina condivisa usa il blocco 5 per entrambi i processi.',
    previsione: {
      domanda: (p) => (p.pagine === 'comune' ? 'A e B condividono la cella di x.' : 'A e B hanno copie private di x.') + ' Il valore iniziale è 0. Il processo ' + p.w + ' scrive ' + p.dato + ' in x a 0x1000. Poi ' + p.r + ' legge x allo stesso indirizzo virtuale. Quale valore trova?',
      opzioni: (p) => [[0, '0, il valore iniziale'], [p.dato, String(p.dato)]]
    },
    confronto: (pred, esito, p) => {
      const motivo = p.w === p.r ? 'Lo stesso processo scrive e poi rilegge la cella.' : p.pagine === 'comune' ? 'Entrambi gli accessi raggiungono il blocco 5.' : 'La scrittura e la lettura raggiungono blocchi diversi.';
      return 'La previsione indicava ' + pred + '. Il processo ' + p.r + ' legge ' + esito + '. ' + (pred === esito ? 'La previsione è corretta.' : motivo);
    },
    costruisci(p) {
      const U = SL.unita511, passi = [], stesso = p.w === p.r, scrittura = U.blocco(p, p.w), lettura = U.blocco(p, p.r), letto = scrittura === lettura ? p.dato : 0;
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, w: 820, gap: 14, h: 56 });
      const hud = (f) => [['In esecuzione', f >= 4 ? p.r : f >= 1 ? p.w : '·', 'a'], ['0x1000 →', f >= 5 ? 'blocco ' + lettura : f === 2 || f === 3 ? 'blocco ' + scrittura : '·'], ['Letto', f >= 5 ? String(letto) : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Due processi dello stesso programma', 'A e B hanno PID 34 e 35 e attendono la CPU. La variabile x, inizialmente a zero, ha indirizzo virtuale 0x1000 in entrambi i processi. ' + (p.pagine === 'comune' ? 'Le due tabelle indicano la stessa cella del blocco 5.' : 'Le due copie di x occupano blocchi distinti.'), {});
      P(1, 1, 'Il turno di ' + p.w, 'Il kernel assegna la CPU a ' + p.w + ' e attiva la tabella delle pagine di questo processo. La prossima operazione è una scrittura in x.', {});
      P(2, 1, 'La traduzione', 'L’indirizzo 0x1000 è all’inizio della pagina 1. Per ' + p.w + ' questa pagina corrisponde al blocco ' + scrittura + ' della memoria fisica.', { calc: '0x1000 → blocco ' + scrittura });
      P(3, 1, 'La scrittura', p.w + ' scrive ' + p.dato + ' nel blocco ' + scrittura + '. ' + (p.pagine === 'comune' ? 'La figura riporta lo stesso dato nelle due righe perché la cella è una sola.' : 'La copia privata dell’altro processo conserva il valore iniziale.'), { calc: 'blocco ' + scrittura + ' ← ' + p.dato });
      P(4, 2, 'Il turno del lettore', (stesso ? 'La CPU rimane a ' + p.r + '.' : 'Il kernel passa la CPU da ' + p.w + ' a ' + p.r + '.') + ' La prossima operazione è la lettura di x a 0x1000.', { chiedi: { d: 'Quale tabella stabilisce la traduzione per la lettura?', o: ['La tabella di A', 'La tabella di B'], g: p.r === 'A' ? 0 : 1, no: 'La traduzione dipende dal processo che compie la lettura, anche se il blocco è condiviso.' } });
      P(5, 2, 'La lettura', 'La tabella di ' + p.r + ' conduce al blocco ' + lettura + '. ' + (stesso ? 'Il processo rilegge il valore che ha appena scritto.' : lettura === scrittura ? 'La lettura raggiunge la cella condivisa aggiornata da ' + p.w + '.' : 'La scrittura di ' + p.w + ' ha modificato solo la sua copia privata.') + ' Il valore letto è ' + letto + '.', { calc: '0x1000 → blocco ' + lettura + ' → ' + letto, esito: ['legge ' + letto, ''] });
      return { passi, esito: letto };
    }
  },
  bilancio: {
    regola: [
      'Il PID identifica il processo. La tabella attiva stabilisce come si traducono gli indirizzi usati da quel processo.',
      'Lo stesso indirizzo virtuale può indicare due celle private oppure una cella condivisa. La lettura restituisce l’ultimo valore scritto nella cella raggiunta.'
    ],
    errori: [
      ['Contare le finestre per contare i processi.', 'Più finestre possono appartenere a un solo processo.'],
      ['Dedurre la condivisione dal nome della variabile.', 'Per stabilire se due accessi raggiungono lo stesso byte occorre conoscere il blocco e la posizione al suo interno.'],
      ['Leggere un indirizzo virtuale come una posizione fisica.', 'La posizione fisica dipende dalla tabella del processo in esecuzione.']
    ],
    saFare: ['Distinguere programma e processo.', 'Seguire un indirizzo virtuale attraverso la tabella corretta.', 'Distinguere una copia privata da un dato condiviso.'],
    esercizi: [
      { d: 'A e B eseguono il medesimo programma, con due copie private di una variabile a 0x1000. Entrambe valgono inizialmente 0. A vi scrive 15. In seguito B vi scrive 40. Infine A legge l’indirizzo 0x1000. Quale valore trova?', segnaposto: 'Un numero', giuste: ['15', 'quindici'],
        ok: 'A legge attraverso la propria tabella, e ritrova il 15 che aveva scritto.',
        diagnosi: [
          { se: ['40', 'quaranta'], msg: 'Il 40 è stato scritto da B nel proprio blocco. La tabella di A conduce altrove.' },
          { se: ['0', 'zero'], msg: 'A aveva scritto 15 nella propria cella. B ha aggiornato soltanto la propria copia.' },
          { se: ['55'], msg: 'Le due scritture riguardano celle diverse, e i valori restano separati.' }
        ],
        altro: 'Il valore è diverso. Si considerino soltanto le scritture compiute da A.',
        indizi: ['Le due copie sono in celle distinte.', 'La scrittura di B modifica il blocco di B.', 'Il blocco di A contiene ancora 15.'],
        svolgimento: ['A scrive 15 nel proprio blocco.', 'B scrive 40 nel proprio blocco.', 'A legge il proprio blocco: 15.'] },
      { d: 'Due processi del medesimo programma leggono entrambi l’indirizzo virtuale 0x2000. Basta questa informazione per concludere che leggano la stessa cella fisica?', guida: 'Si scelga la risposta.', o: [
        { t: 'No, occorre sapere a quale blocco conduce ciascuna tabella', ok: true, fb: 'Lo stesso indirizzo può indicare una pagina condivisa o due pagine private.' },
        { t: 'Sì, l’indirizzo è il medesimo', fb: 'L’indirizzo è virtuale. La cella fisica dipende dalla tabella del processo.' },
        { t: 'Sì, poiché il programma è il medesimo', fb: 'Lo stesso programma può lavorare su due copie private della variabile.' }] },
      { d: 'Due processi distinti sono stati avviati dallo stesso file eseguibile. Quale elemento hanno sicuramente in comune?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il file con le istruzioni da cui hanno avuto origine', ok: true, fb: 'Lo stesso file può dare origine a processi con PID e dati diversi.' },
        { t: 'Il PID', fb: 'Ogni processo ha un PID diverso.' },
        { t: 'Il contenuto delle variabili', fb: 'I dati privati dei due processi possono assumere valori diversi.' }] }
    ],
    sfida: ['cslez5_1_01_processes', 'Programmi, processi e parallelismo']
  }
});
