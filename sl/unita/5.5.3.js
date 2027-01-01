'use strict';
SL.unita553 = (() => {
  const letto = (p) => (p.leggi === 'due' ? 2 * p.n : 2 * p.n - 1);
  // rilasci alternati A, B, A, B…; «fatti» rilasci avvenuti
  const quadro = (pre, p, fatti, f, o) => {
    const el = SL.el, els = [], tot = 2 * p.n, w4 = (o.w - 30) / 4, a = Math.ceil(fatti / 2), b = Math.floor(fatti / 2);
    els.push(el.nota(pre + 't0', o.x, o.y, 'RILASCI DI A E B · il valore lasciato nel contatore', 'mono'));
    for (let k = 0; k < tot; k++) els.push(el.cella(pre + 'r' + k, o.x + k * (o.wc + 4), o.y + 42, o.wc, 34, k < fatti ? String(k + 1) : '', k < fatti ? (k === fatti - 1 && f === 1 ? 'att' : 'on') : '', { so: k < fatti ? (k % 2 === 0 ? 'A' : 'B') : '', piccola: true }));
    [['lavoratore A', a === p.n ? (f >= 2 ? 'join riuscito' : 'terminato') : a + ' di ' + p.n, f === 2], ['lavoratore B', b === p.n ? (f >= 3 && p.leggi === 'due' ? 'join riuscito' : 'terminato') : b + ' di ' + p.n, f === 3 && p.leggi === 'due'], ['contatore', String(fatti), f === 1], ['il creatore legge', f >= 4 ? String(fatti) : '·', f >= 4]].forEach((r, k) => els.push(el.box(pre + 'q' + k, o.x + k * (w4 + 10), o.y + 96, w4, 54, r[0], r[1], r[2] ? 'att' : 'on', { cls: 'stretta' })));
    return els;
  };
  return { letto, quadro };
})();
SL.registra('5.5.3', {
  titolo: 'Un contatore completo protetto da mutex',
  obiettivo: 'Obiettivo: calcolare il valore che il creatore può leggere dopo aver atteso uno o entrambi i lavoratori.',
  concetti: [['lucchetto', 'Il mutex conserva ogni incremento'], ['thread', 'Il join indica il termine dei lavori'], ['bilancio', 'Due garanzie distinte']],
  filigrana: ['lucchetto', 'thread', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'lucchetto', da: 'Dall’unità 5.5.2', t: 'La sezione critica', d: 'Lettura, calcolo e scrittura sotto il medesimo mutex.' },
      { sim: 'thread', da: 'Dall’unità 5.4.4', t: 'pthread_join', d: 'Con un join riuscito il creatore accerta la terminazione del thread indicato e ne raccoglie le risorse.' },
      { sim: 'conflitto', da: 'Dall’unità 5.5.1', t: 'La corsa critica', d: 'Un ordine sfavorevole degli accessi può compromettere la correttezza del risultato.' }
    ],
    domanda: { d: 'Prima di proseguire: due lavoratori devono eseguire 3 incrementi ciascuno su un contatore con valore iniziale 0. Se nessun incremento è perso, quanto vale al termine?', o: [
      { t: '6', ok: true, fb: '2 × 3 = 6.' },
      { t: '3', fb: 'I lavoratori sono due, e ciascuno esegue 3 incrementi.' },
      { t: '5', fb: 'Senza incrementi persi il totale è 2 × 3.' }
    ] }
  },
  idea: {
    titolo: 'Conteggio corretto e lettura al momento opportuno',
    termini: ['contesa del lock'],
    testo: [
      'Il creatore avvia due thread, A e B, e affida a ciascuno tre incrementi di un contatore inizialmente a 0. Ogni lavoratore acquisisce il mutex M, legge il valore, aggiunge 1, scrive la somma e rilascia M. Se l’altro lavoratore cerca di acquisire M mentre è occupato, deve attendere. Si ha [[contesa del lock]].',
      'Dopo il primo incremento il contatore vale 1. Chi acquisisce M per secondo trova 1 e scrive 2, anche se è lo stesso thread che ha scritto 1. A ogni rilascio da parte di un lavoratore il contatore è cresciuto di un’unità. Le sequenze A, B, A, B, A, B e A, A, A, B, B, B portano quindi allo stesso totale di 6.',
      { fig: 'scena', w: 720, h: 156, titolo: 'Tre incrementi per ciascuno, tutti protetti', nota: 'Ogni cella indica chi ha rilasciato M e quale valore ha lasciato. Qui i due lavoratori si alternano.', els: SL.unita553.quadro('g', { n: 3, leggi: 'due' }, 6, 4, { x: 10, y: 0, w: 700, wc: 66 }) },
      'Il creatore chiama `pthread_join` per A. Quando la chiamata riesce, A ha terminato. Se B ha eseguito due incrementi, il creatore può acquisire M, leggere 5 e rilasciare M prima che B torni al lavoro. Se anche B ha finito, la stessa lettura dà 6. Il join di A da solo non dice quanti incrementi abbia già eseguito B.',
      'In questo programma il creatore ottiene il totale definitivo attendendo con successo entrambi i lavoratori. A quel punto può leggere anche senza acquisire M perché nessuno modificherà più la cella. Per una lettura anticipata di un intero ordinario in C deve invece usare lo stesso mutex dei lavoratori o un’altra sincronizzazione adeguata. I join finali non rimediano a un accesso precedente in conflitto.'
    ]
  },
  esperimento: {
    faremo: [
      'I due lavoratori si alternano a partire da A. Si scelgano il numero di incrementi per ciascuno e il momento della lettura del creatore.',
      'Nella traccia con il solo join di A il creatore acquisisce M prima dell’ultimo incremento di B. Si confronti il valore letto con quello ottenuto dopo entrambi i join.'
    ],
    vedrai: [
      ['lucchetto', 'I rilasci', 'La riga superiore conta solo i rilasci dei lavoratori e riporta il valore a ogni rilascio.'],
      ['thread', 'Lavoratori e creatore', 'In basso si seguono i lavoratori, il contatore e la lettura del creatore.']
    ]
  },
  lab: {
    titolo: 'Dal primo incremento al totale',
    scena: { w: 860, h: 156 },
    atti: ['L’avvio', 'Gli incrementi', 'I join', 'La lettura'],
    controlli: [
      { id: 'n', tipo: 'scelta', eti: 'Incrementi per ciascuno', opzioni: [[2, '2'], [3, '3'], [5, '5']], valore: 3 },
      { id: 'leggi', tipo: 'scelta', eti: 'Il creatore legge', opzioni: [['due', 'dopo il join di A e di B'], ['uno', 'sotto mutex prima dell’ultimo incremento di B']], valore: 'due' }
    ],
    nota: 'Ogni lavoratore termina subito dopo l’ultimo rilascio. L’alternanza è una scelta della traccia. Il mutex da solo consente anche altri ordini.',
    previsione: {
      domanda: (p) => 'A e B eseguono ' + p.n + ' incrementi ciascuno su un contatore con valore iniziale 0, sempre sotto mutex, alternandosi a partire da A. Il creatore legge il contatore ' + (p.leggi === 'due' ? 'dopo avere atteso entrambi con pthread_join' : 'con M acquisito dopo il join di A, quando a B manca ancora un incremento') + '. Quale valore legge?',
      opzioni: (p) => [[p.n, String(p.n)], [2 * p.n - 1, String(2 * p.n - 1)], [2 * p.n, String(2 * p.n)]]
    },
    confronto: (pred, esito, p) => 'La previsione indicava ' + pred + '. Il creatore legge ' + esito + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : p.leggi === 'due' ? 'I due join sono riusciti. Il contatore registra tutti gli incrementi dei lavoratori.' : 'Al momento della lettura A e B hanno eseguito rispettivamente ' + p.n + ' e ' + (p.n - 1) + ' incrementi. Al secondo lavoratore manca ancora un incremento.'),
    costruisci(p) {
      const U = SL.unita553, passi = [], tot = 2 * p.n, due = p.leggi === 'due', v = U.letto(p);
      const P = (fatti, f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: [['Contatore', String(fatti), 'a'], ['Rilasci di A e B', fatti + ' di ' + tot], ['Letto', f >= 4 ? String(fatti) : '·', 'c']], els: U.quadro('q', p, fatti, f, { x: 20, y: 0, w: 820, wc: Math.min(78, Math.floor(820 / tot) - 4) }) }, extra));

      P(0, 0, 0, 'Il creatore avvia i lavoratori', 'Il contatore vale 0. Il creatore assegna a ciascuno dei due lavoratori ' + p.n + ' incrementi. Il mutex M è libero.', {});
      const fino = due ? tot : tot - 1;
      for (let k = 1; k <= fino; k++) { const chi = k % 2 === 1 ? 'A' : 'B'; P(k, 1, 1, 'Rilascio ' + k + ' · ' + chi, chi + ' acquisisce M, legge ' + (k - 1) + ', scrive ' + k + ' e rilascia M.' + (k === 1 ? ' Se B avesse richiesto M in questo intervallo, avrebbe atteso.' : ''), Object.assign({ calc: chi + ': ' + (k - 1) + ' → ' + k }, k === 2 ? { chiedi: { d: 'A ha già scritto 1 e rilasciato M. Nella traccia tocca subito a B. Perché legge 1?', o: ['M impone sempre di alternare A e B', 'B acquisisce M dopo A senza altre scritture fra i due accessi'], g: 1, no: 'Il mutex garantisce l’esclusione. È la traccia a stabilire che il secondo accesso spetti a B.' } } : {})); }
      P(fino, 2, 2, 'Il join di A', 'Il creatore chiama pthread_join per A, che ha completato i suoi ' + p.n + ' incrementi. Il join riesce.', { calc: 'A: ' + p.n + ' di ' + p.n });
      if (due) {
        P(tot, 3, 2, 'Il join di B', 'Il creatore chiama pthread_join anche per B, che ha completato i suoi ' + p.n + ' incrementi. Il join riesce. Ora nessun lavoratore può più modificare il contatore.', { calc: 'B: ' + p.n + ' di ' + p.n });
        P(tot, 4, 3, 'La lettura', 'Il creatore legge ' + tot + '. Tutti gli incrementi sono stati protetti e i due join confermano che entrambi i lavoratori hanno terminato.', { calc: '2 × ' + p.n + ' = ' + tot, esito: ['letto ' + tot, 'si'] });
      } else P(tot - 1, 4, 3, 'Una lettura prematura', 'Il creatore acquisisce M prima di B, legge ' + (tot - 1) + ' e rilascia M. Qui finisce la traccia. Con l’ultimo incremento di B il totale salirà a ' + tot + '. Il creatore potrà allora completare anche il join di B.', { calc: p.n + ' + ' + (p.n - 1) + ' = ' + (tot - 1), esito: ['letto ' + (tot - 1) + ' · parziale', 'no'] });
      return { passi, esito: v };
    }
  },
  bilancio: {
    regola: [
      'Ogni lavoratore esegue un incremento per sezione critica. Dopo k rilasci dei lavoratori il contatore è cresciuto di k.',
      'Dopo il join riuscito di tutti i lavoratori, il creatore ha la certezza di leggere il totale definitivo.'
    ],
    errori: [
      ['Leggere il totale senza attendere i lavoratori.', 'Una lettura sotto mutex può dare un totale parziale. Senza protezione la lettura può entrare in conflitto con una scrittura.'],
      ['Presupporre l’alternanza regolare dei thread.', 'L’ordine dipende dallo scheduler, e la correttezza deve esserne indipendente.'],
      ['Distruggere il mutex prima dei join.', 'Prima di distruggerlo bisogna escludere che qualcuno lo possieda o possa ancora usarlo.']
    ],
    saFare: ['Calcolare il totale atteso da un gruppo di lavoratori.', 'Distinguere la garanzia del mutex dalla garanzia dei join.', 'Riconoscere una lettura prematura.'],
    esercizi: [
      { d: 'Quattro lavoratori eseguono 25 incrementi ciascuno su un contatore con valore iniziale 0, tutti sotto il medesimo mutex. Il creatore attende i quattro lavoratori e quindi legge. Quale valore trova?', segnaposto: 'Un numero', giuste: ['100', 'cento'],
        ok: '4 × 25 = 100, senza incrementi persi.',
        diagnosi: [
          { se: ['25', 'venticinque'], msg: 'Venticinque sono gli incrementi di un solo lavoratore.' },
          { se: ['99'], msg: 'Dopo i quattro join ogni lavoratore ha completato tutti e 25 gli incrementi.' }
        ],
        altro: 'Si moltiplichi il numero dei lavoratori per gli incrementi di ciascuno.',
        indizi: ['Il mutex conserva tutti gli incrementi.', 'I join garantiscono che siano tutti avvenuti.', '4 × 25 = 100.'],
        svolgimento: ['Incrementi totali: 4 × 25 = 100.', 'Persi: 0.', 'Valore letto: 100.'] },
      { d: 'Due lavoratori eseguono 10 incrementi ciascuno, sotto mutex, su un contatore con valore iniziale 0. Il creatore legge sotto lo stesso mutex quando il primo ha terminato e al secondo mancano 4 incrementi. Quale valore trova?', segnaposto: 'Un numero', giuste: ['16', 'sedici'],
        ok: 'Il primo ne ha eseguiti 10, il secondo 10 − 4 = 6: complessivamente 16.',
        diagnosi: [
          { se: ['20', 'venti'], msg: 'Venti sarà il totale definitivo. Al momento della lettura mancano ancora 4 incrementi.' },
          { se: ['10', 'dieci'], msg: 'Anche il secondo lavoratore ha già eseguito una parte dei suoi incrementi: 6.' },
          { se: ['14'], msg: 'Al secondo mancano 4 incrementi su 10: ne ha eseguiti 6.' }
        ],
        altro: 'Si sottraggano dal totale finale gli incrementi che il secondo lavoratore deve ancora eseguire.',
        indizi: ['Primo lavoratore: 10 eseguiti.', 'Secondo lavoratore: 10 − 4 = 6 eseguiti.', '10 + 6 = 16.'],
        svolgimento: ['Primo: 10.', 'Secondo: 6.', 'Contatore: 16.'] },
      { d: 'Un programma protegge ogni incremento con un mutex. Il creatore legge sotto lo stesso mutex e usa il valore come totale finale senza verificare che i lavoratori abbiano terminato. Quale difetto ha?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il totale letto può essere parziale', ok: true, fb: 'Il mutex protegge ogni incremento. Nulla assicura che siano già avvenuti tutti.' },
        { t: 'Alcuni incrementi sono persi', fb: 'Gli incrementi sono protetti dal mutex, e nessuno è perso.' },
        { t: 'Nessuno, poiché il mutex è sufficiente', fb: 'Il mutex garantisce il conteggio. Il creatore può acquisirlo anche fra due incrementi.' }] }
    ]
  }
});
