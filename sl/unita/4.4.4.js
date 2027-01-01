'use strict';
SL.unita444 = (() => {
  const IDS = ['A', 'B', 'C'];
  const ordine = (p) => { const s = p.pol === 'rr' ? (IDS.indexOf(p.last) + 1) % 3 : 0; return IDS.slice(s).concat(IDS.slice(0, s)); };
  const attesa = (p) => 5 * ordine(p).indexOf(p.oss);
  // griglia dei turni: «turni» quanti turni sono già disegnati, «evid» il richiedente da evidenziare
  const griglia = (pre, p, turni, evid, o) => {
    const el = SL.el, ord = ordine(p), els = [];
    for (let t = 0; t < 3; t++) {
      const chi = ord[t], fatto = t < turni, x0 = o.x + t * 5 * (o.w + 2), forte = fatto && evid === chi;
      els.push(el.nota(pre + 'n' + t, x0, o.y - 22, fatto ? 'turno di ' + chi : '', 'mono', forte ? 'att' : ''));
      for (let k = 0; k < 5; k++) els.push(el.cella(pre + (t * 5 + k), x0 + k * (o.w + 2), o.y, o.w, o.h, fatto ? (k === 0 ? 'AR' : chi) : '', !fatto ? '' : forte ? (k === 0 ? 'zero' : 'att') : evid ? 'off' : k === 0 ? 'zero' : 'on', { gi: String(t * 5 + k), piccola: true }));
    }
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const descr = ord.slice(0, turni).map((id, i) => (id === evid ? 'In evidenza, ' : '') + id + ', arbitraggio al ciclo ' + 5 * i + ', dati dal ciclo ' + (5 * i + 1) + ' al ' + (5 * i + 4) + '.');
      els.push(el.testo(pre + 'testo', turni ? descr.join(' ') : 'Nessun turno concluso.'));
    }
    return els;
  };
  return { IDS, ordine, attesa, griglia };
})();
SL.registra('4.4.4', {
  titolo: 'Banda, coordinamento e arbitraggio',
  obiettivo: 'Obiettivo: ricostruire l’ordine di servizio di tre richieste simultanee e calcolare l’attesa e il tempo di risposta di ciascuna.',
  concetti: [['semaforo', 'L’ordine di servizio'], ['coda', 'La successione dei turni'], ['clock', 'L’attesa in cicli']],
  filigrana: ['semaforo', 'coda', 'clock'],
  richiami: {
    carte: [
      { sim: 'semaforo', da: 'Dall’unità 4.4.1', t: 'L’arbitro', d: 'Il circuito che concede il bus a un iniziatore per volta.' },
      { sim: 'bus', da: 'Dall’unità 4.4.3', t: 'La raffica', d: 'Più parole consecutive in una sola transazione.' },
      { sim: 'clock', da: 'Dall’unità 2.1.4', t: 'Il ciclo di clock', d: 'L’unità con cui si misura il tempo sul bus.' }
    ],
    domanda: { d: 'Prima di proseguire: un turno sul bus dura 5 cicli. Due turni precedono quello di un richiedente. Quanti cicli attende il richiedente prima che il suo turno abbia inizio?', o: [
      { t: '10', ok: true, fb: 'Due turni da 5 cicli occupano 10 cicli.' },
      { t: '5', fb: 'I turni precedenti sono due, ciascuno di 5 cicli.' },
      { t: '15', fb: 'Quindici cicli comprendono anche il turno del richiedente. L’attesa riguarda soltanto i due precedenti.' }
    ] }
  },
  idea: {
    titolo: 'Due regole di ordinamento',
    termini: ['priorità fissa', 'round-robin'],
    testo: [
      'Al tempo zero A, B e C presentano una richiesta ciascuno. L’arbitro assegna il bus a un solo richiedente per turno. Come nel laboratorio 20 della dispensa, il modello conta un ciclo per l’arbitraggio e quattro per i dati, senza cicli separati per comando, indirizzo o attesa. Quattro dei cinque cicli trasportano una parola ciascuno. Con una successione continua di turni si raggiunge così l’80% della banda di picco.',
      'Con la [[priorità fissa]] l’arbitro sceglie chi ha il rango più alto fra i richiedenti in attesa. Se il rango decresce da A a B a C e nessuno rinnova la richiesta, l’ordine è A, B, C. Se invece A ha una nuova richiesta pronta a ogni decisione, può ottenere tutti i turni. In tal caso B e C attendono senza limite.',
      'Con il [[round-robin]] l’arbitro scorre un elenco circolare a partire dal successore dell’ultimo servito, saltando chi non chiede il bus. Nell’ordine A, B, C, dopo C si riparte da A. Chi attende dall’inizio del giro è preceduto al massimo da due turni di cinque cicli, anche quando tutti rinnovano la richiesta.',
      { fig: 'scena', w: 720, h: 112, titolo: 'Round-robin con B servito nel turno precedente', nota: 'AR è il ciclo di arbitraggio. I cicli sono numerati da 0: il numero di un ciclo indica quanti cicli lo precedono.', els: SL.unita444.griglia('g', { pol: 'rr', last: 'B', oss: 'B' }, 3, 'B', { x: 10, y: 28, w: 44, h: 36 }) },
      'Se l’ultimo a ottenere il bus era B, i nuovi turni spettano a C, A e B. Prima che inizi l’arbitraggio per B trascorrono 10 cicli. Il primo dato di B occupa il ciclo 11 e l’ultimo il ciclo 14. Contando dal tempo zero, B riceve quindi una risposta completa dopo 10 cicli di attesa e 5 di servizio, in tutto 15 cicli.'
    ]
  },
  esperimento: {
    faremo: [
      'Il bus è libero quando A, B e C presentano una richiesta ciascuno. I tre componenti attendono il proprio turno senza inviare altre richieste.',
      'La griglia permette di confrontare l’attesa, il ciclo del primo dato e il tempo di risposta. Cambiando l’ultimo servito, l’ordine dei turni può variare con il round-robin e resta invariato con la priorità fissa.'
    ],
    vedrai: [
      ['semaforo', 'L’arbitro', 'L’ordine dipende dalla regola scelta. Nel round-robin conta anche chi ha ottenuto il turno precedente.'],
      ['clock', 'La griglia dei cicli', 'In basso: una cella per ciclo, numerata da 0. AR indica l’arbitraggio.']
    ]
  },
  lab: {
    titolo: 'Tre richieste, un bus',
    scena: { w: 860, h: 230 },
    atti: ['Le richieste', 'L’ordine', 'I turni', 'L’attesa'],
    controlli: [
      { id: 'pol', tipo: 'scelta', eti: 'Regola', opzioni: [['rr', 'round-robin'], ['fissa', 'priorità A, B, C']], valore: 'rr' },
      { id: 'last', tipo: 'scelta', eti: 'Ultimo servito', opzioni: [['A', 'A'], ['B', 'B'], ['C', 'C']], valore: 'B' },
      { id: 'oss', tipo: 'scelta', eti: 'Richiedente osservato', opzioni: [['A', 'A'], ['B', 'B'], ['C', 'C']], valore: 'B' }
    ],
    nota: 'Ogni turno comprende un ciclo di arbitraggio e quattro di dati. L’attesa finisce quando inizia l’arbitraggio del proprio turno.',
    previsione: {
      domanda: (p) => 'A, B e C presentano una sola richiesta ciascuno al tempo zero. Ogni turno dura cinque cicli. La regola è ' + (p.pol === 'rr' ? 'il round-robin nell’ordine A, B, C' : 'la priorità fissa A, B, C') + '. Il turno precedente era di ' + p.last + '. Quanti cicli attende ' + p.oss + ' prima che il suo turno abbia inizio?',
      opzioni: () => [[0, 'Nessuno, poiché è il primo'], [5, '5 cicli'], [10, '10 cicli']]
    },
    confronto: (pred, esito, p) => { const U = SL.unita444, ord = U.ordine(p); return 'La previsione indicava un’attesa di ' + pred + ' cicli. L’ordine è ' + ord.join(', ') + ', e ' + p.oss + ' attende ' + esito + ' cicli. ' + (pred === esito ? 'La previsione coincide con l’esito.' : p.pol === 'rr' ? 'Dopo ' + p.last + ' la rotazione riprende da ' + ord[0] + '.' : 'La priorità fissa considera solo il rango dei richiedenti ancora in attesa.'); },
    costruisci(p) {
      const U = SL.unita444, el = SL.el, passi = [], ord = U.ordine(p), pos = ord.indexOf(p.oss), att = 5 * pos, rr = p.pol === 'rr';
      const quadro = (f, turni, evid) => {
        const els = [el.nota('t0', 20, 0, 'RICHIEDENTI', 'mono'), el.nota('t1', 470, 0, 'ARBITRO', 'mono')];
        U.IDS.forEach((id, k) => { const t = ord.indexOf(id); els.push(el.box('r' + id, 20 + k * 144, 24, 132, 56, 'richiedente ' + id, t < turni ? 'servito' : 'in attesa', id === p.oss && evid ? 'att' : t < turni ? 'off' : 'on', { cls: 'stretta' })); });
        els.push(el.box('ar1', 470, 24, 170, 56, rr ? 'ultimo servito' : 'rango', rr ? (turni ? ord[turni - 1] : p.last) : 'A, B, C', f === 1 ? 'att' : 'on', { cls: 'stretta' }), el.box('ar2', 652, 24, 188, 56, 'ordine deciso', f >= 1 ? ord.join(' → ') : '·', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }));
        els.push(el.nota('t2', 20, 100, 'GRIGLIA DEI CICLI', 'mono'));
        if (el.testo) els[els.length - 1].desc = false;
        return els.concat(U.griglia('c', p, turni, evid ? p.oss : '', { x: 20, y: 146, w: 52, h: 36 }));
      };
      const hud = (f) => [['Inizio del turno', f >= 5 ? 'ciclo ' + att : '·', 'a'], ['Primo dato', f >= 5 ? 'ciclo ' + (att + 1) : '·'], ['Tempo di risposta', f >= 5 ? 'dopo ' + (att + 5) + ' cicli' : '·', 'c']];
      const P = (f, turni, evid, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f, turni, evid) }, extra));

      P(0, 0, false, 0, 'Tre richieste insieme', 'All’inizio del ciclo 0 i tre componenti richiedono il bus. Ciascuno deve trasferire una raffica di quattro parole, e il bus può servirne uno per volta.', {});
      P(1, 0, false, 1, 'La regola', rr ? 'Dopo ' + p.last + ' la rotazione riprende da ' + ord[0] + '. Poiché tutti e tre chiedono il bus, seguono ' + ord[1] + ' e ' + ord[2] + '.' : 'A ha il rango più alto. Una volta servito A, rimangono in attesa B e C, in quest’ordine di priorità. La scelta è indipendente dal turno precedente di ' + p.last + '.',
        { calc: 'ordine: ' + ord.join(' → '), chiedi: { d: 'Quale richiedente ottiene il primo turno?', o: ['A', 'B', 'C'], g: U.IDS.indexOf(ord[0]), no: rr ? 'Dopo ' + p.last + ' la rotazione prosegue con ' + ord[0] + '.' : 'Il rango più alto è quello di A.' } });
      ord.forEach((id, t) => P(2 + t, t + 1, false, 2, ['Il primo turno', 'Il secondo turno', 'Il terzo turno'][t], id + ' ottiene il bus nel ciclo ' + 5 * t + '. Dal ciclo ' + (5 * t + 1) + ' al ' + (5 * t + 4) + ' passano le quattro parole.' + (t === 0 ? ' Attendono ancora ' + ord[1] + ' e ' + ord[2] + '.' : t === 1 ? ' Resta in attesa solo ' + ord[2] + '.' : ' Dopo 15 cicli tutte le richieste sono complete.'), { calc: id + ' · 1 ciclo di arbitraggio + 4 cicli di dati = 5 cicli' }));
      P(5, 3, true, 3, 'L’attesa di ' + p.oss, (pos === 0 ? p.oss + ' ottiene il primo turno senza attendere.' : 'Prima di ' + p.oss + (pos === 1 ? ' passa un turno da cinque cicli.' : ' passano due turni da cinque cicli ciascuno.')) + ' L’arbitraggio inizia al ciclo ' + att + '. Il primo dato occupa il ciclo ' + (att + 1) + ' e l’ultimo il ciclo ' + (att + 4) + '. Dall’arrivo della richiesta al completamento trascorrono ' + (att + 5) + ' cicli.', { calc: 'Attesa = ' + pos + ' × 5 = ' + att + ' cicli · risposta = ' + att + ' + 5 = ' + (att + 5) + ' cicli', esito: ['attesa di ' + att + ' cicli', ''] });
      return { passi, esito: att };
    }
  },
  bilancio: {
    regola: [
      'A ogni decisione la priorità fissa premia il rango più alto fra chi chiede il bus. Il round-robin riparte dal successore dell’ultimo servito e salta chi non ha richieste.',
      'Per richieste simultanee a bus libero l’attesa è la somma delle durate dei turni precedenti. Il tempo di risposta comprende anche il turno del richiedente.'
    ],
    errori: [
      ['Applicare la rotazione partendo dall’ultimo servito.', 'La rotazione ha inizio dal successivo: il richiedente appena servito passa all’ultima posizione.'],
      ['Confondere l’inizio del turno con il completamento.', 'Fra i due istanti è compreso l’intero turno: arbitraggio e dati.'],
      ['Tenere conto dell’ultimo servito con la priorità fissa.', 'La priorità fissa considera soltanto il rango.']
    ],
    saFare: ['Ricavare l’ordine con la priorità fissa.', 'Ricavare l’ordine con il round-robin.', 'Calcolare attesa e completamento di un richiedente.'],
    esercizi: [
      { d: 'Un arbitro round-robin segue l’ordine circolare A, B, C. Dopo un turno di A, i tre richiedenti si presentano insieme a bus libero. Ogni turno comprende 1 ciclo di arbitraggio e 4 di dati. Dopo quanti cicli di attesa ha inizio il turno di C?', segnaposto: 'Un numero', giuste: ['5', 'cinque', '5cicli'],
        ok: 'L’ordine è B, C, A. C è preceduto da un solo turno, di 5 cicli.',
        diagnosi: [
          { se: ['10', '10cicli'], msg: 'C sarebbe terzo con la priorità fissa. In questo caso la rotazione riprende da B, e C è secondo.' },
          { se: ['0', '0cicli'], msg: 'Dopo A la rotazione riprende da B, che è servito per primo.' },
          { se: ['6', '6cicli'], msg: 'Il ciclo 6 è quello del primo dato di C. Il turno ha inizio un ciclo prima, con l’arbitraggio.' }
        ],
        altro: 'Il conteggio parte dal turno di B e si ferma all’inizio del turno di C.',
        indizi: ['Ad A segue B.', 'L’ordine è B, C, A.', 'Un turno precede C: 5 cicli.'],
        svolgimento: ['Ultimo servito: A.', 'Ordine: B, C, A.', 'Attesa di C: 1 × 5 = 5 cicli.'] },
      { d: 'Un arbitro round-robin segue l’ordine A, B, C. Dopo il turno di A i tre presentano insieme una richiesta ciascuno a bus libero. Ogni turno comprende 1 ciclo di arbitraggio e 4 di dati. Quanti cicli sono trascorsi dall’arrivo delle richieste quando A ha completato il suo trasferimento?', segnaposto: 'Un numero', giuste: ['15', 'quindici', '15cicli'],
        ok: 'A è terzo: attende 10 cicli, e il suo turno ne dura altri 5.',
        diagnosi: [
          { se: ['10', '10cicli'], msg: 'Dopo 10 cicli il turno di A ha inizio. Per il completamento occorrono altri 5 cicli.' },
          { se: ['5', '5cicli'], msg: 'A è stato l’ultimo servito, e la rotazione lo colloca all’ultima posizione: è terzo.' },
          { se: ['11', '11cicli'], msg: 'Nel ciclo 11 è trasferito il primo dato di A. Le parole sono quattro.' }
        ],
        altro: 'Per il tempo di risposta si aggiunge all’attesa di A la durata del suo turno.',
        indizi: ['L’ordine è B, C, A.', 'A attende due turni: 10 cicli.', '10 + 5 = 15.'],
        svolgimento: ['Attesa di A: 2 × 5 = 10 cicli.', 'Turno di A: 5 cicli.', 'Completamento: 15 cicli.'] },
      { d: 'Un arbitro adotta la priorità fissa A, B, C. Tutti chiedono il bus. A ha il rango più alto e rinnova subito la richiesta a ogni turno. Che cosa accade a C?', guida: 'Si scelga la risposta.', o: [
        { t: 'Può attendere senza limite', ok: true, fb: 'Finché A rinnova la richiesta a ogni turno, l’arbitro continua a servire A. Anche B rimane in attesa.' },
        { t: 'È servito una volta ogni tre turni', fb: 'Questo accadrebbe con il round-robin.' },
        { t: 'Dopo due turni passa alla prima posizione', fb: 'Nella priorità fissa il rango resta quello stabilito all’inizio.' }] }
    ],
    sfida: ['cslez4_4_03_buses_03', 'Arbitraggio e tempi di attesa']
  }
});
