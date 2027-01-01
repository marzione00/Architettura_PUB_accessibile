'use strict';
SL.unita533 = (() => {
  // simulazione round-robin: processi A 5, B 3, C 2; time slice q; costo s fra processi diversi
  const traccia = (p) => {
    const coda = [['A', 5], ['B', 3], ['C', 2]], turni = []; let t = 0, prec = null, cambi = 0;
    while (coda.length) {
      const j = coda.shift();
      if (prec && prec !== j[0] && p.s > 0) { turni.push({ n: 'K', da: t, d: p.s, cambio: true }); t += p.s; }
      if (prec && prec !== j[0]) cambi++;
      const d = Math.min(p.q, j[1]); turni.push({ n: j[0], da: t, d, resta: j[1] - d }); t += d; prec = j[0];
      if (j[1] - d > 0) coda.push([j[0], j[1] - d]);
    }
    return { turni, fine: t, cambi, primaB: turni.find((x) => x.n === 'B').da };
  };
  // striscia: mostra i turni fino all'indice «fino» escluso
  const striscia = (pre, T, fino, o) => {
    const el = SL.el, els = [];
    const wc = Math.min(o.wc, Math.floor(820 / T.fine) - 3);
    const visibili = T.turni.slice(0, fino);
    visibili.forEach((x, j) => {
      for (let k = x.da; k < x.da + x.d; k++) {
        const stato = x.cambio ? 'err' : j === fino - 1 && !o.fine ? 'att' : 'on';
        els.push(el.cella(pre + k, o.x + k * (wc + 3), o.y, wc, 34, x.n, stato, { gi: String(k), piccola: true }));
      }
    });
    if (el.testo) {
      els.forEach((e) => { e.desc = false; });
      const lista = visibili.map((x) => (x.cambio ? 'cambio di contesto' : x.n) + ' da ' + x.da + ' a ' + (x.da + x.d) + ' ms');
      els.push(el.testo(pre + 'lettura', lista.length ? lista.join(', ') + '.' : 'Nessun turno eseguito.'));
    }
    return els;
  };
  return { traccia, striscia };
})();
SL.registra('5.3.3', {
  titolo: 'Round-robin e costo della prelazione',
  obiettivo: 'Obiettivo: ricostruire i turni del round-robin e calcolare come il time slice e il costo dei cambi incidono sulla risposta e sulla durata complessiva.',
  concetti: [['coda', 'Un turno per ciascuno, a rotazione'], ['clock', 'Il primo turno misura la risposta'], ['bilancio', 'Il costo dei cambi']],
  filigrana: ['coda', 'clock', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'semaforo', da: 'Dall’unità 4.4.4', t: 'Il round-robin', d: 'Sul bus gli utilizzatori ricevono il servizio a turno. Sulla CPU ruotano i processi pronti.' },
      { sim: 'clock', da: 'Dall’unità 5.1.2', t: 'Il time slice', d: 'La durata massima di un turno sul processore.' },
      { sim: 'register', da: 'Dall’unità 5.1.3', t: 'Il cambio di contesto', d: 'Il salvataggio dei registri di un processo e il caricamento di quelli di un altro richiedono tempo.' }
    ],
    domanda: { d: 'Prima di proseguire: un processo richiede 5 ms e può usare la CPU per un massimo di 2 ms per turno. Quanti turni gli occorrono?', o: [
      { t: '3', ok: true, fb: 'Due turni interi coprono 4 ms, e il terzo l’ultimo millisecondo.' },
      { t: '2', fb: 'Due turni coprono 4 ms. Resta ancora un millisecondo.' },
      { t: '5', fb: 'Ogni turno dura al massimo 2 ms.' }
    ] }
  },
  idea: {
    titolo: 'La rotazione dei turni',
    termini: ['tempo di risposta di un processo', 'tempo di completamento'],
    testo: [
      'Con FCFS un processo può aspettare la fine di un lungo burst prima di ottenere la CPU. Per un programma interattivo conta anche quanto presto può iniziare a lavorare. Qui il [[tempo di risposta di un processo|tempo di risposta]] va dall’arrivo al primo turno sulla CPU. Per una richiesta sul bus, nell’unità 4.4.4, la misura comprendeva anche il servizio.',
      'Nel round-robin il processo in testa alla coda dei pronti riceve un turno di durata massima q, il time slice. Se termina o si blocca prima, libera la CPU. Se esaurisce il turno e ha ancora lavoro, si riaccoda in fondo. In caso di arrivi esattamente alla scadenza, qui i nuovi processi si accodano prima di quello uscente.',
      { fig: 'scena', w: 720, h: 100, titolo: 'A, B e C con burst di 5, 3 e 2 ms, time slice di 2 ms, cambio di 1 ms', nota: 'A, B e C sono pronti a 0 ms in quest’ordine. Ogni K indica un millisecondo di cambio fra processi diversi. Il primo avvio e la fine dell’ultimo turno non comportano costi.', els: SL.unita533.striscia('g', SL.unita533.traccia({ q: 2, s: 1 }), Infinity, { x: 10, y: 8, wc: 43, fine: true }) },
      'Nella figura A esegue per 2 ms e il cambio richiede 1 ms, quindi B inizia a 3 ms. I turni si susseguono nell’ordine A, B, C, A, B, A. Ai 10 ms dei burst si aggiungono 5 ms per i cambi. Anche il passaggio da C ad A costa 1 ms, sebbene C abbia terminato il suo lavoro e non abbia subito prelazione.',
      'Con un time slice di 4 ms l’ordine diventa A, B, C, A. I tre cambi portano la durata totale a 13 ms e B parte a 5 ms. Con q pari ad almeno 5 ms ciascun processo termina al primo turno, come con FCFS.',
      'Se ogni turno dura q e ogni cambio richiede s, in una lunga sequenza di turni interi seguiti da un cambio la frazione di tempo spesa nei cambi è s ÷ (q + s). Per una traccia finita occorre contare i passaggi tra processi diversi. Quando resta solo A, può ricevere più turni di seguito senza alcun cambio.',
      'Il [[tempo di completamento]] di un processo si misura dall’arrivo alla fine. Un processo che arriva a 3 ms, inizia a 5 ms e termina a 12 ms ha tempo di risposta 5 − 3 = 2 ms e tempo di completamento 12 − 3 = 9 ms. Se torna fra i pronti, l’attesa successiva si aggiunge alla prima nel calcolo dell’attesa totale.'
    ]
  },
  esperimento: {
    faremo: [
      'A, B e C sono pronti all’istante 0, in quest’ordine, con burst di 5, 3 e 2 ms. I controlli fissano il time slice e il costo di un cambio di contesto.',
      'La riga del tempo riporta un turno alla volta. Il primo turno di B permette di misurare la sua risposta. La durata totale dipende anche dal numero di cambi e dal loro costo.'
    ],
    vedrai: [
      ['clock', 'La riga del tempo', 'Ogni cella vale 1 ms. K indica il tempo speso nel cambio di contesto.'],
      ['tabella', 'I conteggi', 'In basso: il calcolo residuo di ciascun processo, i cambi e l’istante raggiunto.']
    ]
  },
  lab: {
    titolo: 'La rotazione, turno per turno',
    scena: { w: 860, h: 156 },
    atti: ['La coda', 'I turni', 'Il bilancio'],
    controlli: [
      { id: 'q', tipo: 'scelta', eti: 'Quanto', opzioni: [[1, '1 ms'], [2, '2 ms'], [3, '3 ms'], [4, '4 ms'], [5, '5 ms']], valore: 2 },
      { id: 's', tipo: 'scelta', eti: 'Costo di un cambio', opzioni: [[0, 'nullo'], [1, '1 ms']], valore: 1 }
    ],
    nota: 'Si contano solo i passaggi fra processi diversi. Ogni passo mostra un turno e l’eventuale cambio successivo. K indica il costo del cambio sulla riga del tempo.',
    previsione: {
      domanda: (p) => 'A, B e C sono pronti a 0 ms, in quest’ordine. Il time slice è di ' + p.q + ' ms, e un cambio di contesto ' + (p.s === 0 ? 'è istantaneo' : 'costa 1 ms') + '. A richiede 5 ms. A quale istante B riceve il suo primo turno?',
      opzioni: () => [1, 2, 3, 4, 5, 6].map((v) => [v, v + ' ms'])
    },
    confronto: (pred, esito, p) => 'Per B la previsione era di ' + pred + ' ms. Il primo turno di A dura ' + p.q + ' ms e il cambio richiede ' + p.s + ' ms. B inizia a ' + esito + ' ms.' + (pred === esito ? ' La previsione è corretta.' : ''),
    costruisci(p) {
      const U = SL.unita533, el = SL.el, T = U.traccia(p), passi = [];
      const quadro = (fino, fine) => {
        const resta = { A: 5, B: 3, C: 2 }; let cambi = 0, ora = 0;
        T.turni.slice(0, fino).forEach((x) => { if (x.cambio) cambi++; else resta[x.n] = x.resta; ora = x.da + x.d; });
        if (p.s === 0) { cambi = 0; let pr = null; T.turni.slice(0, fino).forEach((x) => { if (pr && pr !== x.n) cambi++; pr = x.n; }); }
        const els = [el.nota('t0', 20, 0, 'PROCESSORE', 'mono')].concat(U.striscia('s', T, fino, { x: 20, y: 24, wc: 51, fine }));
        ['A', 'B', 'C'].forEach((n, k) => els.push(el.box('r' + n, 20 + k * 140, 96, 130, 54, n + ' · residuo', resta[n] === 0 ? 'finito' : resta[n] + ' ms', resta[n] === 0 ? 'off' : 'on', { cls: 'stretta' })));
        els.push(el.box('cc', 440, 96, 190, 54, 'cambi di contesto', String(cambi), fine ? 'att' : 'on', { cls: 'stretta' }), el.box('tt', 640, 96, 200, 54, 'istante raggiunto', ora + ' ms', fine ? 'att' : 'on', { cls: 'stretta' }));
        return { els, cambi, ora };
      };
      const S = (fino, fine, atto, titolo, testo, extra) => { const Q = quadro(fino, fine); passi.push(Object.assign({ atto, titolo, testo, hud: [['Istante', Q.ora + ' ms', 'a'], ['Cambi', String(Q.cambi)], ['Primo turno di B', Q.ora > T.primaB || fine ? T.primaB + ' ms' : '·', 'c']], els: Q.els }, extra)); };

      S(0, false, 0, 'La coda', 'All’istante 0 la coda dei pronti contiene A, B e C, che richiedono 5, 3 e 2 ms. Il time slice è di ' + p.q + ' ms.', {
        chiedi: { d: 'Che cosa succede ad A alla fine del suo primo turno?', o: ['Si blocca', 'Si accoda dopo B e C', 'Termina'], g: p.q < 5 ? 1 : 2, no: 'A richiede 5 ms di CPU senza operazioni di ingresso o uscita. Il primo turno dura ' + p.q + ' ms.' }
      });
      let k = 0;
      T.turni.forEach((x, i) => {
        if (x.cambio) return;
        k++;
        const succ = T.turni[i + 1], fine = x.da + x.d;
        let testo = x.n + ' esegue da ' + x.da + ' a ' + fine + ' ms';
        if (!x.resta) testo += ' e termina.';
        else if (succ.n === x.n) testo += '. Rimane solo ' + x.n + ', che prosegue per un altro turno senza cambio.';
        else testo += '. Alla scadenza ' + x.n + ' torna in fondo alla coda con ' + x.resta + ' ms di lavoro residuo.';
        if (succ && succ.cambio) testo += ' Il cambio dura da ' + fine + ' a ' + (fine + succ.d) + ' ms.';
        else if (succ && succ.n !== x.n) testo += ' Il cambio è istantaneo.';
        const extra = { calc: x.n + ' da ' + x.da + ' a ' + fine + ' ms' };
        if (x.n === 'B' && x.da === T.primaB) extra.esito = ['B inizia a ' + T.primaB + ' ms', ''];
        S(i + 1 + (succ && succ.cambio ? 1 : 0), false, 1, 'Turno ' + k + ' di ' + x.n, testo, extra);
      });
      S(T.turni.length, true, 2, 'Il bilancio', 'L’ultimo processo termina a ' + T.fine + ' ms. Ai 10 ms di lavoro si aggiungono ' + (T.fine - 10) + ' ms per i cambi di contesto (' + T.cambi + ' in tutto). B ha ricevuto il primo turno a ' + T.primaB + ' ms.', { calc: '10 + ' + T.cambi + ' × ' + p.s + ' = ' + T.fine + ' ms', esito: ['B inizia a ' + T.primaB + ' ms', ''] });
      return { passi, esito: T.primaB };
    }
  },
  bilancio: {
    regola: [
      'Nel round-robin ciascun turno dura al massimo un time slice. Se il processo è ancora pronto alla scadenza, torna in fondo alla coda.',
      'Senza periodi di inattività, la durata complessiva è la somma dei burst più il costo dei cambi. Accorciare il time slice può anticipare il primo turno di chi attende e aumentare il numero di cambi.'
    ],
    errori: [
      ['Attribuire il time slice intero a un processo che termina prima.', 'Se il processo termina, il turno finisce e può iniziare il cambio di contesto.'],
      ['Contare un cambio quando il processo resta il medesimo.', 'Se la coda non contiene altri processi, il processo prosegue senza cambio di contesto.'],
      ['Adottare il time slice più breve possibile.', 'Se i cambi costano più di un turno, possono assorbire gran parte del tempo disponibile.']
    ],
    saFare: ['Simulare il round-robin con un time slice dato.', 'Calcolare tempo di risposta e durata complessiva.', 'Spiegare il compromesso nella scelta del time slice.'],
    esercizi: [
      { d: 'Due processi, X e Y, sono pronti a 0 ms in quest’ordine, con burst di 4 e 2 ms. Il time slice è di 2 ms e ogni cambio fra processi diversi costa 1 ms. A quale istante termina X?', segnaposto: 'Un numero', giuste: ['8', '8ms', 'otto'],
        ok: 'X da 0 a 2, cambio, Y da 3 a 5, cambio, X da 6 a 8.',
        diagnosi: [
          { se: ['6', '6ms'], msg: 'Sei millisecondi sono il solo lavoro utile. Vanno aggiunti i due cambi di contesto.' },
          { se: ['4', '4ms'], msg: 'X è interrotto dopo 2 ms, alla scadenza del time slice, e il turno passa a Y.' },
          { se: ['7', '7ms'], msg: 'I cambi sono due: da X a Y, e poi da Y a X.' }
        ],
        altro: 'Il valore è diverso. Si traccino i turni: X, cambio, Y, cambio, X.',
        indizi: ['X esegue da 0 a 2, poi il cambio fino a 3.', 'Y esegue da 3 a 5 e termina, poi il cambio fino a 6.', 'X esegue da 6 a 8.'],
        svolgimento: ['X: 0 → 2.', 'Cambio: 2 → 3.', 'Y: 3 → 5.', 'Cambio: 5 → 6.', 'X: 6 → 8.'] },
      { d: 'X e Y sono pronti a 0 ms in quest’ordine e richiedono 4 e 2 ms. Con round-robin, time slice di 2 ms e cambi da 1 ms, quanto vale il tempo di risposta di Y in millisecondi?', segnaposto: 'Un numero', giuste: ['3', '3ms', 'tre'],
        ok: 'X impiega il time slice di 2 ms, e il cambio ne costa 1.',
        diagnosi: [
          { se: ['2', '2ms'], msg: 'Al time slice di X segue il cambio di contesto, che costa 1 ms.' },
          { se: ['4', '4ms'], msg: 'X è interrotto alla scadenza del time slice, dopo 2 ms, anche se non ha terminato.' }
        ],
        altro: 'Il valore è diverso. Si sommino il primo time slice di X e il costo del cambio.',
        indizi: ['X esegue per un time slice: 2 ms.', 'Il cambio costa 1 ms.', '2 + 1 = 3.'],
        svolgimento: ['Primo turno di X: 0 → 2.', 'Cambio: 2 → 3.', 'Y ha inizio a 3 ms.'] },
      { d: 'A, B e C sono pronti a 0 ms in quest’ordine e richiedono 5, 3 e 2 ms. Ogni cambio costa 1 ms. Che cosa accade nel round-robin passando da un time slice di 2 ms a uno di 4 ms?', guida: 'Si scelga la risposta.', o: [
        { t: 'Meno cambi e primo turno di B più tardi', ok: true, fb: 'I cambi scendono da cinque a tre. B inizia dopo il primo turno di A e un cambio, a 5 ms invece che a 3 ms.' },
        { t: 'Più cambi e primo turno di B prima', fb: 'A esegue per 4 ms prima di cedere il turno. A B serve un turno solo per terminare.' },
        { t: 'Lo stesso numero di cambi e lo stesso inizio per B', fb: 'La somma dei burst fissa il lavoro utile. Cambi e attese dipendono dal time slice.' }] }
    ],
    sfida: ['cslez5_3_04_scheduling', 'Round-robin con quanto di tempo']
  }
});
