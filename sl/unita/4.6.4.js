'use strict';
SL.unita464 = (() => {
  const conto = (p) => { const gc = p.st === 'gc', n = gc ? p.v : 0; return { gc, n, migr: n * 250, canc: gc ? 2000 : 0, tot: n * 250 + (gc ? 2000 : 0) + 200, amp: n + 1 }; };
  // fase gc: 0 lo stato · 1 la vittima · 2 le migrazioni · 3 la cancellazione · 4 la scrittura · 5 il conto
  // fase free: 0 lo stato · 4 la scrittura · 5 il conto
  const quadro = (pre, p, f, o) => {
    const el = SL.el, c = conto(p), els = [], gc = c.gc, passo = o.wp + 4;
    const alto = gc ? (f >= 3 ? 'BLOCCO RECUPERATO' : 'BLOCCO VITTIMA') : 'BLOCCO PIENO';
    const basso = gc ? 'BLOCCO DI RISERVA' : 'BLOCCO DI SCRITTURA';
    els.push(el.nota(pre + 't0', o.x, o.y, alto + ' · otto pagine', 'mono', gc && f === 1 ? 'att' : ''), el.nota(pre + 't1', o.x, o.y + 78, basso + ' · otto pagine', 'mono'));
    for (let k = 0; k < 8; k++) {
      const valida = k < p.v && !(gc && f >= 2), cancellato = gc && f >= 3;
      els.push(el.cella(pre + 'a' + k, o.x + k * passo, o.y + 24, o.wp, 32, cancellato ? (f >= 4 && k === 0 ? 'N' : '·') : valida ? 'V' : 'x', cancellato ? (f >= 4 && k === 0 ? 'att' : '') : valida ? 'on' : 'off', { piccola: true }));
      const copiata = gc && f >= 2 && k < p.v, nuova = !gc && f >= 4 && k === 7;
      els.push(el.cella(pre + 'b' + k, o.x + k * passo, o.y + 102, o.wp, 32, copiata ? 'V' : nuova ? 'N' : !gc && k < 7 ? 'V' : '·', copiata ? (f === 2 ? 'att' : 'on') : nuova ? 'att' : !gc && k < 7 ? 'on' : '', { piccola: true }));
    }
    if (el.testo) {
      // La pagina è invalida appena la mappa indica la copia. I tempi riguardano entrambi i blocchi.
      const stato = segno => ({ V: 'valida', x: 'invalida', N: 'nuova e valida', '·': 'libera' })[segno];
      const descrivi = id => {
        const pagine = els.filter(e => e.id.startsWith(pre + id) && e.t === 'cella');
        return pagine.map((e, k) => 'P' + k + ' ' + stato(e.txt)).join(', ');
      };
      els.forEach(e => { e.desc = false; });
      els.push(el.testo(pre + 'sup', alto + '. ' + descrivi('a') + '.'));
      els.push(el.testo(pre + 'inf', basso + '. ' + descrivi('b') + '.'));
    }
    const xq = o.x + 8 * passo + 26, wq = (o.w - (xq - o.x) - 10) / 2;
    [['migrazioni', gc ? (f >= 2 ? c.migr + ' µs' : '·') : 'nessuna', 2], ['cancellazione', gc ? (f >= 3 ? '2000 µs' : '·') : 'nessuna', 3], ['scrittura', f >= 4 ? '200 µs' : '·', 4], ['latenza', f >= 5 ? c.tot + ' µs' : '·', 5]].forEach((r, k) => els.push(el.box(pre + 'q' + k, xq + (k % 2) * (wq + 10), o.y + 20 + Math.floor(k / 2) * 66, wq, 54, r[0], r[1], f === r[2] ? 'att' : f > r[2] && r[1] !== 'nessuna' ? 'on' : '', { cls: 'stretta' })));
    return els;
  };
  const valide = n => n === 1 ? 'una pagina valida' : n + ' pagine valide';
  const stato = n => valide(n) + ' e ' + (n === 7 ? 'una pagina invalida' : (8 - n) + ' pagine invalide');
  const tempi = v => {
    const n = String(v), forme = v < 1000 ? [n] : [n, n.slice(0, -3) + '.' + n.slice(-3), n.slice(0, -3) + ' ' + n.slice(-3)];
    return forme.flatMap(x => [x, ...['µs', 'μs', 'us', 'microsecondi'].flatMap(u => [x + u, x + ' ' + u])]);
  };
  return { conto, quadro, valide, stato, tempi };
})();
SL.registra('4.6.4', {
  titolo: 'FTL, durata e latenza dipendente dallo stato',
  obiettivo: 'Obiettivo: calcolare il tempo di servizio e l’amplificazione di una scrittura su SSD con e senza recupero dello spazio.',
  concetti: [['ssd', 'Il recupero dello spazio'], ['clock', 'Come cambia la latenza'], ['bilancio', 'Scritture richieste e scritture eseguite']],
  filigrana: ['ssd', 'clock', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'ssd', da: 'Dall’unità 4.6.3', t: 'L’aggiornamento fuori posto', d: 'Il controller programma una pagina libera e aggiorna la mappa. La versione precedente diventa invalida.' },
      { sim: 'ssd', da: 'Dall’unità 4.6.3', t: 'Il blocco flash', d: 'La cancellazione riguarda tutte le sue pagine insieme.' },
      { sim: 'clock', da: 'Dall’unità 4.5.2', t: 'Il tempo di servizio', d: 'Intervallo fra l’inizio e la fine del servizio di una richiesta. L’attesa in coda si conta a parte.' }
    ],
    domanda: { d: 'Prima di proseguire: un blocco contiene tre pagine valide e cinque invalide. Quale operazione va compiuta prima della cancellazione?', o: [
      { t: 'Copiare altrove le tre pagine valide', ok: true, fb: 'La cancellazione distruggerebbe anche i dati ancora in uso.' },
      { t: 'Copiare altrove le cinque pagine invalide', fb: 'Le pagine invalide contengono versioni superate, che non saranno più lette.' },
      { t: 'Nessuna, poiché la cancellazione preserva le pagine valide', fb: 'La cancellazione agisce su tutto il blocco, senza eccezioni.' }
    ] }
  },
  idea: {
    titolo: 'Quanto costa recuperare lo spazio di un blocco',
    termini: ['garbage collection', 'blocco vittima', 'amplificazione di scrittura', 'usura'],
    testo: [
      'Dopo due aggiornamenti nel blocco dell’unità precedente, due pagine su quattro contengono dati superati. Il controller può recuperarne lo spazio con la [[garbage collection]]. Sceglie un [[blocco vittima]], copia altrove i dati ancora validi e aggiorna la mappa. A quel punto può cancellare tutto il blocco. Una possibile strategia consiste nello scegliere il blocco con meno pagine valide per limitare il numero di copie.',
      'Nel laboratorio i blocchi hanno otto pagine. Se tre sono valide, la migrazione occupa tre pagine libere che il controller tiene di riserva. La cancellazione libera otto pagine nel blocco vittima. Il guadagno netto prima della scrittura è di 8 − 3 = 5 pagine.',
      'Il controller può recuperare spazio in anticipo. Nel modello la scrittura deve invece attendere il recupero e ogni operazione inizia appena termina la precedente. La lettura di una pagina dura 50 µs, la programmazione 200 µs e la cancellazione di un blocco 2000 µs. Per spostare tre pagine occorrono 3 × (50 + 200) = 750 µs. Dopo la cancellazione il controller programma la pagina richiesta. La latenza totale è 750 + 2000 + 200 = 2950 µs.',
      { fig: 'scena', w: 720, h: 152, titolo: 'I due blocchi dopo il recupero e la scrittura', nota: 'Le tre pagine valide (V) sono ora nel blocco di riserva. La nuova pagina (N) occupa la prima posizione nel blocco recuperato. Ogni punto indica una pagina libera.', els: SL.unita464.quadro('g', { v: 3, st: 'gc' }, 5, { x: 10, y: 0, wp: 38, w: 700 }) },
      'Se il controller dispone già di una pagina libera per la richiesta, basta programmarla in 200 µs. Per confrontare la quantità di dati scritti si usa l’[[amplificazione di scrittura]], il rapporto fra i byte programmati nella flash e i byte richiesti dal computer. Qui le pagine hanno tutte la stessa dimensione. Con tre copie e una nuova pagina il rapporto vale 4 ÷ 1 = 4. Senza copie vale 1, anche quando si cancella un blocco interamente invalido.',
      'I cicli di programmazione e cancellazione provocano l’[[usura]] delle celle. A parità di dati richiesti, un’amplificazione elevata tende a consumare più rapidamente i cicli disponibili. Il controller distribuisce le scritture fra i blocchi per evitare di usurare sempre gli stessi. Questa tecnica prende il nome di «wear levelling».',
      'Nell’esercizio della dispensa si ipotizzano 100 000 cicli per blocco e un consumo medio di 50 cicli al giorno. La stima è 100 000 ÷ 50 = 2000 giorni, circa cinque anni e mezzo. La durata effettiva dipende dalla tecnologia e dal carico di lavoro.'
    ]
  },
  esperimento: {
    faremo: [
      'Una scrittura occupa una pagina. Si confrontano due situazioni. Nella prima il controller deve recuperare spazio prima di scrivere. Nella seconda dispone già di una pagina libera per la richiesta.',
      'Il primo blocco contiene da zero a sette pagine valide. Si confrontino i due estremi contando le copie necessarie, poi si ripeta il confronto con una pagina già disponibile.'
    ],
    vedrai: [
      ['ssd', 'I due blocchi', 'Ogni blocco ha otto pagine. V indica un dato valido, x una versione superata, N il nuovo dato e il punto una pagina libera.'],
      ['clock', 'I tempi', 'Il riepilogo distingue migrazioni, cancellazione e programmazione della pagina richiesta. La somma dà la latenza.']
    ]
  },
  lab: {
    titolo: 'La durata di una scrittura',
    scena: { w: 860, h: 160 },
    atti: ['Lo stato', 'Il recupero', 'La scrittura', 'Il totale'],
    controlli: [
      { id: 'st', tipo: 'scelta', eti: 'Spazio libero', opzioni: [['gc', 'va recuperato un blocco'], ['free', 'una pagina è già libera']], valore: 'gc' },
      { id: 'v', tipo: 'scelta', eti: 'Pagine valide nel primo blocco', opzioni: [[0, '0'], [1, '1'], [3, '3'], [5, '5'], [7, '7']], valore: 3 }
    ],
    nota: 'Il modello esegue le operazioni in sequenza. Una lettura dura 50 µs, una programmazione 200 µs e la cancellazione di un blocco 2000 µs. Durante il recupero il controller riserva un secondo blocco alle copie.',
    previsione: {
      domanda: p => 'Il computer richiede la scrittura di una pagina. ' + (p.st === 'gc' ? 'Prima di scrivere, il controller deve recuperare un blocco con ' + SL.unita464.stato(p.v) + '.' : 'Il primo blocco contiene ' + SL.unita464.stato(p.v) + '. Nel secondo è già disponibile una pagina per la richiesta.') + ' Ogni copia richiede una lettura di 50 µs e una programmazione di 200 µs. La cancellazione di un blocco dura 2000 µs. Quanto dura la scrittura, inclusa la programmazione del nuovo dato?',
      opzioni: (p) => Array.from(new Set([200, 2200, p.v * 250 + 2200])).map((v) => [v, v + ' µs'])
    },
    confronto: (pred, esito, p) => {
      const motivo = p.st === 'free' ? 'La pagina era già disponibile e il controller ha eseguito una sola programmazione.' : p.v === 0 ? 'Tutte le pagine erano invalide. Alla cancellazione del blocco si aggiunge solo la programmazione richiesta.' : 'Alle copie (' + p.v + ' × 250 µs) si aggiungono 2000 µs per la cancellazione e 200 µs per il nuovo dato.';
      return (pred === esito ? 'Previsione corretta. ' : 'Previsione di ' + pred + ' µs da rivedere. ') + 'La latenza è di ' + esito + ' µs. ' + motivo;
    },
    costruisci(p) {
      const U = SL.unita464, c = U.conto(p), passi = [];
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, wp: 44, w: 820 });
      const hud = (f) => [['Programmazioni', String(f >= 4 ? c.amp : f >= 2 ? c.n : 0), 'a'], ['Amplificazione', f >= 5 ? String(c.amp) : '·'], ['Latenza', f >= 5 ? c.tot + ' µs' : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      if (c.gc) {
        P(0, 0, 'Lo stato', 'Il controller deve recuperare spazio prima di servire la richiesta. Le otto pagine libere del secondo blocco sono riservate alla migrazione dei dati.', {});
        const opzioni = Array.from(new Set([String(8 - c.n), String(c.n), '8']));
        P(1, 1, 'Il blocco vittima', 'Il primo blocco contiene ' + U.stato(c.n) + '. La cancellazione coinvolgerà tutte e otto le pagine.', {
          chiedi: { d: 'Quante pagine vanno copiate nel blocco di riserva?', o: opzioni, g: opzioni.indexOf(String(c.n)), no: 'Si copiano solo le pagine valide. Le invalide contengono versioni superate.' }
        });
        const migrazioni = c.n === 0 ? 'Nessuna pagina è ancora valida. Il controller può cancellare il blocco senza copiare dati.'
          : 'Per ogni pagina valida il controller impiega 50 µs per la lettura e 200 µs per la programmazione nel blocco di riserva. La mappa ora indica ' + (c.n === 1 ? 'la copia. La pagina di origine è invalida.' : 'le copie. Le pagine di origine sono invalide.');
        P(2, 1, 'Le migrazioni', migrazioni, { calc: c.n + ' × (50 + 200) = ' + c.migr + ' µs' });
        P(3, 1, 'La cancellazione', 'La cancellazione del primo blocco libera otto pagine in 2000 µs. ' + (c.n === 0 ? 'Tutte e otto si aggiungono alle pagine libere dell’unità.' : 'Tenendo conto dello spazio occupato dalle copie, il guadagno netto è di ' + (c.n === 7 ? 'una pagina.' : (8 - c.n) + ' pagine.')), { calc: '8 − ' + c.n + ' = ' + (8 - c.n) });
        P(4, 2, 'La scrittura richiesta', 'Il controller programma il nuovo dato nella prima pagina del blocco appena cancellato. La programmazione richiede altri 200 µs.', { calc: 'programmazione di N in 200 µs' });
        P(5, 3, 'Il totale', 'La latenza è ' + c.migr + ' + 2000 + 200 = ' + c.tot + ' µs. ' + (c.n === 0 ? 'L’unica programmazione è quella richiesta. La cancellazione incide sul tempo, mentre l’amplificazione resta pari a 1.' : 'Il controller ha programmato ' + c.amp + ' pagine per una pagina richiesta. L’amplificazione vale ' + c.amp + '.'), { calc: c.migr + ' + 2000 + 200 = ' + c.tot + ' µs · amplificazione ' + c.amp, esito: [c.tot + ' µs', ''] });
      } else {
        P(0, 0, 'Lo stato', 'Nel primo blocco si trovano ' + U.stato(p.v) + '. Il secondo ha sette pagine valide e una pagina disponibile per la richiesta.', {
          chiedi: { d: 'Quante pagine del primo blocco occorre spostare prima di scrivere il nuovo dato?', o: ['Nessuna', 'Tutte e otto'], g: 0, no: 'Il secondo blocco ha già una pagina libera per il nuovo dato.' }
        });
        P(4, 2, 'La scrittura richiesta', 'Il controller programma il nuovo dato nell’ultima pagina del secondo blocco. Il primo blocco rimane invariato.', { calc: 'programmazione di N in 200 µs' });
        P(5, 3, 'Il totale', 'La scrittura richiede solo i 200 µs della programmazione. A una pagina richiesta corrisponde una pagina programmata, quindi l’amplificazione vale 1.', { calc: '200 µs · amplificazione 1', esito: ['200 µs', ''] });
      }
      return { passi, esito: c.tot };
    }
  },
  bilancio: {
    regola: [
      'Latenza di una scrittura che richiede un recupero = pagine valide × (lettura + programmazione) + cancellazione + programmazione richiesta.',
      'Per pagine di uguale dimensione, amplificazione = pagine programmate ÷ pagine richieste. Se si cancella un blocco senza pagine valide, la latenza aumenta e l’amplificazione rimane pari a 1.'
    ],
    errori: [
      ['Contare per ogni migrazione la sola programmazione.', 'La pagina va anzitutto letta: ogni copia costa una lettura e una programmazione.'],
      ['Trascurare la pagina richiesta nel conteggio delle programmazioni.', 'Alle copie va aggiunta la scrittura richiesta dal computer.'],
      ['Attendersi la medesima durata da due scritture uguali.', 'La stessa richiesta può trovare una pagina libera oppure dover attendere il recupero di un blocco.']
    ],
    saFare: ['Calcolare la latenza di una scrittura con recupero.', 'Calcolare l’amplificazione di scrittura.', 'Collegare l’amplificazione di scrittura all’usura delle celle.'],
    esercizi: [
      { d: 'Le operazioni avvengono in sequenza. La lettura dura 50 µs, la programmazione 200 µs e la cancellazione di un blocco 2000 µs. Per scrivere una pagina il controller deve recuperare un blocco con 5 pagine valide. Quanto dura la scrittura, in microsecondi?', letterale: true, segnaposto: 'Intero in µs', giuste: SL.unita464.tempi(3450),
        ok: '5 × 250 = 1250, più 2000 di cancellazione, più 200 per la pagina richiesta: 3450 µs.',
        diagnosi: [
          { se: SL.unita464.tempi(3250), msg: 'Manca la programmazione della pagina richiesta, 200 µs.' },
          { se: SL.unita464.tempi(3200), msg: 'Ogni migrazione comprende anche la lettura della pagina: 250 µs, e 5 × 250 = 1250.' },
          { se: SL.unita464.tempi(2200), msg: 'Mancano le migrazioni delle cinque pagine valide.' }
        ],
        altro: 'Il valore è diverso. Si sommino migrazioni, cancellazione e scrittura richiesta.',
        indizi: ['Una migrazione: 50 + 200 = 250 µs.', 'Cinque migrazioni: 1250 µs.', '1250 + 2000 + 200 = 3450.'],
        svolgimento: ['Migrazioni: 5 × 250 = 1250 µs.', 'Cancellazione: 2000 µs.', 'Scrittura richiesta: 200 µs.', 'Latenza: 3450 µs.'] },
      { d: 'Per scrivere una pagina richiesta dal computer, il controller copia cinque pagine valide e cancella il vecchio blocco. Tutte le pagine hanno uguale dimensione. Quanto vale l’amplificazione di scrittura?', segnaposto: 'Un numero', giuste: ['6', 'sei'],
        ok: 'Cinque copie più la pagina richiesta: sei programmazioni per una pagina.',
        diagnosi: [
          { se: ['5', 'cinque'], msg: 'Alle cinque copie va aggiunta la pagina di cui il computer aveva richiesto la scrittura.' },
          { se: ['1', 'uno'], msg: 'Il valore 1 indica una sola programmazione per pagina richiesta. In questo caso si aggiungono cinque copie.' }
        ],
        altro: 'Al numeratore vanno tutte le programmazioni, al denominatore la sola pagina richiesta.',
        indizi: ['Le copie sono cinque.', 'A queste si aggiunge la pagina richiesta.', '6 ÷ 1 = 6.'],
        svolgimento: ['Programmazioni per le copie: 5.', 'Programmazione richiesta: 1.', 'Amplificazione: 6 ÷ 1 = 6.'] },
      { d: 'Due scritture identiche di una pagina giungono in momenti diversi. La prima dura 200 µs, la seconda 2950 µs. Con i tempi del laboratorio, quale operazione spiega i 2750 µs di differenza?', guida: 'Si scelga la risposta.', o: [
        { t: 'La seconda ha atteso il recupero di un blocco con tre pagine valide', ok: true, fb: 'Le tre copie richiedono 750 µs, la cancellazione 2000 µs. Il totale aggiuntivo è 2750 µs.' },
        { t: 'La seconda ha scritto più dati', fb: 'Le due richieste sono identiche: una pagina ciascuna.' },
        { t: 'La seconda ha atteso seek e rotazione', fb: 'Un’unità a stato solido è priva di parti in movimento.' }] }
    ],
    sfida: ['cslez4_6_05_raid_ssd_05', 'Lettura, cancellazione e usura negli SSD']
  }
});
