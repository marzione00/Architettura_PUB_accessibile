'use strict';
SL.registra('2.7.2', {
  titolo: 'Dalla scrittura fuori limite ai dati di controllo',
  obiettivo: 'Obiettivo: distinguere la capacità del buffer dalla lunghezza richiesta e riconoscere, in uno schema dato, le zone esposte a una scrittura fuori limite.',
  concetti: [['memory', 'Un buffer nel frame'], ['scudo', 'Oltre il limite'], ['puntatore', 'I dati di controllo']],
  filigrana: ['scudo', 'memory', 'puntatore'],
  richiami: {
    carte: [
      { sim: 'scudo', da: 'Dall’unità 2.3.5', t: 'Accessi esterni ai limiti', d: 'In C scrivere oltre i limiti di un array ha comportamento indefinito. Il programma può anche proseguire senza un errore visibile.' },
      { sim: 'pila', da: 'Dall’unità 2.7.1', t: 'Il frame visto da RBP', d: 'Con il prologo dell’unità precedente, `[rbp]` contiene il valore salvato di RBP e `[rbp + 8]` l’indirizzo di ritorno.' },
      { sim: 'memory', da: 'Dall’unità 2.5.3', t: 'Buffer', d: 'Una zona di memoria impiegata come deposito temporaneo per i byte in transito.' }
    ],
    domanda: { d: 'Prima di proseguire: un buffer di 8 byte comincia all’indirizzo 0x8FD0. Qual è l’indirizzo del suo ultimo byte?', o: [
      { t: '0x8FD7', ok: true, fb: 'Gli otto byte occupano gli indirizzi da 0x8FD0 a 0x8FD7. L’ultimo si trova sette posizioni dopo il primo.' },
      { t: '0x8FD8', fb: 'Il valore indicato è il primo indirizzo dopo la fine del buffer. L’ultimo byte si trova una posizione prima.' },
      { t: '0x8FE0', fb: 'Otto byte dopo 0x8FD0 si trova 0x8FD8, poiché otto in esadecimale si scrive 8.' }
    ] }
  },
  idea: {
    titolo: 'Il contenuto delle celle successive al buffer',
    termini: ['traboccamento', 'dato di controllo'],
    testo: [
      'Una funzione deve ricevere una riga di testo in un buffer locale di otto byte. Nel frame illustrato il compilatore ha lasciato quattro byte di riempimento fra il buffer e un contatore. Quei quattro byte restano fuori dal buffer, anche se la funzione non li usa.',
      'Quando una copia scrive oltre la capacità del buffer si ha un [[traboccamento]]. In C basta la prima scrittura esterna perché il comportamento sia indefinito. Per studiare quali dati sono a rischio, la figura rappresenta una disposizione precisa e la simulazione procede per indirizzi crescenti. Il linguaggio non garantisce questa successione di effetti.',
      { fig: 'scena', w: 720, h: 96, titolo: 'Il frame di questa unità, per indirizzi crescenti', nota: 'Gli spostamenti si contano in byte dall’inizio del buffer. Il contatore comincia a 12 e occupa quattro byte.', els: [
        ['a', 0, 170, 'buffer', 'on', 0, 7],
        ['b', 176, 110, 'riempimento', '', 8, 11],
        ['c', 292, 110, 'contatore', 'on', 12, 15],
        ['d', 408, 150, 'RBP salvato', 'att', 16, 23],
        ['e', 564, 156, 'ritorno', 'att', 24, 31]
      ].flatMap(([id, x, w, nome, stato, da, a], i) => {
        const misura = (a - da + 1) + ' byte', intervallo = 'da ' + da + ' a ' + a;
        const campo = SL.el.box(id, x, 0, w, 54, nome, misura, stato, { cls: 'stretta' });
        const nota = SL.el.nota('p' + (i + 1), x, 62, intervallo, 'mono minuta');
        if (!SL.el.testo) return [campo, nota];
        campo.desc = nota.desc = false;
        const voce = nome === 'ritorno' ? 'Indirizzo di ritorno' : nome[0].toUpperCase() + nome.slice(1);
        return [campo, nota, SL.el.testo('voce' + id, voce + ', ' + misura + ', posizioni ' + intervallo + (stato === 'att' ? ' (in evidenza).' : '.'))];
      }) },
      'Nel disegno una richiesta di nove byte supera di uno la capacità. Il byte in eccesso cade nel riempimento. Con una disposizione diversa potrebbe trovarsi lì una variabile ancora in uso. L’assenza di un cambiamento visibile non dimostra che la copia sia corretta.',
      'L’indirizzo di ritorno è un [[dato di controllo]] perché stabilisce dove deve riprendere il chiamante. Il valore salvato di RBP serve invece a ripristinare il suo registro. Se uno dei due dati cambia, la funzione può perdere il riferimento corretto o il ritorno può fallire.',
      'La direzione in cui cresce la pila riguarda l’allocazione dello spazio. L’ordine delle scritture dipende dalla copia. Prima di iniziare occorre verificare che la sorgente offra abbastanza byte leggibili e che la destinazione possa contenerli tutti.'
    ]
  },
  esperimento: {
    faremo: [
      'Il disegno segue una richiesta di n byte partendo dall’indice zero di un buffer di otto. Ogni casella rappresenta un byte e il valore 41 è in esadecimale.',
      'Il confronto fra 8 e 9 byte mostra il primo superamento del limite. I valori riportati sotto lo schema descrivono soltanto la memoria simulata. Nessuna delle celle modificate viene usata per eseguire un ritorno.'
    ],
    vedrai: [
      ['memory', 'Il frame, byte per byte', 'In alto: i 32 byte del frame su due file, con lo spostamento sopra ciascuno.'],
      ['scudo', 'I byte esterni al buffer', 'Il contatore dei byte esterni e le celle segnalate individuano la parte eccedente.'],
      ['puntatore', 'Le conseguenze', 'In basso: il valore del contatore, del RBP salvato e dell’indirizzo di ritorno dopo la copia.']
    ]
  },
  lab: {
    titolo: 'Una copia di n byte in un buffer di otto',
    scena: { w: 860, h: 372 },
    atti: ['La disposizione', 'All’interno del buffer', 'Oltre il limite', 'Un dato del programma', 'I dati di controllo', 'Il conto'],
    controlli: [
      { id: 'n', tipo: 'scelta', eti: 'Byte da copiare', opzioni: [[6, '6'], [8, '8'], [9, '9'], [13, '13'], [17, '17'], [25, '25'], [28, '28']], valore: 9 }
    ],
    nota: 'Modello con celle contigue e scritture in ordine crescente. Ogni byte copiato vale 0x41. La copia di dati grezzi non aggiunge altri byte.',
    previsione: {
      domanda: (p) => 'Nello schema il buffer occupa gli spostamenti da 0 a 7. Seguono il riempimento, da 8 a 11, il contatore, da 12 a 15, il RBP salvato, da 16 a 23, e l’indirizzo di ritorno, da 24 a 31. La simulazione scrive ' + p.n + ' byte a partire dallo spostamento 0. In quale zona cade l’ultimo byte scritto?',
      opzioni: () => SL.unita272.ZONE.map((z) => z[0])
    },
    confronto: (pred, esito, p) => 'Previsione «' + pred + '». L’ultimo spostamento è ' + p.n + ' − 1 = ' + (p.n - 1) + '. La zona corrispondente è ' + esito + '. ' + (p.n <= 8 ? 'La richiesta rientra nella capacità.' : 'Con otto byte disponibili la richiesta va respinta prima della copia.'),
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita272, passi = [], n = p.n, ult = n - 1, zona = U.zonaDi(ult);
      const ORIG = [null, null, null, null, null, null, null, null, null, null, null, null, 3, 0, 0, 0, 0x20, 0x90, 0, 0, 0, 0, 0, 0, 0x34, 0x12, 0x40, 0, 0, 0, 0, 0];
      // I valori di otto byte superano la precisione dei numeri ordinari: il conto si fa con interi grandi.
      const leggiG = (da, quanti, fin) => { let v = 0n; for (let j = quanti - 1; j >= 0; j--) v = v * 256n + BigInt(da + j < fin ? 0x41 : ORIG[da + j]); return v; };
      const leggi = (da, quanti, fin) => (quanti > 4 ? leggiG(da, quanti, fin) : Number(leggiG(da, quanti, fin)));
      const HV = (v) => '0x' + v.toString(16).toUpperCase();
      // fin: numero di byte già copiati; acc: intervallo [da, a) dei byte scritti in questo passo.
      const quadro = (o) => {
        const fin = o.fin, els = [el.nota('z1', 20, 0, 'BUFFER', 'mono', fin > 0 ? 'on' : ''), el.nota('z2', 428, 0, 'RIEMPIMENTO', 'mono', fin > 8 ? 'err' : ''), el.nota('z3', 632, 0, 'CONTATORE', 'mono', fin > 12 ? 'err' : ''),
          el.nota('z4', 20, 108, 'RBP SALVATO', 'mono', fin > 16 ? 'err' : ''), el.nota('z5', 428, 108, 'INDIRIZZO DI RITORNO', 'mono', fin > 24 ? 'err' : '')];
        for (let b = 0; b < 32; b++) {
          const scritto = b < fin, nuovo = o.acc && b >= o.acc[0] && b < o.acc[1];
          els.push(el.cella('y' + b, 20 + (b % 16) * 51, b < 16 ? 46 : 154, 47, 40, scritto ? '41' : ORIG[b] == null ? '·' : X.esa2(ORIG[b]), scritto ? (b >= 8 ? 'err' : nuovo ? 'att' : 'on') : ORIG[b] == null ? 'off' : '', { piccola: true, cls: 'minuta', so: String(b) }));
        }
        const cont = leggi(12, 4, fin), rbp = leggi(16, 8, fin), rit = leggi(24, 8, fin);
        const RBP0 = 0x9020n, RIT0 = 0x401234n;
        els.push(el.box('b1', 20, 216, 190, 60, 'byte copiati', String(fin), o.fase === 1 ? 'att' : 'on', { cls: 'stretta' }),
          el.box('b2', 220, 216, 190, 60, 'esterni al buffer', String(Math.max(0, fin - 8)), fin > 8 ? 'err' : '', { cls: 'stretta' }),
          el.box('b3', 420, 216, 420, 60, 'contatore, che valeva 3', cont === 3 ? '3' : X.num(cont), cont !== 3 ? 'err' : '', { cls: 'stretta' }),
          el.box('b4', 20, 290, 400, 66, 'copia di RBP nel modello', HV(rbp), rbp !== RBP0 ? 'err' : '', { cls: 'stretta' }),
          el.box('b5', 440, 290, 400, 66, 'cella del ritorno', HV(rit), rit !== RIT0 ? 'err' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = (fin) => [['Byte copiati', fin + ' su ' + n, 'a'], ['Esterni al buffer', String(Math.max(0, fin - 8))], ['Zona raggiunta', fin ? U.BREVI[U.ZONE.findIndex((z) => z[0] === U.zonaDi(fin - 1))] : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o.fin), els: quadro(o) }, extra));

      const o0 = [n - 1, n, n + 1];
      P({ fin: 0, fase: 0 }, 0, 'Il frame prima della copia', 'Lo schema mostra 32 byte in ordine di indirizzo crescente. I primi otto appartengono al buffer. Il contatore vale 3, la copia di RBP vale 0x9020 e la cella del ritorno contiene 0x401234. I numeri sono memorizzati in ordine little-endian. La richiesta è di ' + n + ' byte.',
        { chiedi: { d: 'Una copia di ' + n + ' byte parte dallo spostamento 0. Qual è l’ultimo spostamento scritto?', o: o0.map(String), g: 0, no: 'Gli spostamenti partono da zero: ' + n + ' byte occupano gli spostamenti da 0 a ' + (n - 1) + '.' } });
      const f1 = Math.min(n, 8);
      P({ fin: f1, fase: 1, acc: [0, f1] }, 1, n <= 8 ? 'La copia rientra nel buffer' : 'Il buffer è pieno', (n < 8 ? 'La copia scrive ' + n + ' byte, e si arresta prima della fine del buffer. Le celle successive restano invariate.' : n === 8 ? 'La copia scrive 8 byte e riempie il buffer esattamente, fino allo spostamento 7. Nessuna cella esterna è modificata.' : 'I primi 8 byte riempiono il buffer, fino allo spostamento 7. Dei ' + n + ' byte richiesti, quelli che restano sono già fuori dal buffer. Una verifica preventiva avrebbe rifiutato la richiesta.'), { calc: f1 + ' byte nel buffer' });
      if (n > 8) {
        const f2 = Math.min(n, 12);
        P({ fin: f2, fase: 2, acc: [8, f2] }, 2, 'Il primo byte esterno al buffer', 'Lo spostamento 8 è il primo esterno. ' + (f2 === 9 ? 'Un byte cade' : (f2 - 8) + ' byte cadono') + ' nel riempimento. Il contatore è ancora a 3, ma il limite del buffer è già stato superato.', { calc: (f2 - 8) + ' byte nel riempimento' });
      }
      if (n > 12) {
        const f3 = Math.min(n, 16);
        P({ fin: f3, fase: 3, acc: [12, f3] }, 3, 'Il contatore alterato', (f3 - 12 === 1 ? 'Un byte raggiunge' : (f3 - 12) + ' byte raggiungono') + ' il contatore, una variabile del programma. Valeva 3, e ora vale ' + X.num(leggi(12, 4, f3)) + '. Il valore si ricava dai quattro byte mostrati, a partire dal meno significativo.', { calc: 'contatore = ' + X.num(leggi(12, 4, f3)) });
      }
      if (n > 16) {
        const f4 = Math.min(n, 24);
        P({ fin: f4, fase: 4, acc: [16, f4] }, 4, 'Il RBP salvato', (f4 - 16 === 1 ? 'Un byte entra' : (f4 - 16) + ' byte entrano') + ' nella cella del RBP salvato, che valeva 0x9020 e ora vale ' + HV(leggi(16, 8, f4)) + '. È cambiata la copia in memoria. Il registro RBP in uso conserva per ora il suo valore.', { calc: 'RBP salvato = ' + HV(leggi(16, 8, f4)) });
      }
      if (n > 24) {
        P({ fin: n, fase: 5, acc: [24, n] }, 4, 'Un dato di controllo alterato', 'Il contenuto della cella del ritorno è diverso dal valore salvato da CALL. La simulazione si ferma alla lettura dei dati. Un programma reale potrebbe interrompersi anche prima del ritorno.', { calc: 'cella del ritorno alterata' });
      }
      const esterni = Math.max(0, n - 8);
      P({ fin: n, fase: 6 }, 5, esterni ? 'La capacità superata' : 'Una richiesta nei limiti',
        esterni ? 'La richiesta supera la capacità di ' + esterni + ' byte. Nello schema l’ultima zona interessata è ' + zona + '. Con un controllo preventivo la funzione rifiuterebbe la richiesta senza scrivere.' :
          'La richiesta di ' + n + ' byte rientra nel buffer. Restano disponibili ' + (8 - n) + ' byte.',
        { calc: 'max(0, ' + n + ' − 8) = ' + esterni + ' byte esterni', esito: [zona, esterni ? 'no' : 'si'] });
      return { passi, esito: zona };
    }
  },
  bilancio: {
    regola: [
      'Per una richiesta di n byte e un buffer di capacità C, i byte in eccesso sono max(0, n − C). Se n supera C, la routine deve gestire l’errore prima di scrivere.',
      'Le zone esposte dipendono dalla disposizione del frame. L’alterazione di un contatore può falsare un risultato, quella dell’indirizzo di ritorno può compromettere il flusso di controllo.'
    ],
    errori: [
      ['Ritenere innocua una scrittura che cade nel riempimento.', 'Il limite del buffer è già stato superato. In C il comportamento è indefinito anche quando tutti i dati osservati sembrano corretti.'],
      ['Contare i byte a partire da uno.', 'Una copia di 8 byte scrive gli spostamenti da 0 a 7. L’ultimo spostamento è la lunghezza meno 1.'],
      ['Attendersi un errore al momento della scrittura.', 'La memoria può essere scrivibile anche oltre il singolo oggetto. L’errore può passare inosservato oppure causare un arresto.']
    ],
    saFare: ['Individuare le zone del frame raggiunte da una copia di lunghezza data.', 'Calcolare il numero di byte scritti all’esterno del buffer.', 'Spiegare perché l’integrità dell’indirizzo di ritorno è importante.'],
    esercizi: [
      { d: 'Una funzione riceve una richiesta di copia di 13 byte in un buffer di 8 byte. Di quanti byte la richiesta supera la capacità?', segnaposto: 'Un numero', giuste: ['5', 'cinque'],
        ok: 'La richiesta supera di 13 − 8 = 5 byte la capacità. La routine deve rifiutarla prima della copia.',
        diagnosi: [
          { se: ['13'], msg: 'Tredici è la lunghezza totale. Il buffer può contenere i primi otto byte.' },
          { se: ['8'], msg: 'Otto è la capacità disponibile. La domanda riguarda la parte eccedente.' },
          { se: ['4'], msg: 'Anche il byte di indice 8 sarebbe esterno al buffer. Gli indici in eccesso vanno da 8 a 12 inclusi.' },
          { se: ['6'], msg: 'L’indice 7 appartiene ancora al buffer. Gli otto byte disponibili vanno conteggiati tutti.' }
        ],
        altro: 'La parte eccedente è la differenza positiva fra i byte richiesti e i posti disponibili.',
        indizi: ['Gli indici del buffer vanno da 0 a 7.', 'L’ultimo indice richiesto è 12.', 'Gli indici da 8 a 12 vanno contati inclusi gli estremi.'],
        svolgimento: ['La richiesta è di 13 byte.', 'Il buffer contiene al massimo 8 byte.', 'L’eccedenza è 13 − 8 = 5 byte.'] },
      { d: 'In un programma C una copia scrive 10 byte in un buffer di 8, e i due byte in eccesso cadono nel riempimento, senza effetti visibili. Come va giudicato il programma?', guida: 'Si scelga la risposta.', o: [
        { t: 'Scorretto: il limite del buffer è stato superato', ok: true, fb: 'Il confine da rispettare è quello del buffer. Il fatto che la cella successiva fosse riempimento è una circostanza accidentale, priva di garanzie.' },
        { t: 'Corretto: il riempimento è privo di dati', fb: 'Il riempimento è presente per scelta del compilatore, e può cambiare. Una scrittura oltre il buffer ha comportamento indefinito.' },
        { t: 'Corretto, finché la copia resta lontana dall’indirizzo di ritorno', fb: 'La distanza da altri oggetti può cambiare. Il confine da rispettare resta quello del buffer.' }] }
    ],
    sfida: ['cslez2_7_03_random_assembly_03', 'Epilogo, variabili locali e chiamate']
  }
});
SL.unita272 = (() => {
  const ZONE = [['il buffer', 0, 7], ['il riempimento', 8, 11], ['il contatore', 12, 15], ['il RBP salvato', 16, 23], ['l’indirizzo di ritorno', 24, 31]];
  return { ZONE, BREVI: ['buffer', 'riempimento', 'contatore', 'RBP salvato', 'ritorno'], zonaDi: (b) => ZONE.find((z) => b >= z[1] && b <= z[2])[0] };
})();
