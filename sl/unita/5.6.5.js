'use strict';
SL.unita565 = (() => {
  const esito = (p) => (p.ordB === 'opposto' && p.inter === 'alt' ? 'no' : 'si');
  const traccia = (p) => {
    const opp = p.ordB === 'opposto', alt = p.inter === 'alt', T = [], b1 = opp ? 'Y' : 'X', b2 = opp ? 'X' : 'Y';
    const S = (atto, titolo, testo, s, extra) => T.push(Object.assign({ atto, titolo, testo, X: '', Y: '', A: 'pronto', B: 'pronto', dip: 0, acc: '' }, s, extra ? { extra } : {}));
    S(0, 'I due lock sono liberi', 'I lock X e Y sono liberi. Il lavoratore A li richiederà nell’ordine X, Y, e il lavoratore B nell’ordine ' + b1 + ', ' + b2 + '. A ciascuno occorrono entrambi per completare il lavoro.', {});
    if (alt && opp) {
      S(1, 'A · lock(X)', 'Il thread A acquisisce X, che è libero.', { X: 'A', A: 'ha X', acc: 'XA' }, { calc: 'X di A' });
      S(1, 'B · lock(Y)', 'B comincia da Y, lo trova libero e lo acquisisce.', { X: 'A', Y: 'B', A: 'ha X', B: 'ha Y', acc: 'YB' }, { calc: 'Y di B', chiedi: { d: 'A possiede X e B possiede Y. Qual è la prossima richiesta di A?', o: ['Y, che appartiene a B', 'X, che possiede già', 'Nessuna, poiché A ha terminato'], g: 0, no: 'A procede nell’ordine X, Y. Gli manca Y, che appartiene a B.' } });
      S(1, 'A · lock(Y)', 'A richiede Y. Poiché Y appartiene a B, il thread A si blocca senza rilasciare X.', { X: 'A', Y: 'B', A: 'ha X · attende Y', B: 'ha Y', dip: 1, acc: 'A' }, { calc: 'A attende B' });
      S(1, 'B · lock(X)', 'B richiede X. Poiché X appartiene ad A, anche B si blocca e conserva Y.', { X: 'A', Y: 'B', A: 'ha X · attende Y', B: 'ha Y · attende X', dip: 3, acc: 'B' }, { calc: 'A attende B · B attende A' });
      S(2, 'Il ciclo fra A e B', 'Ciascun thread rilascerebbe il primo lock solo dopo aver ottenuto anche il secondo. Le attese formano un ciclo e nessuno dei due può proseguire.', { X: 'A', Y: 'B', A: 'ha X · attende Y', B: 'ha Y · attende X', dip: 3, acc: 'AB' }, { esito: ['A e B bloccati per sempre', 'no'] });
    } else if (alt) {
      S(1, 'A · lock(X)', 'Il thread A acquisisce X, che è libero.', { X: 'A', A: 'ha X', acc: 'XA' }, { calc: 'X di A' });
      S(1, 'B · lock(X)', 'Anche B comincia da X. Il lock appartiene ad A e B si blocca già alla prima richiesta.', { X: 'A', A: 'ha X', B: 'attende X · senza lock', dip: 2, acc: 'B' }, { calc: 'B attende A', chiedi: { d: 'B è bloccato su X. Quanti lock possiede in questo momento?', o: ['Nessuno', 'Uno: Y'], g: 0, no: 'Nell’ordine comune B comincia da X e richiederà Y soltanto in seguito.' } });
      S(1, 'A · lock(Y)', 'A richiede Y. Nessun thread lo possiede, poiché B si è bloccato in precedenza: A lo acquisisce.', { X: 'A', Y: 'A', A: 'ha X e Y', B: 'attende X · senza lock', dip: 2, acc: 'YA' }, { calc: 'Y di A' });
      S(1, 'A lavora e rilascia', 'A completa il lavoro e rilascia Y e X. Nel modello della traccia X passa a B, che torna pronto.', { X: 'B', A: 'ha finito', B: 'pronto con X', acc: 'XB' }, { calc: 'X di B · Y libero' });
      S(1, 'B · lock(Y), lavoro, rilascio', 'Quando riprende, B acquisisce Y, che è libero, completa il lavoro e rilascia entrambi i lock.', { A: 'ha finito', B: 'ha finito', acc: 'B' }, { calc: 'X e Y liberi' });
      S(2, 'B ha atteso senza trattenere Y', 'Entrambi hanno finito il lavoro. B ha atteso X senza trattenere Y. Perciò A ha potuto completare il lavoro e liberare i lock.', { A: 'ha finito', B: 'ha finito' }, { esito: ['A e B completano', 'si'] });
    } else {
      S(1, 'A · lock(X)', 'Il thread A acquisisce X, che è libero.', { X: 'A', A: 'ha X', acc: 'XA' }, { calc: 'X di A' });
      S(1, 'A · lock(Y)', 'Il thread A ottiene anche Y prima che B inizi.', { X: 'A', Y: 'A', A: 'ha X e Y', acc: 'YA' }, { calc: 'Y di A' });
      S(1, 'A lavora e rilascia', 'A completa il lavoro e rilascia entrambi i lock.', { A: 'ha finito', acc: 'A' }, { calc: 'X e Y liberi', chiedi: { d: 'A ha rilasciato X e Y. B troverà ostacoli?', o: ['No, entrambi i lock sono liberi', 'Sì, A potrebbe riacquisirli'], g: 0, no: 'A ha terminato, e nessun altro thread possiede un lock.' } });
      S(1, 'B · lock(' + b1 + '), lock(' + b2 + '), lavoro, rilascio', 'B acquisisce ' + b1 + ' e poi ' + b2 + ', entrambi liberi, completa il lavoro e li rilascia.', { A: 'ha finito', B: 'ha finito', acc: 'B' }, { calc: 'X e Y liberi' });
      S(2, 'B trova entrambi i lock liberi', 'I due thread hanno terminato il lavoro. ' + (opp ? 'B ha trovato i lock già liberi. Se avesse ottenuto Y prima della seconda richiesta di A, entrambi sarebbero rimasti bloccati.' : 'Le richieste di B arrivano a lock liberi. Anche se B chiedesse X prima del rilascio, attenderebbe senza trattenere Y.'), { A: 'ha finito', B: 'ha finito' }, { esito: ['A e B completano', 'si'] });
    }
    return T;
  };
  const quadro = (pre, s, o) => {
    const el = SL.el, w2 = (o.w - 10) / 2, a = (c) => s.acc.indexOf(c) >= 0, chi = (v) => (v ? 'di ' + v : 'libero');
    return [
      el.box(pre + 'X', o.x, o.y, w2, 54, 'lock X · rango 1', chi(s.X), a('X') ? 'att' : s.X ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'Y', o.x + w2 + 10, o.y, w2, 54, 'lock Y · rango 2', chi(s.Y), a('Y') ? 'att' : s.Y ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'A', o.x, o.y + 64, w2, 54, 'lavoratore A', s.A, s.dip === 3 ? 'err' : a('A') ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'B', o.x + w2 + 10, o.y + 64, w2, 54, 'lavoratore B', s.B, s.dip === 3 ? 'err' : a('B') ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'd', o.x, o.y + 128, o.w, 54, 'attese in corso', s.dip === 0 ? 'nessuna attesa' : s.dip === 1 ? 'A attende B' : s.dip === 2 ? 'B attende A' : 'A attende B · B attende A', s.dip === 3 ? 'err' : s.dip ? 'zero' : '', { cls: 'stretta' })
    ];
  };
  return { esito, traccia, quadro };
})();
SL.registra('5.6.5', {
  titolo: 'Dagli invarianti locali all’ordinamento globale delle risorse',
  obiettivo: 'Obiettivo: riconoscere un ciclo di attese fra due thread e dimostrare perché una regola comune sull’ordine delle richieste lo esclude.',
  concetti: [['lucchetto', 'Due lock per un’operazione'], ['stallo', 'Ordini opposti, attese reciproche'], ['tabella', 'Un rango per ogni lock']],
  filigrana: ['lucchetto', 'stallo', 'tabella'],
  richiami: {
    carte: [
      { sim: 'stallo', da: 'Dall’unità 5.6.2', t: 'Il deadlock', d: 'Nel buffer, P attende un prelievo di C mentre C attende il mutex che P trattiene.' },
      { sim: 'lucchetto', da: 'Dall’unità 5.5.5', t: 'Il proprietario del lock', d: 'Un lock resta in possesso del thread che lo ha acquisito fino al rilascio, anche mentre quel thread è bloccato.' },
      { sim: 'conflitto', da: 'Dall’unità 5.5.1', t: 'Le intercalazioni', d: 'Le operazioni di due thread possono alternarsi in molti ordini diversi.' }
    ],
    domanda: { d: 'Prima di proseguire: A possiede il lock X ed è bloccato in attesa di un’altra risorsa. B chiama lock(X) con attesa bloccante. Che cosa accade a B?', o: [
      { t: 'Si blocca fino al rilascio di X da parte di A', ok: true, fb: 'Un lock occupato blocca il thread che lo richiede, qualunque sia l’attività del proprietario.' },
      { t: 'Ottiene X, poiché A è bloccato', fb: 'Un thread bloccato conserva i propri lock.' },
      { t: 'Riceve un errore', fb: 'Nel modello della traccia la richiesta di un lock occupato mette il chiamante in attesa.' }
    ] }
  },
  idea: {
    titolo: 'Una regola unica per tutti i lock',
    termini: ['ordine globale dei lock', 'rango di un lock'],
    testo: [
      'Un trasferimento fra due tabelle deve sottrarre un valore dalla prima e aggiungerlo alla seconda senza che altri thread osservino un trasferimento a metà. Se ogni tabella ha un proprio lock, il thread può acquisirli entrambi prima di modificare i dati e rilasciarli a lavoro finito. Anche quando ogni singolo accesso è protetto, resta da decidere in quale ordine chiedere i lock.',
      'Il thread A chiede prima X e poi Y. Per il trasferimento inverso B chiede prima Y e poi X. Se A ottiene X e subito dopo B ottiene Y, ciascuno trattiene il lock che serve all’altro. Entrambi si bloccano sulla seconda richiesta. Se invece A termina e rilascia i lock prima che B inizi, il medesimo programma completa entrambi i trasferimenti.',
      { fig: 'scena', w: 720, h: 190, titolo: 'Ordini opposti, richieste alternate', nota: 'Ogni lavoratore possiede il lock che manca all’altro, e lo rilascerebbe soltanto dopo avere ottenuto il secondo.', els: SL.unita565.quadro('g', SL.unita565.traccia({ ordB: 'opposto', inter: 'alt' })[4], { x: 10, y: 4, w: 700 }) },
      'Per seguire le attese, si traccia una freccia da ogni thread bloccato al proprietario del lock richiesto. Per Y la freccia va da A a B. Per X va da B ad A. Il ciclo indica un deadlock perché ciascun lock ha un solo proprietario, le richieste sono bloccanti e nessuno rilascia il primo lock finché non ha il secondo.',
      'Un [[ordine globale dei lock]] assegna a ciascun lock una posizione distinta, il [[rango di un lock|rango]]. Ogni nuova richiesta deve avere rango maggiore di tutti i lock che il thread trattiene. Se X ha rango 1 e Y ha rango 2, anche chi trasferisce nella direzione inversa comincia da X. Chi trova X occupato aspetta senza trattenere Y.',
      'La prova vale per qualunque numero di lock così ordinati. Se A attende da B un lock di rango r e B a sua volta attende un lock, il rango di quest’ultimo deve superare r. A ogni freccia successiva il rango cresce ancora. Per chiudere un ciclo dovrebbe tornare al valore iniziale, il che è impossibile. La dimostrazione riguarda le sole attese fra questi lock. Altre dipendenze, per esempio da un segnale, vanno esaminate a parte.',
      'Se un thread scopre troppo tardi che gli occorre un lock di rango inferiore, può essere necessario ricominciare. Prima di rilasciare i lock deve lasciare i dati coerenti. Dopo averli riacquisiti in ordine, deve verificare di nuovo le condizioni che altri thread potrebbero aver modificato.'
    ]
  },
  esperimento: {
    faremo: [
      'A e B richiedono X e Y. Il thread A comincia sempre da X. I controlli stabiliscono da quale lock parte B e quando presenta la prima richiesta.',
      'Con le richieste alternate, B tenta di acquisire il primo lock subito dopo A. Se si blocca, prosegue soltanto A finché un rilascio rende B pronto. La traccia registra le attese e i proprietari dei lock.'
    ],
    vedrai: [
      ['lucchetto', 'I due lock', 'In alto: X e Y, con il rango e il proprietario corrente.'],
      ['thread', 'I due lavoratori', 'Al centro: i lock posseduti e i lock attesi da ciascuno.'],
      ['stallo', 'Le attese', 'In basso: le attese di rilascio fra i thread.']
    ]
  },
  lab: {
    titolo: 'L’ordine delle richieste di X e Y',
    scena: { w: 860, h: 194 },
    atti: ['L’inizio', 'Le acquisizioni', 'L’esito'],
    controlli: [
      { id: 'ordB', tipo: 'scelta', eti: 'Ordine di B', opzioni: [['opposto', 'Y, poi X (opposto ad A)'], ['comune', 'X, poi Y (come A)']], valore: 'opposto' },
      { id: 'inter', tipo: 'scelta', eti: 'Intercalazione', opzioni: [['alt', 'B parte dopo la prima richiesta di A'], ['seq', 'A termina prima dell’inizio di B']], valore: 'alt' }
    ],
    nota: 'Ogni thread trattiene il primo lock fino al termine del lavoro. Quando un lock richiesto si libera, la traccia lo assegna al thread in attesa.',
    previsione: {
      domanda: (p) => 'Il thread A chiede X e poi Y. B chiede ' + (p.ordB === 'opposto' ? 'Y e poi X' : 'X e poi Y') + '. ' + (p.inter === 'alt' ? 'Appena A ottiene X, B presenta la sua prima richiesta. Poi A chiede Y e B, appena può, presenta la seconda richiesta.' : 'A termina e rilascia i lock prima che B inizi.') + ' Ogni thread rilascia i lock solo dopo averli ottenuti entrambi. Riescono a finire tutti e due?',
      opzioni: () => [['si', 'Sì, entrambi'], ['no', 'No, restano bloccati indefinitamente']]
    },
    confronto: (pred, esito, p) => 'Previsione: ' + (pred === 'si' ? 'sì' : 'no') + '. ' + (esito === 'no' ? 'Nessuno termina. Ciascuno attende il lock che l’altro ha già acquisito.' : p.inter === 'seq' ? 'Entrambi terminano. B trova i lock già liberi e non deve attendere.' : 'Entrambi terminano. B attende X senza trattenere Y, quindi A può finire e liberare i lock.'),
    costruisci(p) {
      const U = SL.unita565, T = U.traccia(p);
      const passi = T.map((s) => Object.assign({ atto: s.atto, titolo: s.titolo, testo: s.testo, hud: [['Lock X', s.X ? 'di ' + s.X : 'libero', 'a'], ['Lock Y', s.Y ? 'di ' + s.Y : 'libero', 'c'], ['Attese', s.dip === 0 ? 'nessuna' : s.dip === 3 ? 'incrociate' : 'una']], els: U.quadro('b', s, { x: 20, y: 4, w: 820 }) }, s.extra || {}));
      return { passi, esito: U.esito(p) };
    }
  },
  bilancio: {
    regola: [
      'Tutti i thread usano lo stesso ordine. Ogni richiesta deve superare il rango di tutti i lock ancora in possesso del thread.',
      'Lungo una catena di attese fra lock ordinati i ranghi crescono a ogni passo. Nessuna catena può chiudersi su sé stessa.'
    ],
    errori: [
      ['Analizzare un lock per volta.', 'Ogni lock può proteggere correttamente la propria struttura, e l’insieme può comunque bloccarsi.'],
      ['Considerare sicuro un programma che non si è mai bloccato.', 'Con ordini opposti il deadlock dipende dall’intercalazione, e può comparire dopo molte esecuzioni riuscite.'],
      ['Richiedere un lock di rango inferiore a uno già posseduto.', 'Se si riparte dopo un rilascio, occorre preservare la coerenza dei dati e ripetere i controlli sotto i lock riacquisiti.']
    ],
    saFare: ['Riconoscere due attese reciproche fra due thread.', 'Assegnare un rango ai lock e controllare l’ordine delle acquisizioni.', 'Spiegare per quale ragione l’ordine comune esclude il ciclo di attese.'],
    esercizi: [
      { d: 'Quattro lock hanno rango 1, 2, 3 e 4. Un thread possiede solo il lock di rango 3 e intende trattenerlo. Rispettando l’ordine globale, quale rango può ancora richiedere?', segnaposto: 'Un numero', giuste: ['4', 'quattro'],
        ok: 'Sono ammessi soltanto i ranghi maggiori di quello posseduto: resta il 4.',
        diagnosi: [
          { se: ['1', 'uno', '2', 'due'], msg: 'Quel lock ha un rango inferiore a uno già posseduto. L’ordine ammette soltanto ranghi crescenti.' },
          { se: ['3', 'tre'], msg: 'Il lock di rango 3 è già in suo possesso.' }
        ],
        altro: 'Il rango è diverso. Si individuino i ranghi maggiori di quello già posseduto.',
        indizi: ['Il thread possiede il rango 3.', 'Può richiedere soltanto ranghi maggiori di 3.', 'Resta il 4.'],
        svolgimento: ['Rango posseduto: 3.', 'Ranghi ammessi: maggiori di 3.', 'Risposta: 4.'] },
      { d: 'Un thread possiede solo il lock di rango 2. Prima di modificare i dati scopre che gli serve anche il lock di rango 1. Quale procedimento rispetta l’ordine?', guida: 'Si scelga la risposta.', o: [
        { t: 'Rilasciare il 2, acquisire l’1 e riacquisire il 2', ok: true, fb: 'Dopo il rilascio può acquisire i lock in ordine crescente. Deve poi verificare di nuovo i dati prima di modificarli.' },
        { t: 'Acquisire immediatamente l’1', fb: 'Un altro thread potrebbe possedere l’1 e attendere il 2: si formerebbe un ciclo di attese.' },
        { t: 'Controllare che l’1 sia libero, e quindi acquisirlo', fb: 'Fra il controllo e l’acquisizione la situazione può cambiare. L’ordine va rispettato anche con i lock liberi.' }] },
      { d: 'Tre thread: A richiede X e quindi Y, B richiede Y e quindi Z, C richiede Z e quindi X. Ognuno ha già acquisito il primo lock e lo trattiene in attesa del secondo. Quanti di essi possono ottenere il secondo?', segnaposto: 'Un numero', giuste: ['0', 'zero', 'nessuno'],
        ok: 'A attende B, B attende C, C attende A: il ciclo comprende tre thread.',
        diagnosi: [
          { se: ['3', 'tre'], msg: 'Ogni secondo lock è già il primo lock di un altro thread.' },
          { se: ['1', 'uno', '2', 'due'], msg: 'Per ciascun thread va individuato il possessore del lock mancante: A attende B, B attende C, C attende A.' }
        ],
        altro: 'Il numero è diverso. Per ogni thread, si annoti il possessore del lock mancante.',
        indizi: ['A possiede X, B possiede Y, C possiede Z.', 'Ad A manca Y, a B manca Z, a C manca X.', 'Ogni lock mancante è occupato: nessun thread prosegue.'],
        svolgimento: ['A attende B.', 'B attende C.', 'C attende A.', 'Possono proseguire: 0.'] }
    ]
  }
});
