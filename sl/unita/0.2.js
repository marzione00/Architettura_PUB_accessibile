'use strict';
SL.registra('0.2', {
  titolo: 'Programmi e dati',
  obiettivo: 'Obiettivo: distinguere un programma dai dati sui quali opera, ed eseguire manualmente un programma di poche istruzioni.',
  concetti: [['operation', 'Istruzione'], ['richiami', 'Programma'], ['memory', 'Dati']],
  filigrana: ['operation', 'richiami', 'memory'],
  richiami: {
    carte: [
      { sim: 'cpu', da: 'Dall’unità 0.1', t: 'Il processore', d: 'Nella calcolatrice il processore legge i due numeri e li somma.' },
      { sim: 'memory', da: 'Dall’unità 0.1', t: 'La memoria', d: 'La memoria è suddivisa in caselle. Ciascuna contiene un valore.' }
    ],
    domanda: { d: 'Prima di proseguire: quale parte del calcolatore esegue le operazioni?', o: [
      { t: 'La memoria', fb: 'La memoria conserva i dati. Le operazioni sono eseguite dal processore.' },
      { t: 'Il processore', ok: true, fb: 'Il processore legge i dati dalla memoria, li elabora e vi deposita il risultato.' },
      { t: 'Lo schermo', fb: 'Lo schermo è un dispositivo di uscita. Le operazioni sono eseguite dal processore.' }
    ] }
  },
  idea: {
    titolo: 'Istruzioni, programma ed esecuzione',
    termini: ['istruzione', 'programma', 'esecuzione'],
    testo: [
      'La casella A contiene 4. Raddoppiando 4 e aggiungendo 3 si ottiene 11. Se invece si aggiunge prima 3, il numero da raddoppiare è 7 e il risultato diventa 14.',
      'Ogni operazione richiesta al processore è un’[[istruzione]]. Le istruzioni, disposte in un ordine preciso, formano un [[programma]].',
      'L’[[esecuzione]] di un programma consiste nello svolgimento delle sue istruzioni. Negli esempi di questa unità il processore parte dalla prima riga e passa ogni volta alla riga successiva.',
      { fig: 'scena', w: 700, h: 190, titolo: 'Un programma di tre righe e la casella sulla quale opera', nota: 'Al termine della terza riga la casella A contiene 11: prima 4, poi 8, infine 11.', els: [
        SL.el.box('r1', 20, 10, 400, 50, 'riga 1', 'porre 4 nella casella A', 'on', { riga: true }),
        SL.el.box('r2', 20, 70, 400, 50, 'riga 2', 'raddoppiare A', 'on', { riga: true }),
        SL.el.box('r3', 20, 130, 400, 50, 'riga 3', 'sommare 3 ad A', 'att', { riga: true }),
        SL.el.linea('l', 420, 155, 520, 100, 'att'),
        SL.el.cella('a', 520, 60, 150, 80, '11', 'att', { so: 'casella A' })] },
      'Anche le istruzioni occupano caselle di memoria. Nella figura il processore legge le istruzioni sulla sinistra. A destra si vede il contenuto di A dopo la terza istruzione.',
      'Dati diversi possono dare lo stesso risultato. Per esempio, 4 + 3 e 5 + 2 valgono entrambi 7. Per ricostruire il calcolo occorre seguire le istruzioni e i valori nelle caselle.'
    ]
  },
  esperimento: {
    faremo: [
      'Il laboratorio propone due programmi di sei righe. Per ogni riga il processore legge l’istruzione e poi la esegue.',
      'I due programmi cambiano l’ordine di tre operazioni su A. In entrambi i casi si aggiunge B, si raddoppia un valore e si sottrae 1. L’ultima riga mostra il contenuto di A.'
    ],
    vedrai: [
      ['richiami', 'Il programma', 'Il programma ha sei righe. Il numero della riga in esame compare sopra la scena e nel titolo del passo di lettura.'],
      ['memory', 'Le caselle A e B', 'A destra, i dati. Il loro valore cambia quando un’istruzione li modifica.'],
      ['terminale', 'Lo schermo', 'In basso a destra. Presenta un valore soltanto quando un’istruzione lo richiede.']
    ]
  },
  lab: {
    titolo: 'Due programmi sugli stessi numeri',
    scena: { w: 860, h: 330 },
    atti: ['Preparazione', 'Caricamento dei dati nelle caselle', 'Elaborazione', 'L’uscita'],
    nota: 'Ogni riga del programma richiede due passi: la lettura e l’esecuzione.',
    controlli: [
      { id: 'ricetta', tipo: 'scelta', eti: 'Programma', opzioni: [['sr', 'Prima la somma, poi il raddoppio'], ['rs', 'Prima il raddoppio, poi la somma']], valore: 'sr' },
      { id: 'x', tipo: 'num', eti: 'Primo numero', min: 1, max: 9, salti: [1], valore: 4 },
      { id: 'y', tipo: 'num', eti: 'Secondo numero', min: 1, max: 9, salti: [1], valore: 3 }
    ],
    previsione: {
      domanda: (p) => 'Le prime due righe scrivono ' + p.x + ' in A e ' + p.y + ' in B. Poi il programma ' + (p.ricetta === 'sr' ? 'somma B ad A, raddoppia il risultato e sottrae 1.' : 'raddoppia A, sottrae 1 e poi aggiunge B.') + ' Quale numero compare sullo schermo?',
      opzioni: (p) => Array.from(new Set([(p.x + p.y) * 2 - 1, p.x * 2 - 1 + p.y, (p.x + p.y) * 2, p.x + p.y, p.x * 2 + p.y])).sort((a, b) => a - b)
    },
    costruisci(p) {
      const el = SL.el, passi = [];
      const somma = { t: 'sommare B ad A', f: (s) => { s.A += s.B; }, c: (a, s) => a + ' + ' + s.B + ' = ' + (a + s.B) };
      const doppio = { t: 'raddoppiare A', f: (s) => { s.A *= 2; }, c: (a) => a + ' × 2 = ' + a * 2 };
      const meno = { t: 'sottrarre 1 da A', f: (s) => { s.A -= 1; }, c: (a) => a + ' − 1 = ' + (a - 1) };
      const prog = [
        { t: 'porre ' + p.x + ' nella casella A', f: (s) => { s.A = p.x; }, c: () => 'A = ' + p.x, carica: true },
        { t: 'porre ' + p.y + ' nella casella B', f: (s) => { s.B = p.y; }, c: () => 'B = ' + p.y, carica: true }
      ].concat(p.ricetta === 'sr' ? [somma, doppio, meno] : [doppio, meno, somma]).concat([{ t: 'mostrare A sullo schermo', mostra: true, c: (a) => 'schermo = ' + a }]);
      const st = { A: null, B: null, schermo: null };
      const quadro = (riga, fase, tocca) => {
        const els = [el.nota('tp', 20, 0, 'IL PROGRAMMA', 'mono'), el.nota('td', 520, 0, 'I DATI', 'mono')];
        prog.forEach((r, k) => els.push(el.box('r' + k, 20, 28 + k * 49, 430, 43, 'riga ' + (k + 1), r.t, k === riga ? 'att' : k < riga ? 'on' : '', { riga: true })));
        els.push(el.cella('A', 520, 52, 140, 84, st.A === null ? '·' : String(st.A), tocca === 'A' ? 'att' : st.A === null ? '' : 'on', { so: 'casella A' }));
        els.push(el.cella('B', 690, 52, 140, 84, st.B === null ? '·' : String(st.B), tocca === 'B' ? 'att' : st.B === null ? '' : 'on', { so: 'casella B' }));
        els.push(el.box('s', 520, 200, 310, 96, 'uscita', st.schermo === null ? 'schermo vuoto' : 'schermo: ' + st.schermo, tocca === 's' ? 'on' : '', { sim: 'terminale' }));
        if (riga >= 0 && riga < prog.length) els.push(el.pacco('seg', 458, 34 + riga * 49, fase === 'leggi' ? 'lettura' : 'esecuzione', fase === 'leggi' ? 'att' : ''));
        return els;
      };
      const hud = (riga) => [['Riga', riga == null ? '·' : riga + 1, 'a'], ['Casella A', st.A === null ? '·' : st.A, 'c'], ['Casella B', st.B === null ? '·' : st.B, 'c']];
      passi.push({ atto: 0, titolo: 'Il programma è pronto', hud: hud(null), els: quadro(-1),
        testo: 'Le sei righe del programma sono in memoria, e le caselle A e B sono vuote. L’esecuzione comincia dalla prima riga.' });
      prog.forEach((r, k) => {
        const atto = r.carica ? 1 : r.mostra ? 3 : 2;
        passi.push({ atto, titolo: 'Lettura della riga ' + (k + 1), hud: hud(k), els: quadro(k, 'leggi'),
          testo: 'Il processore legge l’istruzione «' + r.t + '». La lettura di questa riga lascia invariati i dati.' });
        const prima = st.A;
        if (!r.carica && !r.mostra) {
          const copia = { A: st.A, B: st.B }; r.f(copia);
          const sbagli = Array.from(new Set([prima, copia.A + 1, prima + 2].filter((v) => v !== copia.A))).slice(0, 2);
          const opz = [copia.A].concat(sbagli).sort((a, b) => a - b);
          passi[passi.length - 1].chiedi = { d: 'La casella A contiene ' + prima + '. Quale valore contiene dopo «' + r.t + '»?', o: opz.map(String), g: opz.indexOf(copia.A),
            no: 'L’istruzione va applicata al valore attuale di A, pari a ' + prima + (r === somma ? ', con il valore di B, pari a ' + st.B + '.' : '.') };
        }
        if (r.mostra) st.schermo = st.A; else r.f(st);
        passi.push({ atto, titolo: 'Esecuzione della riga ' + (k + 1), calc: r.c(prima, { B: st.B }), hud: hud(k), els: quadro(k, 'esegui', r.mostra ? 's' : k === 1 ? 'B' : 'A'),
          testo: r.carica ? 'La casella ' + (k === 0 ? 'A' : 'B') + ' riceve il valore ' + (k === 0 ? st.A : st.B) + '.' : r.mostra ? 'Lo schermo riceve una copia del contenuto di A. La casella conserva il proprio valore.' : 'La casella A riceve il valore nuovo, ' + st.A + '. Prima dell’operazione A conteneva ' + prima + '.' });
      });
      passi.push({ atto: 3, titolo: 'Il programma è terminato', calc: 'schermo = ' + st.schermo, hud: hud(null), els: quadro(prog.length, null, 's'),
        testo: 'Tutte le righe sono state eseguite. Il programma è rimasto invariato dall’inizio alla fine, mentre la casella A ha cambiato valore più volte. Con l’altro programma le stesse istruzioni, disposte in ordine diverso, conducono a un risultato differente.' });
      return { passi, esito: st.schermo };
    }
  },
  bilancio: {
    regola: [
      'Un programma specifica le operazioni da eseguire. Nei due esempi il processore percorre le sei righe in ordine.',
      'Il risultato dipende sia dai dati di partenza sia dall’ordine delle operazioni. Due esecuzioni possono dare lo stesso risultato anche se i dati iniziali sono diversi.'
    ],
    errori: [
      ['Eseguire le righe in un ordine diverso da quello scritto.', 'L’ordine è parte del programma: «sommare e poi raddoppiare» e «raddoppiare e poi sommare» sono due programmi distinti.'],
      ['Trascurare che una casella contiene un solo valore.', 'L’arrivo di un valore nuovo sostituisce il valore precedente.'],
      ['Confondere programma e dati.', 'Il programma stabilisce quali operazioni eseguire sui dati. Per esempio, «raddoppiare A» è un’istruzione e il numero contenuto in A è un dato.']
    ],
    saFare: ['Distinguere un’istruzione da un dato.', 'Eseguire manualmente un programma breve, annotando i valori contenuti nelle caselle.', 'Spiegare perché l’ordine delle istruzioni influisce sul risultato.'],
    esercizi: [
      { d: 'Un programma è composto dalle istruzioni: porre 4 in A; raddoppiare A; sommare 3 ad A; raddoppiare A. Quale valore contiene A al termine?', segnaposto: 'Un numero', giuste: ['22'],
        ok: 'I valori di A sono, nell’ordine, 4, 8, 11 e 22.',
        diagnosi: [
          { se: ['28'], msg: 'Si ottiene 28 se si aggiunge 3 prima di entrambi i raddoppi. La seconda istruzione richiede di raddoppiare 4.' },
          { se: ['19'], msg: 'Si ottiene 19 eseguendo i due raddoppi di seguito. Il programma aggiunge 3 fra il primo e il secondo.' },
          { se: ['11'], msg: 'Dopo la terza istruzione A vale 11. Rimane da eseguire l’ultimo raddoppio.' },
          { se: ['14'], msg: 'Il calcolo (4 + 3) × 2 dà 14. La seconda istruzione porta A a 8 prima della somma.' }
        ],
        altro: 'Si annoti il contenuto di A dopo ogni istruzione. Fra i due raddoppi va eseguita una somma.',
        indizi: ['Dopo la seconda istruzione A vale 8.', 'Dopo la terza istruzione A vale 11.', 'L’ultima istruzione raddoppia 11.'],
        svolgimento: ['Porre 4 in A: A vale 4.', 'Raddoppiare A: A vale 8. Sommare 3 ad A: A vale 11.', 'Raddoppiare A: A vale 22.'] },
      { d: 'Nel laboratorio si sceglie due volte il primo programma, prima con 4 e 3, poi con 5 e 2. Che cosa cambia fra le due esecuzioni subito dopo la seconda riga?', guida: 'Si indichi che cosa cambia.', o: [
        { t: 'Le operazioni richieste', fb: 'Le operazioni richieste restano le stesse. Cambiano i numeri iniziali.' },
        { t: 'I valori nelle caselle', ok: true, fb: 'La prima volta A contiene 4 e B contiene 3. La seconda A contiene 5 e B contiene 2. Dopo la somma A vale 7 in entrambi i casi.' },
        { t: 'L’ordine delle righe', fb: 'L’ordine è parte del programma, e resta invariato. Cambiano i dati.' }] }
    ]
  }
});
