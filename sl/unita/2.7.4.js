'use strict';
SL.registra('2.7.4', {
  titolo: 'Riuso del flusso di controllo',
  obiettivo: 'Obiettivo: riconoscere come cambia un calcolo quando cambia l’ordine dei blocchi e spiegare perché occorre proteggere il flusso di controllo.',
  concetti: [['puntatore', 'RET e il contenuto della pila'], ['pila', 'Una sequenza di destinazioni'], ['scudo', 'La necessità di altre difese']],
  filigrana: ['pila', 'puntatore', 'scudo'],
  richiami: {
    carte: [
      { sim: 'puntatore', da: 'Dall’unità 2.6.2', t: 'RET', d: 'Nel ritorno ordinario a 64 bit, RET legge dalla cima l’indirizzo a cui riprendere e, se il ritorno riesce, aumenta RSP di otto byte.' },
      { sim: 'scudo', da: 'Dall’unità 2.7.2', t: 'Dato di controllo', d: 'Un dato che determina il punto da cui proseguirà l’esecuzione, come l’indirizzo di ritorno.' },
      { sim: 'privilegi', da: 'Dall’unità 2.7.3', t: 'Memoria non eseguibile', d: 'Su una pagina priva del permesso di esecuzione il processore impedisce il prelievo delle istruzioni.' }
    ],
    domanda: { d: 'Prima di proseguire: in un ritorno ordinario riuscito, quale funzione ha il valore letto da RET in cima alla pila?', o: [
      { t: 'È l’indirizzo da cui riprende l’esecuzione', ok: true, fb: 'In un ritorno regolare quel valore è l’indirizzo che CALL ha salvato per riprendere nel chiamante.' },
      { t: 'Stabilisce il numero di byte da liberare per le variabili locali', fb: 'In questo modello la funzione libera lo spazio locale prima di eseguire RET.' },
      { t: 'Li scarta e prosegue con l’istruzione successiva', fb: 'RET è un salto: il valore prelevato diventa l’indirizzo della prossima istruzione.' }
    ] }
  },
  idea: {
    titolo: 'L’ordine determinato dalla pila',
    termini: ['riuso del codice'],
    testo: [
      'Il permesso di esecuzione di una pagina e la correttezza di un ritorno riguardano due proprietà diverse. La prima stabilisce se il processore può prelevare un’istruzione da quella pagina. La seconda riguarda la corrispondenza fra il punto in cui il chiamante attende di riprendere e la destinazione effettiva del ritorno.',
      'Il [[riuso del codice]] può far eseguire in una sequenza imprevista istruzioni già presenti in aree eseguibili. Per capire che cosa cambia nel risultato basta confrontare due operazioni. Partendo da 4, aggiungere 3 e poi raddoppiare dà 14. Invertendo l’ordine si ottiene 11.',
      { fig: 'scena', w: 720, h: 150, titolo: 'Una traccia con due blocchi e un punto di arrivo', nota: 'La figura riporta una traccia astratta. A e B indicano operazioni aritmetiche, fine indica il termine dell’osservazione.', els: [
        SL.el.cella('s0', 20, 6, 200, 40, 'indirizzo del blocco A', 'att', { piccola: true, cls: 'minuta' }), SL.el.cella('s1', 20, 54, 200, 40, 'indirizzo del blocco B', 'on', { piccola: true, cls: 'minuta' }), SL.el.cella('s2', 20, 102, 200, 40, 'indirizzo di fine', '', { piccola: true, cls: 'minuta' }),
        SL.el.box('a', 420, 0, 290, 46, 'blocco A', 'somma 3 · ret', 'att', { cls: 'stretta' }), SL.el.box('b', 420, 52, 290, 46, 'blocco B', 'raddoppia · ret', 'on', { cls: 'stretta' }), SL.el.box('f', 420, 104, 290, 42, null, 'fine', '', { cls: 'stretta' }),
        SL.el.linea('l0', 220, 26, 420, 23, 'att'), SL.el.linea('l1', 220, 74, 420, 75, 'on'), SL.el.linea('l2', 220, 122, 420, 125, '')] },
      'Le operazioni dei due blocchi sono rimaste le stesse. Per valutare l’integrità del calcolo occorre quindi controllare anche la successione dei passaggi, confrontandola con quella prevista dal programma.',
      'La sentinella segnala una differenza nel valore di guardia, mentre l’ASLR rende meno prevedibili alcuni indirizzi. L’unità 2.7.6 introduce la pila ombra, che consente di confrontare le due copie dell’indirizzo di ritorno. Il controllo dei limiti serve a prevenire la scrittura errata che potrebbe alterare il frame.'
    ]
  },
  esperimento: {
    faremo: [
      'La traccia descrive due operazioni su RAX e l’arrivo a fine. Il blocco A aggiunge 3, il blocco B raddoppia il valore corrente. Il modello considera soltanto passaggi completati, senza altre modifiche alla pila.',
      'Il confronto fra AB e BA tiene fisso il valore iniziale e cambia l’ordine delle operazioni. Le tracce AA e BB mostrano invece l’effetto della ripetizione.'
    ],
    vedrai: [
      ['pila', 'La pila', 'A sinistra: le celle ancora da leggere e la posizione di RSP.'],
      ['operation', 'I blocchi', 'A destra: le due operazioni e il punto di arrivo.'],
      ['register', 'RAX', 'In basso: il valore di RAX dopo ogni blocco.']
    ]
  },
  lab: {
    titolo: 'L’ordine dei blocchi e il risultato',
    scena: { w: 860, h: 348 },
    atti: ['La pila prima di RET', 'Il primo salto', 'Il secondo salto', 'L’arrivo', 'L’origine dell’ordine'],
    controlli: [
      { id: 'o', tipo: 'scelta', eti: 'Traccia dalla cima della pila', opzioni: [['AB', 'A, B, fine'], ['BA', 'B, A, fine'], ['AA', 'A, A, fine'], ['BB', 'B, B, fine']], valore: 'AB' },
      { id: 'x', tipo: 'scelta', eti: 'Valore iniziale di RAX', opzioni: [[4, '4'], [5, '5'], [10, '10']], valore: 4 }
    ],
    nota: 'A, B e fine sono etichette simboliche. Il modello segue una traccia già data e si ferma prima di eseguire altre istruzioni.',
    previsione: {
      domanda: (p) => 'Il blocco A aggiunge 3 a RAX e il blocco B ne raddoppia il valore. La traccia riporta ' + p.o[0] + ', ' + p.o[1] + ', fine. Partendo da RAX = ' + p.x + ', quale valore si legge alla fine?',
      opzioni: (p) => { const U = SL.unita274; return Array.from(new Set([U.calcola(p.o, p.x), U.calcola(p.o[1] + p.o[0], p.x), U.calcola('AB', p.x), U.calcola('BA', p.x), U.calcola(p.o[0], p.x), p.x])).slice(0, 4).sort((a, b) => a - b).map((v) => [v, String(v)]); }
    },
    confronto: (pred, esito, p) => 'Previsione ' + pred + '. Con ' + p.o[0] + ' il valore passa da ' + p.x + ' a ' + SL.unita274.FA[p.o[0]](p.x) + '. Con ' + p.o[1] + ' si arriva a ' + esito + '.',
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita274, passi = [], IND = { A: 'blocco A', B: 'blocco B', F: 'fine' }, HA = (a) => '0x' + a.toString(16).toUpperCase();
      const seq = [p.o[0], p.o[1], 'F'], v1 = U.FA[seq[0]](p.x), v2 = U.FA[seq[1]](v1);
      const st = { rsp: 0x7FD8, rax: p.x, dove: null };
      const quadro = (o) => {
        const els = [el.nota('n1', 20, 0, 'Pila', 'mono'), el.nota('n2', 470, 0, 'Blocchi della traccia', 'mono')];
        const righe = seq.map((b, k) => {
          const a = 0x7FD8 + 8 * k;
          return { a, txt: a < st.rsp ? null : IND[b], st: a === st.rsp ? 'att' : null };
        }).reverse();
        righe.unshift({ a: 0x7FF0, txt: 'oltre la traccia' });
        X.pila('s', righe, { x: 20, y: 28, w: 194, passo: 40, rsp: st.rsp, descriviPila: true }).forEach(e => els.push(e));
        if (el.testo) els[0].desc = false;
        els.push(el.box('ba', 470, 28, 370, 60, 'blocco A', 'RAX + 3', st.dove === 'A' ? 'att' : '', { cls: 'stretta' }),
          el.box('bb', 470, 98, 370, 60, 'blocco B', '2 × RAX', st.dove === 'B' ? 'att' : '', { cls: 'stretta' }),
          el.box('bf', 470, 168, 370, 50, 'fine', 'risultato della traccia', st.dove === 'F' ? 'att' : '', { cls: 'stretta' }),
          el.box('rip', 20, 200, 200, 58, 'punto della traccia', st.dove ? IND[st.dove] : 'prima di RET', o.salto != null ? 'att' : 'on', { cls: 'stretta' }),
          el.box('rax', 230, 200, 220, 58, 'RAX', String(st.rax), o.op ? 'att' : 'on', { cls: 'stretta' }),
          el.box('sto', 20, 280, 820, 58, 'i valori successivi di RAX', o.storia || String(p.x), o.op || o.fine ? 'on' : '', { cls: 'stretta' }));
        if (el.testo && o.salto != null) els.push(el.testo('passaggio', 'Destinazione del ritorno ' + (o.salto + 1) + ' nella traccia, ' + IND[st.dove] + '.'));
        return els;
      };
      const hud = () => [['RSP', HA(st.rsp), 'a'], ['Blocco in esecuzione', st.dove ? (st.dove === 'F' ? 'fine' : st.dove) : '·'], ['RAX', String(st.rax), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));
      const OP = (b, v) => (b === 'A' ? v + ' + 3 = ' + (v + 3) : v + ' × 2 = ' + v * 2);

      P({}, 0, 'La traccia iniziale', 'La scena riporta gli indirizzi con i nomi dei blocchi. La cima è in basso, all’indirizzo più piccolo. Le prime due tappe della traccia sono ' + seq[0] + ' e ' + seq[1] + '. RAX parte da ' + p.x + '.',
        { chiedi: { d: 'Quale etichetta compare nella cella indicata da RSP?', o: ['blocco A', 'blocco B', 'fine'], g: seq[0] === 'A' ? 0 : 1, no: 'La cima è la riga indicata da RSP. Contiene l’etichetta del blocco ' + seq[0] + '.' } });
      st.rsp = 0x7FE0; st.dove = seq[0];
      P({ salto: 0 }, 1, 'Il primo ritorno', 'La traccia porta al blocco ' + seq[0] + '. RSP avanza di otto byte. RAX contiene ancora il valore iniziale, perché l’operazione del blocco deve ancora avvenire.', { calc: 'RAX = ' + p.x });
      st.rax = v1;
      P({ op: true, storia: OP(seq[0], p.x) }, 1, 'Il calcolo di ' + seq[0], 'Nel primo blocco RAX passa da ' + p.x + ' a ' + v1 + '. Il blocco successivo userà questo risultato.',
        { calc: OP(seq[0], p.x), chiedi: { d: 'Il blocco termina con RET, e RSP vale 0x7FE0. Qual è la prossima tappa della traccia?', o: ['Nel blocco A', 'Nel blocco B', 'Il termine della traccia'], g: seq[1] === 'A' ? 0 : 1, no: 'La cella a 0x7FE0 contiene l’indirizzo del blocco ' + seq[1] + '.' } });
      st.rsp = 0x7FE8; st.dove = seq[1];
      P({ salto: 1, storia: OP(seq[0], p.x) }, 2, 'Il secondo ritorno', 'Il secondo passaggio porta al blocco ' + seq[1] + '. ' + (seq[0] === seq[1] ? 'La stessa operazione compare due volte, con due valori di partenza diversi.' : 'La seconda operazione usa il valore appena calcolato.'), { calc: 'RAX = ' + v1 });
      st.rax = v2;
      P({ op: true, storia: OP(seq[0], p.x) + ' · poi ' + OP(seq[1], v1) }, 2, 'Il calcolo di ' + seq[1], 'Il blocco ' + seq[1] + (seq[1] === 'A' ? ' aggiunge 3 al valore corrente di RAX.' : ' raddoppia il valore corrente di RAX.') + ' Il risultato passa da ' + v1 + ' a ' + v2 + '.', { calc: OP(seq[1], v1) });
      st.rsp = 0x7FF0; st.dove = 'F';
      P({ salto: 2, fine: true, storia: OP(seq[0], p.x) + ' · poi ' + OP(seq[1], v1) }, 3, 'L’arrivo', 'Il terzo RET preleva l’indirizzo di fine, e il programma prosegue da tale punto con RAX uguale a ' + v2 + '. L’ultimo passaggio lascia invariato il risultato aritmetico.', { calc: 'RAX = ' + v2 });
      const alt = U.calcola(p.o[1] + p.o[0], p.x);
      P({ fine: true, storia: OP(seq[0], p.x) + ' · poi ' + OP(seq[1], v1) }, 4, 'Il peso dell’ordine', (alt !== v2 ? 'Invertendo le operazioni, il risultato passerebbe da ' + v2 + ' a ' + alt + '.' : 'Le due operazioni sono identiche. Scambiarle lascia invariato il risultato ' + v2 + '.') + ' Per verificare il flusso di controllo si confronta la traccia con il percorso atteso. Il solo risultato numerico può essere insufficiente.', { calc: 'RAX = ' + v2, esito: ['RAX = ' + v2, 'si'] });
      return { passi, esito: v2 };
    }
  },
  bilancio: {
    regola: [
      'Nel riuso del codice cambia il percorso fra istruzioni già presenti. Il permesso di esecuzione della pagina che le contiene rimane lo stesso.',
      'La verifica dei ritorni riguarda la corrispondenza fra la destinazione osservata e quella prevista dal chiamante. Il controllo dei limiti previene gli accessi fuori dall’oggetto.'
    ],
    errori: [
      ['Ritenere che senza codice nuovo ogni effetto sia escluso.', 'Blocchi esistenti, eseguiti in un ordine scelto dall’esterno, compiono un calcolo estraneo alle previsioni del programma.'],
      ['Dare per scontato che il ritorno sia corretto.', 'Per valutarlo occorre conoscere anche il punto in cui il chiamante attende di riprendere.'],
      ['Trascurare l’ordine degli indirizzi.', 'Con RAX uguale a 4, sommare 3 e poi raddoppiare dà 14. Raddoppiare e poi sommare 3 dà 11.']
    ],
    saFare: ['Seguire una sequenza di RET, cella per cella.', 'Calcolare l’effetto di blocchi eseguiti in un ordine dato.', 'Indicare le difese che contrastano il riuso del codice.'],
    esercizi: [
      { d: 'Nel modello di questa unità il blocco A somma 3 a RAX e il blocco B lo raddoppia. RAX vale 6, e la pila contiene, dalla cima, gli indirizzi di B, di A e di fine. Quanto vale RAX all’arrivo a fine?', segnaposto: 'Un numero', giuste: ['15', 'quindici'],
        ok: 'Il raddoppio di 6 dà 12. Aggiungendo 3 nel blocco A si ottiene 15.',
        diagnosi: [
          { se: ['18'], msg: 'Il valore indicato è il risultato con l’ordine inverso, A e poi B. In cima alla pila si trova l’indirizzo di B, eseguito per primo.' },
          { se: ['12'], msg: 'Il valore indicato è quello successivo al primo blocco. Il RET del blocco B porta poi al blocco A.' },
          { se: ['9'], msg: 'In tal modo sarebbe stato eseguito soltanto il blocco A. In cima alla pila si trova l’indirizzo di B.' }
        ],
        altro: 'La traccia comincia da B. Il risultato del raddoppio diventa l’ingresso di A.',
        indizi: ['La cella in cima è prelevata per prima: è l’indirizzo di B.', 'Il blocco B raddoppia: 6 × 2 = 12.', 'Segue il blocco A, che somma 3.'],
        svolgimento: ['Primo RET: blocco B. RAX = 6 × 2 = 12.', 'Secondo RET: blocco A. RAX = 12 + 3 = 15.', 'Terzo RET: fine, con RAX = 15.'] },
      { d: 'Per quale ragione la memoria non eseguibile, da sola, lascia possibile il riuso del codice?', guida: 'Si scelga la risposta.', o: [
        { t: 'Le istruzioni eseguite appartengono già al programma, e si trovano in zone eseguibili', ok: true, fb: 'Sulla pila sono scritti soltanto indirizzi, cioè dati. Il codice eseguito è quello del programma, che deve restare eseguibile.' },
        { t: 'Durante RET la pila diventa per un istante eseguibile', fb: 'I permessi della pila restano invariati. RET legge un indirizzo dalla pila, senza eseguire alcuno dei byte che vi si trovano.' },
        { t: 'RET verifica soltanto una parte dell’indirizzo', fb: 'La larghezza dell’indirizzo e il permesso di esecuzione sono proprietà distinte. La traccia usa blocchi di una pagina eseguibile.' }] }
    ],
    sfida: ['cslez2_7_04_random_assembly_04', 'Ordine e duplicazione dei valori sullo stack']
  }
});
SL.unita274 = (() => {
  const FA = { A: (v) => v + 3, B: (v) => v * 2, F: (v) => v };
  return { FA, calcola: (ordine, x) => ordine.split('').reduce((v, b) => FA[b](v), x) };
})();
