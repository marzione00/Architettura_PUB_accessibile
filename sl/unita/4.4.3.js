'use strict';
SL.unita443 = (() => {
  // sequenza dei cicli: I indirizzo, A attesa, D dato
  const cicli = (n, w, modo) => { const s = []; if (modo === 'raffica') { s.push('I'); for (let k = 0; k < w; k++) s.push('A'); for (let k = 0; k < n; k++) s.push('D'); } else for (let j = 0; j < n; j++) { s.push('I'); for (let k = 0; k < w; k++) s.push('A'); s.push('D'); } return s; };
  const ST = { I: 'att', A: 'zero', D: 'on' };
  // striscia dei primi «fino» cicli; o: { x, y, w, h, spenta }
  const striscia = (pre, seq, fino, o) => {
    const parte = seq.slice(0, fino);
    const celle = parte.map((c, k) => SL.el.cella(pre + k, o.x + k * (o.w + 2), o.y, o.w, o.h, c, o.spenta ? (c === 'D' ? 'on' : 'off') : ST[c], { gi: String(k + 1), piccola: true }));
    if (SL.el.testo && parte.length) {
      const nomi = { I: 'indirizzo e comando', A: 'attesa', D: 'dati' }, gruppi = [];
      for (let i = 0, j; i < parte.length; i = j) {
        j = i + 1;
        while (j < parte.length && parte[j] === parte[i]) j++;
        gruppi.push((j === i + 1 ? 'Ciclo ' + j : 'Cicli da ' + (i + 1) + ' a ' + j) + ', ' + nomi[parte[i]]);
      }
      celle.forEach(e => { e.desc = false; });
      celle.push(SL.el.testo(pre + 'testo', (o.spenta ? 'Per confronto. ' : '') + (seq.lastIndexOf('I') === 0 ? 'Raffica. ' : 'Transazioni singole. ') + gruppi.join('. ') + '.'));
    }
    return celle;
  };
  const NOMI = { raffica: 'raffica', singole: 'transazioni singole' };
  return { cicli, striscia, NOMI };
})();
SL.registra('4.4.3', {
  titolo: 'Transazioni e semantica del protocollo',
  obiettivo: 'Obiettivo: confrontare i cicli e il tempo necessari a trasferire un blocco di parole consecutive con una raffica o con transazioni singole.',
  concetti: [['clock', 'Ogni ciclo ha un compito'], ['coda', 'Parole in successione'], ['bus', 'Il costo in cicli del protocollo']],
  filigrana: ['clock', 'bus', 'coda'],
  richiami: {
    carte: [
      { sim: 'bus', da: 'Dall’unità 4.4.1', t: 'La transazione', d: 'L’iniziatore presenta indirizzo e comando dopo aver ottenuto il turno. In lettura il destinatario invia il dato.' },
      { sim: 'clock', da: 'Dall’unità 2.1.4', t: 'Il ciclo di clock', d: 'A 100 MHz ogni ciclo di clock dura 10 ns.' },
      { sim: 'tabella', da: 'Dall’unità 4.4.2', t: 'La banda di picco', d: 'La banda di picco presuppone che ogni ciclo trasporti il massimo numero di byte possibile.' }
    ],
    domanda: { d: 'Prima di proseguire: una transazione occupa un ciclo per l’indirizzo, due cicli di attesa e un ciclo per il dato. Quanto dura?', o: [
      { t: '4 cicli', ok: true, fb: '1 + 2 + 1 = 4.' },
      { t: '3 cicli', fb: 'Va contato anche il ciclo in cui è trasferito il dato.' },
      { t: '2 cicli', fb: 'Oltre a indirizzo e dato sono presenti i due cicli di attesa.' }
    ] }
  },
  idea: {
    titolo: 'Il contenuto di ogni ciclo',
    termini: ['protocollo del bus', 'ciclo di attesa del bus', 'raffica'],
    testo: [
      'Il [[protocollo del bus]] stabilisce come si svolge lo scambio. In questo modello sincrono il conteggio inizia a bus già assegnato e trascura il costo dell’arbitraggio. L’iniziatore presenta indirizzo e comando in un ciclo (I). Se il destinatario deve preparare la risposta, ogni [[ciclo di attesa del bus|ciclo di attesa]] (A) tiene occupato il bus. Segue il trasferimento dei dati (D), una parola di quattro byte per ciclo.',
      'Per leggere quattro parole consecutive con transazioni singole, l’iniziatore presenta quattro indirizzi. Se a ogni indirizzo seguono due cicli di attesa, ogni lettura occupa 1 ciclo di richiesta, 2 di attesa e 1 per il dato. Le quattro letture richiedono quindi 4 × (1 + 2 + 1) = 16 cicli.',
      'In una [[raffica]] l’iniziatore comunica l’indirizzo iniziale e il numero totale di parole. Il destinatario ricava gli indirizzi successivi aggiungendo ogni volta quattro all’indirizzo in byte. Dopo l’attesa iniziale fornisce una parola a ogni ciclo. Con una richiesta, due cicli di attesa e quattro di dati bastano 1 + 2 + 4 = 7 cicli.',
      { fig: 'scena', w: 720, h: 190, titolo: 'Quattro parole, due cicli di attesa', nota: 'La lettera I indica indirizzo e comando, A un ciclo di attesa, D un ciclo che trasporta una parola. I cicli D sono quattro in entrambe le sequenze.', els: [SL.el.nota('ga', 10, 0, 'RAFFICA · 7 CICLI', 'mono')].concat(SL.unita443.striscia('gr', SL.unita443.cicli(4, 2, 'raffica'), 24, { x: 10, y: 22, w: 40, h: 36 }), [SL.el.nota('gb', 10, 92, 'TRANSAZIONI SINGOLE · 16 CICLI', 'mono')], SL.unita443.striscia('gs', SL.unita443.cicli(4, 2, 'singole'), 24, { x: 10, y: 114, w: 40, h: 36 })) },
      'A 100 MHz ogni ciclo dura 10 ns. Per gli stessi 16 byte si passa da 160 ns a 70 ns. La raffica evita tre richieste e le relative attese, risparmiando 3 × (1 + 2) = 9 cicli. La frazione di cicli che trasportano dati sale da 4/16 a 4/7.'
    ]
  },
  esperimento: {
    faremo: [
      'La cronologia mostra come cambia il numero di cicli al variare delle parole, delle attese per richiesta e del modo di trasferimento.',
      'Con le attese a zero restano i cicli di indirizzo. Per quattro parole la raffica richiede ancora un solo indirizzo, mentre le transazioni singole ne richiedono quattro.'
    ],
    vedrai: [
      ['coda', 'Le parole', 'In alto: le parole da trasferire, con il loro indirizzo.'],
      ['clock', 'La cronologia', 'Al centro: una cella per ciclo, con I, A oppure D.'],
      ['bilancio', 'Il confronto', 'In basso, all’ultimo passo: la cronologia dell’altro modo.']
    ]
  },
  lab: {
    titolo: 'Raffica o transazioni singole',
    scena: { w: 860, h: 282 },
    atti: ['Le parole', 'La cronologia', 'Il totale'],
    controlli: [
      { id: 'n', tipo: 'scelta', eti: 'Parole', opzioni: [[2, '2'], [4, '4'], [6, '6']], valore: 4 },
      { id: 'w', tipo: 'scelta', eti: 'Cicli di attesa', opzioni: [[0, '0'], [1, '1'], [2, '2']], valore: 2 },
      { id: 'modo', tipo: 'scelta', eti: 'Modo', opzioni: [['raffica', 'raffica'], ['singole', 'transazioni singole']], valore: 'raffica' }
    ],
    nota: 'Ogni parola occupa quattro byte. Il primo ciclo di richiesta è numerato 1. Un passo può raggruppare più cicli.',
    previsione: {
      domanda: (p) => 'Occorre trasferire ' + p.n + ' parole consecutive con ' + (p.modo === 'raffica' ? 'una raffica.' : 'transazioni singole.') + ' Ogni richiesta occupa un ciclo' + (p.w === 0 ? ' senza attese.' : p.w === 1 ? ' seguito da un ciclo di attesa.' : ' seguito da ' + p.w + ' cicli di attesa.') + ' Ogni parola richiede un ciclo di dati. Quanti cicli occorrono in tutto?',
      opzioni: (p) => [p.n, 1 + p.w + p.n, p.n * (2 + p.w)].map((v) => [v, v + ' cicli'])
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta. ' : 'La previsione indicava ' + pred + ' cicli. ') + 'Il totale di ' + esito + ' cicli comprende ' + (p.modo === 'raffica' ? 'una richiesta' : p.n + ' richieste') + ', ' + ((p.modo === 'raffica' ? p.w : p.n * p.w) === 1 ? 'un ciclo di attesa' : (p.modo === 'raffica' ? p.w : p.n * p.w) + ' cicli di attesa') + ' e ' + p.n + ' cicli di dati.',
    costruisci(p) {
      const U = SL.unita443, el = SL.el, passi = [], raff = p.modo === 'raffica', seq = U.cicli(p.n, p.w, p.modo), altroModo = raff ? 'singole' : 'raffica', seq2 = U.cicli(p.n, p.w, altroModo), una = 2 + p.w, inizi = raff ? 1 : p.n;
      const H2 = (v) => '0x' + v.toString(16).toUpperCase();
      const quadro = (fino, arrivate, fine) => {
        const els = [el.nota('t0', 20, 0, 'PAROLE DA TRASFERIRE', 'mono'), el.nota('lg', 560, 0, 'I indirizzo · A attesa · D dato', 'mono')];
        for (let k = 0; k < p.n; k++) els.push(el.cella('w' + k, 20 + k * 110, 46, 104, 34, 'parola ' + k, k < arrivate ? 'on' : '', { so: H2(64 + 4 * k), piccola: true }));
        els.push(el.nota('t1', 20, 98, 'CRONOLOGIA · ' + U.NOMI[p.modo].toUpperCase(), 'mono'));
        U.striscia('c', seq, fino, { x: 20, y: 120, w: 32, h: 34 }).forEach((e) => els.push(e));
        if (fine) { els.push(el.nota('t2', 20, 190, 'PER CONFRONTO · ' + U.NOMI[altroModo].toUpperCase() + ' · ' + seq2.length + ' CICLI', 'mono')); U.striscia('k', seq2, 24, { x: 20, y: 212, w: 32, h: 34, spenta: true }).forEach((e) => els.push(e)); }
        if (el.testo) {
          els.forEach(e => { if (e.t === 'nota') e.desc = false; });
          const indirizzi = Array.from({ length: p.n }, (_, i) => H2(64 + 4 * i));
          els.filter(e => /^w\d+$/.test(e.id)).forEach(e => { e.desc = false; });
          els.unshift(el.testo('elenco', 'Indirizzi delle parole in ordine di trasferimento. ' + indirizzi.map((a, i) => 'Parola ' + i + ', ' + a + (i < arrivate ? ', trasferita' : ', da trasferire')).join('. ') + '.'));
        }
        return els;
      };
      const hud = (fino) => { const d = seq.slice(0, fino).filter((c) => c === 'D').length; return [['Cicli', String(fino), 'a'], ['Parole trasferite', d + ' di ' + p.n], ['Byte', String(4 * d), 'c']]; };
      const P = (fino, atto, titolo, testo, extra) => { const d = seq.slice(0, fino).filter((c) => c === 'D').length; passi.push(Object.assign({ atto, titolo, testo, hud: hud(fino), els: quadro(fino, d, extra && extra.fine) }, extra)); };

      P(0, 0, 'Le parole', 'Vanno trasferite ' + p.n + ' parole che occupano posizioni consecutive, a partire dall’indirizzo 0x40. Ogni parola vale quattro byte, e gli indirizzi avanzano di quattro in quattro.', {});
      P(1, 1, 'Il ciclo di indirizzo', 'Nel primo ciclo l’iniziatore presenta il comando di lettura e l’indirizzo 0x40' + (raff ? ' e dichiara una raffica di ' + p.n + ' parole.' : ', quello della sola parola 0.') + ' In questo ciclo nessun dato è trasferito.', { calc: 'ciclo 1: indirizzo 0x40' });
      if (p.w > 0) P(1 + p.w, 1, p.w === 1 ? 'Il ciclo di attesa' : 'I cicli di attesa', 'Per preparare la risposta il destinatario inserisce ' + (p.w === 1 ? 'un ciclo' : p.w + ' cicli') + ' di attesa. Durante l’attesa il bus rimane impegnato.', { calc: p.w === 1 ? 'ciclo 2, attesa' : 'cicli da 2 a ' + (1 + p.w) + ' di attesa' });
      if (raff) {
        P(2 + p.w, 1, 'La prima parola', 'Al ciclo ' + (2 + p.w) + ' è trasferita la parola 0.', { calc: 'ciclo ' + (2 + p.w) + ': parola 0', chiedi: { d: 'Che cosa occupa il ciclo successivo?', o: ['Un nuovo ciclo di indirizzo', 'La parola 1', 'Un ciclo di attesa'], g: 1, no: 'Nella raffica l’indirizzo è stato presentato una volta sola, e le parole si susseguono.' } });
        P(seq.length, 1, p.n === 2 ? 'La seconda parola' : 'Le altre parole', 'Il destinatario prosegue da 0x44 al ritmo di una parola per ciclo. Al ciclo ' + seq.length + ' arriva l’ultima parola, di indirizzo ' + H2(64 + 4 * (p.n - 1)) + '.', { calc: p.n === 2 ? 'ciclo ' + seq.length + ', parola 1' : 'cicli da ' + (3 + p.w) + ' a ' + seq.length + ', ' + (p.n - 1) + ' parole' });
      } else {
        P(una, 1, 'La prima parola', 'Al ciclo ' + una + ' è trasferita la parola 0, e la transazione si conclude. Per la parola 1 occorre una transazione nuova.', { calc: 'prima transazione: 1 + ' + p.w + ' + 1 = ' + una + ' cicli', chiedi: { d: 'Che cosa occupa il ciclo successivo?', o: ['La parola 1', 'Un nuovo ciclo di indirizzo', 'Nulla, il bus resta a riposo'], g: 1, no: 'Ogni transazione singola ha inizio con la presentazione del proprio indirizzo, in questo caso 0x44.' } });
        P(2 * una, 1, 'La seconda transazione', 'La sequenza si ripete identica per l’indirizzo 0x44: un ciclo di indirizzo, ' + (p.w === 0 ? 'nessuna attesa' : p.w === 1 ? 'un ciclo di attesa' : p.w + ' cicli di attesa') + ', un ciclo per il dato.', { calc: 'seconda transazione: altri ' + una + ' cicli' });
        if (p.n > 2) P(seq.length, 1, 'Le transazioni restanti', 'Le altre ' + (p.n - 2) + ' transazioni ripetono il medesimo schema. L’ultima parola è trasferita al ciclo ' + seq.length + '.', { calc: p.n + ' × ' + una + ' = ' + seq.length + ' cicli' });
      }
      const attese = inizi * p.w, altri = seq2.length, risparmio = Math.abs(altri - seq.length);
      P(seq.length, 2, 'Il totale', 'Il trasferimento di ' + (4 * p.n) + ' byte occupa ' + seq.length + ' cicli. ' + (raff ? 'Le transazioni singole ne richiedono ' : 'La raffica ne richiede ') + altri + '. Il risparmio con la raffica è di ' + (risparmio === 1 ? 'un ciclo.' : risparmio + ' cicli.') + ' A 100 MHz il trasferimento osservato dura ' + (10 * seq.length) + ' ns.', { fine: true, calc: 'Richieste ' + inizi + ' + attese ' + attese + ' + dati ' + p.n + ' = ' + seq.length + ' cicli', esito: [seq.length + ' cicli', ''] });
      return { passi, esito: seq.length };
    }
  },
  bilancio: {
    regola: [
      'Ogni richiesta occupa un ciclo di indirizzo e comando, seguito dalle attese previste. Ai cicli delle richieste e delle attese si aggiunge un ciclo per parola.',
      'Per n parole e w attese per richiesta, la raffica dura 1 + w + n cicli. Le transazioni singole ne richiedono n × (1 + w + 1). La durata in secondi si ottiene moltiplicando i cicli per il periodo del clock.'
    ],
    errori: [
      ['Contare soltanto i cicli che trasportano dati.', 'Anche i cicli di indirizzo e di attesa mantengono occupato il bus.'],
      ['Ripetere l’attesa per ogni parola di una raffica.', 'Nel modello l’attesa segue la presentazione dell’indirizzo, che nella raffica avviene una volta.'],
      ['Concludere che la raffica trasferisce più byte.', 'I byte sono identici. Diminuisce il tempo necessario.']
    ],
    saFare: ['Contare i cicli di una raffica.', 'Contare i cicli di una serie di transazioni singole.', 'Distinguere i cicli di dati da quelli di protocollo.'],
    esercizi: [
      { d: 'Il protocollo prevede un ciclo di indirizzo e tre cicli di attesa per richiesta, poi un ciclo per parola. Quanti cicli richiede una raffica di otto parole?', segnaposto: 'Un numero', giuste: ['12', 'dodici', '12cicli'],
        ok: '1 + 3 + 8 = 12 cicli.',
        diagnosi: [
          { se: ['40', '40cicli'], msg: 'Questa è la durata di otto transazioni singole. La raffica comprende indirizzo e attesa una sola volta.' },
          { se: ['11', '11cicli'], msg: 'Manca il ciclo di indirizzo.' },
          { se: ['9', '9cicli'], msg: 'Mancano i tre cicli di attesa.' },
          { se: ['8', '8cicli'], msg: 'Otto sono i soli cicli di dati.' }
        ],
        altro: 'Al ciclo di indirizzo e ai tre di attesa si aggiunge un ciclo per parola.',
        indizi: ['Nella raffica l’indirizzo si presenta una volta.', 'Indirizzo e attesa: 1 + 3 = 4 cicli.', '4 + 8 = 12.'],
        svolgimento: ['Indirizzo: 1 ciclo.', 'Attesa: 3 cicli.', 'Dati: 8 cicli.', 'Totale: 12 cicli.'] },
      { d: 'Ogni richiesta occupa un ciclo di indirizzo e tre di attesa, poi un ciclo per parola. Quanti cicli richiedono otto transazioni singole, una per parola?', segnaposto: 'Un numero', giuste: ['40', 'quaranta', '40cicli'],
        ok: 'Ogni transazione dura 1 + 3 + 1 = 5 cicli, e 8 × 5 = 40.',
        diagnosi: [
          { se: ['12', '12cicli'], msg: 'Questa è la durata della raffica. Per le transazioni singole si contano otto richieste con le rispettive attese.' },
          { se: ['32', '32cicli'], msg: 'A ogni transazione va aggiunto il ciclo in cui è trasferito il dato: 5 cicli, e 8 × 5 = 40.' },
          { se: ['5', '5cicli'], msg: 'Questa è la durata di una transazione. Le transazioni sono otto.' }
        ],
        altro: 'La durata di una transazione comprende anche il ciclo per il dato e va moltiplicata per otto.',
        indizi: ['Una transazione: indirizzo, attese, dato.', '1 + 3 + 1 = 5 cicli.', '8 × 5 = 40.'],
        svolgimento: ['Una transazione: 1 + 3 + 1 = 5 cicli.', 'Otto transazioni: 40 cicli.'] },
      { d: 'Si passa dalle transazioni singole a una raffica, per leggere quattro parole consecutive, sempre al ritmo di una parola per ciclo di dati. Quale quantità resta invariata?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il numero di cicli che trasportano dati', ok: true, fb: 'Ogni parola occupa in ogni caso un ciclo di dati.' },
        { t: 'Il numero di cicli di indirizzo', fb: 'La raffica presenta un solo indirizzo.' },
        { t: 'La durata complessiva', fb: 'La raffica dura meno, poiché evita la ripetizione di indirizzi e attese.' }] }
    ],
    sfida: ['cslez4_4_04_buses_04', 'Trasferimenti sincroni, asincroni e a raffica']
  }
});
