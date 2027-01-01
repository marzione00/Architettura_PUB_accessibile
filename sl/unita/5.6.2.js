'use strict';
SL.unita562 = (() => {
  // Ogni stato: cella piena?, vuoti, pieni, proprietario del mutex, stato di P e di C, dipendenze, riquadri accesi
  const traccia = (p) => {
    const pieno = p.buf === 'pieno', vm = p.ord === 'vm', primaC = p.primo === 'C', T = [];
    const stato = { cella: pieno, vuoti: +!pieno, pieni: +pieno, dip: 0, P: 'pronto', C: 'pronto', mutex: '' };
    const S = (atto, titolo, testo, delta, acc, extra) => {
      Object.assign(stato, delta);
      T.push({ ...stato, atto, titolo, testo, acc, extra });
    };
    S(0, 'Una sola cella', 'La cella è ' + (pieno ? 'piena' : 'vuota') + '. Il mutex è libero. Il semaforo vuoti vale ' + stato.vuoti + ' e pieni vale ' + stato.pieni + '. Inizia ' + (primaC ? 'C con la richiesta di un dato.' : 'P con la richiesta ' + (vm ? 'di spazio.' : 'del mutex.')), {}, 'kvp');
    const preleva = () => {
      if (!stato.pieni) {
        S(1, 'C · down(pieni)', 'Il consumatore attende un dato senza trattenere il mutex. P può iniziare.', { C: 'bloccato su pieni', dip: 3 }, 'Cp', { calc: 'pieni = 0', chiedi: { d: 'Che cosa potrà risvegliare C?', o: ['La scrittura in memoria', 'La up(pieni) di P'], g: 1, no: 'C attende sulla down(pieni). Solo la pubblicazione gli consegnerà il permesso.' } });
        return;
      }
      S(1, 'C · down(pieni)', 'C ottiene il permesso di prelevare. Per rimuovere il dato, ancora nella cella, serve il mutex.', { pieni: 0, C: 'dato prenotato' }, 'Cp', { calc: 'pieni 1 → 0', ...(primaC ? { chiedi: { d: 'P può già contare su un posto libero?', o: ['No, manca la up(vuoti)', 'Sì, pieni vale zero'], g: 0, no: 'La down(pieni) ha riservato il dato a C. La cella contiene ancora il dato.' } } : {}) });
      if (stato.mutex) {
        S(1, 'C · lock(mutex)', 'C si blocca sul mutex di P. Il prelievo resta in sospeso. Entrambi i contatori valgono zero, benché la cella contenga ancora il dato.', { C: 'bloccato sul mutex', dip: 2 }, 'Cm', { calc: '1 posto in transito · mutex di P' });
        return;
      }
      S(1, 'C · lock(mutex)', 'Il mutex è libero. C lo acquisisce per accedere alla cella.', { mutex: 'C', C: 'ha il mutex' }, 'Cm');
      S(1, 'C · prelievo e unlock', 'C rimuove il dato e rilascia il mutex. La cella è vuota, ma C deve ancora restituire il posto.', { mutex: '', cella: false, C: 'ha prelevato' }, 'Ckm', { calc: 'vuoti = 0 · pieni = 0' });
      const sveglia = stato.dip === 1;
      S(1, 'C · up(vuoti)', sveglia ? 'Il permesso passa a P, che torna pronto. La sua down è soddisfatta. Quando lo scheduler lo sceglierà, P richiederà il mutex.' : 'Nessuno attende su vuoti. C restituisce il posto e termina.', { vuoti: sveglia ? 0 : 1, P: sveglia ? 'pronto con posto' : 'pronto', C: 'ha finito', dip: 0 }, 'PCv', { calc: sveglia ? 'P pronto · vuoti resta 0' : 'vuoti 0 → 1' });
    };
    const acquisisci = () => S(1, 'P · lock(mutex)', 'P acquisisce il mutex libero. ' + (vm ? 'Ha già un posto riservato.' : 'Deve ancora richiedere spazio.'), { mutex: 'P', P: 'ha il mutex' }, 'Pm', { calc: 'mutex di P' });
    if (primaC) preleva();
    if (!vm) acquisisci();
    if (!stato.vuoti) {
      S(1, 'P · down(vuoti)', 'Il produttore si blocca su vuoti. ' + (vm ? 'Il mutex è libero.' : 'P conserva il mutex anche mentre attende.'), { P: vm ? 'bloccato su vuoti' : 'bloccato con mutex', dip: 1 }, 'Pv', { calc: 'vuoti = 0', chiedi: { d: 'Quale operazione servirebbe per sbloccare P?', o: ['La up(vuoti) di C dopo il prelievo', 'Una seconda down(vuoti) di P', 'La scadenza del turno di P'], g: 0, no: 'Prima di restituire il posto con up(vuoti), C deve riuscire a prelevare il dato sotto mutex.' } });
      preleva();
    } else {
      S(1, 'P · down(vuoti)', 'P ottiene il permesso di inserire. ' + (vm ? 'Ora può richiedere il mutex.' : 'In questo caso trova spazio anche se ha già preso il mutex.'), { vuoti: 0, P: vm ? 'posto prenotato' : 'ha mutex e posto' }, 'Pv', { calc: 'vuoti 1 → 0', ...(!primaC ? { chiedi: { d: 'P ha trovato vuoti a 1. La down lo ha bloccato?', o: ['No, P ottiene il permesso', 'Sì, ora vuoti vale 0'], g: 0, no: 'Prima della down il valore era positivo. P ha preso l’ultimo posto disponibile.' } } : {}) });
    }
    if (stato.dip === 2) {
      S(2, 'Il deadlock', 'P attende che C restituisca il posto. C attende che P rilasci il mutex. Nessuno dei due può eseguire il passo che serve all’altro.', {}, 'PC', { esito: ['P e C bloccati', 'no'] });
      return T;
    }
    if (vm) acquisisci();
    S(1, 'P · scrittura e unlock', 'P scrive il dato e rilascia il mutex. La pubblicazione deve ancora avvenire.', { cella: true, mutex: '', P: 'ha scritto' }, 'Pkm', { calc: 'pieni = 0' });
    const sveglia = stato.dip === 3;
    S(1, 'P · up(pieni)', sveglia ? 'Il permesso passa a C, già in coda su pieni. C torna pronto e dovrà acquisire il mutex per prelevare.' : 'Nessuno attende su pieni. Il nuovo dato è disponibile per un prelievo.', { pieni: sveglia ? 0 : 1, P: 'ha inserito', C: sveglia ? 'pronto con dato' : stato.C, dip: 0 }, 'PCp', { calc: sveglia ? 'C pronto · pieni resta 0' : 'pieni 0 → 1' });
    S(2, 'P ha inserito il dato', (pieno ? (primaC ? 'C ha liberato la cella prima che P iniziasse.' : 'P ha atteso senza trattenere il mutex. C ha potuto prelevare e risvegliarlo.') : 'La cella era vuota. P ha trovato subito spazio.') + (vm ? '' : ' Se P iniziasse con il mutex a cella piena, potrebbe bloccare il prelievo di C.'), {}, 'P', { esito: ['P inserisce il dato', 'si'] });
    return T;
  };
  const esito = (p) => (p.primo !== 'C' && p.buf === 'pieno' && p.ord === 'mv' ? 'no' : 'si');
  const quadro = (pre, s, o) => {
    const el = SL.el, w3 = (o.w - 20) / 3, a = (c) => s.acc.indexOf(c) >= 0;
    const st = (acceso, bloccato) => (bloccato ? 'err' : acceso ? 'att' : 'on');
    return [
      el.box(pre + 'P', o.x, o.y, w3, 54, 'produttore P', s.P, st(a('P'), s.P.indexOf('bloccato') === 0 && s.dip === 2), { cls: 'stretta' }),
      el.box(pre + 'k', o.x + w3 + 10, o.y, w3, 54, 'cella del buffer', s.cella ? 'dato' : 'vuota', st(a('k'), false), { cls: 'stretta' }),
      el.box(pre + 'C', o.x + 2 * (w3 + 10), o.y, w3, 54, 'consumatore C', s.C, st(a('C'), s.dip === 2), { cls: 'stretta' }),
      el.box(pre + 'v', o.x, o.y + 64, w3, 54, 'vuoti · semaforo', String(s.vuoti), st(a('v'), false), { cls: 'stretta' }),
      el.box(pre + 'm', o.x + w3 + 10, o.y + 64, w3, 54, 'mutex', s.mutex ? 'di ' + s.mutex : 'libero', st(a('m'), false), { cls: 'stretta' }),
      el.box(pre + 'p', o.x + 2 * (w3 + 10), o.y + 64, w3, 54, 'pieni · semaforo', String(s.pieni), st(a('p'), false), { cls: 'stretta' }),
      el.box(pre + 'd', o.x, o.y + 128, o.w, 54, 'attese in corso', s.dip === 0 ? 'nessuna attesa' : s.dip === 3 ? 'C attende la up(pieni) di P' : s.dip === 1 ? 'P attende la up(vuoti) di C' : 'P attende una up di C · C attende il mutex di P', s.dip === 2 ? 'err' : s.dip ? 'zero' : '', { cls: 'stretta' })
    ];
  };
  return { traccia, esito, quadro };
})();
SL.registra('5.6.2', {
  titolo: 'L’ordine di acquisizione nella dimostrazione di correttezza',
  obiettivo: 'Obiettivo: spiegare perché il produttore richiede spazio prima di acquisire il mutex e individuare una sequenza in cui l’ordine inverso provoca un deadlock.',
  concetti: [['lucchetto', 'Spazio e accesso al buffer'], ['stallo', 'Due attese reciproche'], ['semaforo', 'Come lasciare libero il mutex']],
  filigrana: ['lucchetto', 'stallo', 'semaforo'],
  richiami: {
    carte: [
      { sim: 'semaforo', da: 'Dall’unità 5.6.1', t: 'vuoti e pieni', d: 'Il primo semaforo conta i permessi di inserimento disponibili, il secondo i permessi di prelievo disponibili.' },
      { sim: 'lucchetto', da: 'Dall’unità 5.5.5', t: 'Il proprietario del lock', d: 'Soltanto il thread che possiede un lock può rilasciarlo.' },
      { sim: 'coda', da: 'Dall’unità 5.5.6', t: 'La up con un thread in coda', d: 'Nel modello FIFO il primo thread in coda ottiene il permesso e torna pronto. Il contatore resta a zero.' }
    ],
    domanda: { d: 'Prima di proseguire: un thread possiede un mutex ed è bloccato da una down su un semaforo a zero. Che cosa accade al mutex?', o: [
      { t: 'Resta in suo possesso fino al rilascio', ok: true, fb: 'Il blocco su un semaforo lascia invariati i lock già posseduti.' },
      { t: 'È rilasciato automaticamente', fb: 'Nessuna entità rilascia un mutex in luogo del proprietario.' },
      { t: 'È trasferito al primo thread in coda', fb: 'Un mutex cambia proprietario soltanto dopo un rilascio esplicito.' }
    ] }
  },
  idea: {
    titolo: 'Il mutex necessario al prelievo',
    termini: ['deadlock'],
    testo: [
      'Una cella contiene un dato pubblicato. Il semaforo pieni vale 1, vuoti vale 0 e il mutex è libero. Il produttore P vuole inserire un altro dato. Il consumatore C interverrà appena P si bloccherà. Le operazioni lock(mutex) e unlock(mutex) proteggono l’accesso al buffer e corrispondono a down(mutex) e up(mutex) nella dispensa.',
      'Se P comincia da down(vuoti), si blocca senza trattenere il mutex. C esegue down(pieni), acquisisce il mutex, rimuove il dato e rilascia il mutex. Con up(vuoti) assegna il permesso a P, già in coda. Il valore di vuoti resta 0. P torna pronto e quando avrà il processore potrà chiedere il mutex.',
      'Se P comincia da lock(mutex), la successiva down(vuoti) lo blocca mentre possiede il mutex. C esegue down(pieni). Il contatore scende a 0 e il dato resta nella cella, riservato a C. Per prelevarlo C deve acquisire il mutex, che però è ancora di P.',
      { fig: 'scena', w: 720, h: 190, titolo: 'P ha acquisito il mutex prima di richiedere spazio', nota: 'C ha prenotato il dato e attende il mutex di P. P attende che C liberi il posto.', els: SL.unita562.quadro('g', SL.unita562.traccia({ buf: 'pieno', ord: 'mv' })[4], { x: 10, y: 4, w: 700 }) },
      'P può procedere solo dopo la up(vuoti) di C. C può eseguire quella up solo dopo il prelievo, per il quale gli serve il mutex di P. Le due attese si chiudono in un ciclo. È un [[deadlock]]. Anche concedendo ai due thread tutto il tempo necessario, nessuno dei due può sbloccare l’altro.',
      'Basta cambiare il turno iniziale per nascondere il difetto. Se C completa il prelievo prima che P acquisisca il mutex, P trova spazio anche con l’ordine rischioso. Per evitare il ciclo in entrambi i turni, P deve richiedere spazio e C deve richiedere un dato prima di prendere il mutex.'
    ]
  },
  esperimento: {
    faremo: [
      'I controlli fissano lo stato iniziale della cella, l’ordine delle richieste di P e il thread che parte. C richiede sempre un dato prima di prendere il mutex.',
      'Il primo thread procede fino al blocco o al termine della sua operazione. La traccia si ferma appena P pubblica il dato o si forma un deadlock. A ogni passo si possono confrontare il contenuto della cella e i permessi disponibili.'
    ],
    vedrai: [
      ['thread', 'I due thread e la cella', 'In alto: lo stato di P, il contenuto della cella e lo stato di C.'],
      ['semaforo', 'Semafori e mutex', 'Al centro: i valori di vuoti e pieni, e il proprietario del mutex.'],
      ['stallo', 'Le attese', 'In basso: le attese fra i thread. Due attese reciproche sono un deadlock.']
    ]
  },
  lab: {
    titolo: 'Una cella, due ordini di acquisizione',
    scena: { w: 860, h: 194 },
    atti: ['L’inizio', 'Le operazioni', 'L’esito'],
    controlli: [
      { id: 'buf', tipo: 'scelta', eti: 'Stato iniziale della cella', opzioni: [['pieno', 'piena'], ['vuoto', 'vuota']], valore: 'pieno' },
      { id: 'ord', tipo: 'scelta', eti: 'Ordine di P', opzioni: [['vm', 'down(vuoti), poi lock(mutex)'], ['mv', 'lock(mutex), poi down(vuoti)']], valore: 'mv' },
      { id: 'primo', tipo: 'scelta', eti: 'Chi inizia', opzioni: [['P', 'produttore P'], ['C', 'consumatore C']], valore: 'P' }
    ],
    nota: 'Ogni thread procede finché si blocca o completa la sua operazione. La traccia termina con la pubblicazione di P oppure con il deadlock.',
    previsione: {
      domanda: (p) => 'Il buffer ha una sola cella, ' + (p.buf === 'pieno' ? 'piena' : 'vuota') + '. Il produttore P esegue ' + (p.ord === 'vm' ? 'down(vuoti) e quindi lock(mutex)' : 'lock(mutex) e quindi down(vuoti)') + '. C richiede il dato prima del mutex. Inizia ' + (p.primo === 'C' ? 'C' : 'P') + ' e procede fino al blocco o al termine della propria operazione. P riesce a inserire il suo dato?',
      opzioni: () => [['si', 'Sì'], ['no', 'No, P e C restano bloccati indefinitamente']]
    },
    confronto: (pred, esito, p) => 'Previsione: ' + (pred === 'si' ? 'sì' : 'no') + '. ' + (esito === 'no' ? 'P trattiene il mutex in attesa di spazio. C si blocca prima del prelievo.' : p.buf === 'vuoto' ? 'P trova spazio e pubblica il dato.' : p.primo === 'C' ? 'C completa il prelievo prima che P cominci. P trova la cella libera.' : 'P attende senza mutex. C può prelevare e risvegliare P, che inserisce il dato.'),
    costruisci(p) {
      const U = SL.unita562, T = U.traccia(p);
      const passi = T.map((s) => Object.assign({ atto: s.atto, titolo: s.titolo, testo: s.testo, hud: [['Vuoti', String(s.vuoti), 'a'], ['Mutex', s.mutex ? 'di ' + s.mutex : 'libero'], ['Pieni', String(s.pieni), 'c']], els: U.quadro('b', s, { x: 20, y: 4, w: 820 }) }, s.extra || {}));
      return { passi, esito: U.esito(p) };
    }
  },
  bilancio: {
    regola: [
      'Prima il semaforo, poi il mutex: down(vuoti) e dopo lock(mutex) per il produttore, down(pieni) e dopo lock(mutex) per il consumatore.',
      'Prima di attendere, verificare che chi può soddisfare la richiesta abbia accesso alle risorse necessarie.'
    ],
    errori: [
      ['Bloccare il produttore mentre possiede il mutex.', 'Se la cella è piena e il consumatore deve ancora prelevare, il mutex gli impedirà di liberare spazio.'],
      ['Provare solo una sequenza.', 'Se C svuota la cella prima che P inizi, anche l’ordine rischioso consente di inserire.'],
      ['Attendere che un deadlock si risolva.', 'Nessun evento futuro può sbloccare due thread che si attendono a vicenda.']
    ],
    saFare: ['Scrivere le acquisizioni di produttore e consumatore nell’ordine corretto.', 'Riconoscere due attese reciproche in una traccia.', 'Spiegare per quale ragione il difetto può restare nascosto.'],
    esercizi: [
      { d: 'Il buffer è pieno e tutti i dati sono disponibili. Un produttore esegue lock(mutex) e quindi down(vuoti). Solo allora parte il consumatore. Per quale ragione il consumatore non riesce a liberare un posto?', guida: 'Si scelga la risposta.', o: [
        { t: 'Per prelevare gli occorre il mutex, posseduto dal produttore', ok: true, fb: 'Il consumatore supera la down su pieni, e si blocca sul mutex.' },
        { t: 'Il consumatore trova pieni a zero alla prima down', fb: 'All’inizio pieni è positivo. Il consumatore ottiene il permesso di prelievo.' },
        { t: 'La up(vuoti) è vietata a buffer pieno', fb: 'Il consumatore dovrebbe restituire il posto dopo il prelievo. Si blocca prima, sul mutex.' }] },
      { d: 'Un buffer ha 3 posti, tutti pieni. Quattro produttori, che seguono l’ordine corretto, richiedono spazio in successione. Nessun consumatore è ancora intervenuto. Quanti produttori possiedono il mutex durante l’attesa?', segnaposto: 'Un numero', giuste: ['0', 'zero', 'nessuno'],
        ok: 'Nell’ordine corretto un thread bloccato su vuoti deve ancora richiedere il mutex.',
        diagnosi: [
          { se: ['4', 'quattro'], msg: 'Quattro sono i produttori bloccati su vuoti. Nell’ordine corretto la down(vuoti) precede il mutex.' },
          { se: ['1', 'uno'], msg: 'Nessun produttore ha superato la down(vuoti), e il mutex è richiesto in seguito.' },
          { se: ['3', 'tre'], msg: 'Tre sono i posti del buffer. La domanda riguarda il mutex.' }
        ],
        altro: 'Il numero è diverso. Si individui la riga del produttore in cui si trovano i quattro thread.',
        indizi: ['Il buffer è pieno: vuoti vale 0.', 'Tutti e quattro sono bloccati sulla down(vuoti).', 'Il lock(mutex) segue: nessuno lo ha eseguito.'],
        svolgimento: ['Produttori bloccati su vuoti: 4.', 'Produttori giunti al mutex: 0.'] },
      { d: 'Un buffer ha una cella, piena. Prima P1 e poi P2 eseguono down(vuoti) e si bloccano nella coda FIFO. Un consumatore completa un prelievo, compresa la sua up(vuoti). Quanti produttori restano bloccati?', segnaposto: 'Un numero', giuste: ['1', 'uno'],
        ok: 'P1 ottiene il posto e torna pronto. P2 resta in coda e vuoti resta a 0.',
        diagnosi: [
          { se: ['0', 'zero', 'nessuno'], msg: 'Una up risveglia un solo thread, e i produttori in coda sono due.' },
          { se: ['2', 'due'], msg: 'La up risveglia il primo in coda, che torna pronto.' }
        ],
        altro: 'Il numero è diverso. Si contino le up eseguite dal consumatore.',
        indizi: ['In coda su vuoti sono presenti due produttori.', 'Un prelievo si conclude con una up(vuoti), che risveglia un produttore.', '2 − 1 = 1.'],
        svolgimento: ['In coda: P1 e P2.', 'La up risveglia P1.', 'Resta bloccato: P2.'] }
    ],
    sfida: ['cslez5_6_02_classical_sync', 'Sequenza delle operazioni sul buffer']
  }
});
