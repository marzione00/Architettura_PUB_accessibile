'use strict';
SL.unita556 = (() => {
  const SEQ = { ww: [['A', 'down'], ['B', 'down'], ['P', 'up'], ['Q', 'up']], ws: [['A', 'down'], ['P', 'up'], ['B', 'down'], ['Q', 'up']], prima: [['P', 'up'], ['A', 'down'], ['Q', 'up'], ['B', 'down']] };
  const ordine = id => SEQ[id].map(e => e.join(' ')).join(', ');
  const esegui = (p) => { let n = p.s; const coda = [], S = [{ n, coda: [], op: null, nota: '' }]; SEQ[p.ord].forEach((e) => { let nota; if (e[1] === 'down') { if (n > 0) { n--; nota = 'prende'; } else { coda.push(e[0]); nota = 'blocca'; } } else if (coda.length) { nota = 'passa:' + coda.shift(); } else { n++; nota = 'libera'; } S.push({ n, coda: coda.slice(), op: e, nota }); }); return S; };
  const finale = (p) => { const S = esegui(p); return S[S.length - 1].n; };
  const scena = (pre, s, o) => {
    const el = SL.el, w3 = (o.w - 20) / 3;
    return [el.box(pre + 'n', o.x, o.y, w3, o.h, 'valore del semaforo', String(s.n), s.nota === 'prende' || s.nota === 'libera' ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'c', o.x + w3 + 10, o.y, w3, o.h, 'coda dei bloccati', s.coda.length ? s.coda.join(', ') : 'vuota', s.nota === 'blocca' || s.nota.startsWith('passa') ? 'att' : s.coda.length ? 'zero' : 'on', { cls: 'stretta' }),
      el.box(pre + 'o', o.x + 2 * (w3 + 10), o.y, w3, o.h, 'operazione', s.op ? s.op[0] + ' · ' + s.op[1] : '·', s.op ? 'att' : '', { cls: 'stretta' })];
  };
  const striscia = (pre, p, cur, o) => { const el = SL.el, w4 = (o.w - 30) / 4; return SEQ[p.ord].map((e, j) => el.box(pre + j, o.x + j * (w4 + 10), o.y, w4, o.h, (j + 1) + 'ª operazione', e[0] + ' · ' + e[1], j + 1 === cur ? 'att' : j + 1 < cur ? 'on' : '', { cls: 'stretta' })); };
  return { SEQ, ordine, esegui, finale, scena, striscia };
})();
SL.registra('5.5.6', {
  titolo: 'Il valore del semaforo e l’ordine degli eventi',
  obiettivo: 'Obiettivo: determinare dopo ogni down e up quanti permessi restano disponibili e quali thread attendono in coda.',
  concetti: [['semaforo', 'I permessi disponibili'], ['coda', 'Una down a zero mette il thread in coda'], ['thread', 'Una up può risvegliare un thread']],
  filigrana: ['semaforo', 'coda', 'thread'],
  richiami: {
    carte: [
      { sim: 'lucchetto', da: 'Dall’unità 5.5.5', t: 'Il lock', d: 'Il thread che ha acquisito il mutex è il solo a poterlo rilasciare.' },
      { sim: 'coda', da: 'Dall’unità 5.1.4', t: 'La coda di attesa', d: 'L’elenco dei thread in attesa del medesimo evento.' },
      { sim: 'coda', da: 'Dall’unità 4.5.3', t: 'L’ordine di arrivo', d: 'Nel servizio FCFS la richiesta che attende da più tempo ha la precedenza.' }
    ],
    domanda: { d: 'Prima di proseguire: una risorsa ammette 3 thread per volta, e 3 thread vi sono entrati. Giunge un quarto thread. Quale comportamento è corretto?', o: [
      { t: 'Attende che un accesso si liberi', ok: true, fb: 'Gli accessi sono esauriti, e il quarto thread si pone in attesa.' },
      { t: 'Accede comunque', fb: 'Gli accessi sono 3, e sono tutti occupati.' },
      { t: 'Impone l’uscita del primo thread', fb: 'Un thread interno esce al termine del proprio lavoro. Il nuovo thread attende.' }
    ] }
  },
  idea: {
    titolo: 'Permessi disponibili e thread in attesa',
    termini: ['semaforo', 'down e up'],
    testo: [
      'Tre stampanti possono servire tre richieste alla volta. Un [[semaforo]] contatore inizializzato a 3 indica quante stampanti sono ancora disponibili. Chi ne richiede una deve ottenere un permesso. Per scegliere la stampante concreta serve anche un modo per tenere traccia di quelle libere.',
      'Le operazioni [[down e up]], dette anche P e V o wait e signal, aggiornano lo stato del semaforo in modo atomico. Con `down` il richiedente prende un permesso e il valore scende di 1. Se trova 0, si blocca in coda. Con `up` si rende disponibile un permesso. Il semaforo è privo di proprietario, quindi può eseguire `up` anche un thread diverso da quello che ha eseguito `down`.',
      { fig: 'scena', w: 720, h: 62, titolo: 'A prende l’unico permesso e B si blocca', nota: 'Il valore è 0. La prossima up assegnerà il permesso a B, che tornerà pronto.', els: SL.unita556.scena('g', SL.unita556.esegui({ s: 1, ord: 'ww' })[2], { x: 10, y: 4, w: 700, h: 54 }) },
      'Nel modello della dispensa, se qualcuno attende, `up` assegna direttamente il permesso a un thread in coda e il valore resta a 0. Il thread torna pronto e potrà proseguire quando riceverà la CPU. Per scegliere fra più richiedenti il laboratorio segue l’ordine di arrivo. La definizione di semaforo ammette anche altre politiche. A coda vuota `up` incrementa il contatore.',
      'Un semaforo binario ammette solo 0 e 1. Per proteggere una sezione critica si parte da 1 e ogni partecipante esegue `down` prima di entrare e `up` all’uscita, anche in caso di errore dopo l’ingresso. Un rilascio omesso può lasciare gli altri in attesa anche quando la sezione è vuota.',
      'Per segnalare un singolo evento si parte invece da 0. P produce un dato e poi esegue `up`. A esegue `down` prima di usarlo. Se A arriva per primo, attende il permesso di P. Se arriva prima P, il semaforo conserva il permesso e A lo prende senza bloccarsi. In entrambi i casi A usa il dato dopo la produzione.'
    ]
  },
  esperimento: {
    faremo: [
      'Nel laboratorio il semaforo è un contatore. A e B chiedono un permesso ciascuno, P e Q ne forniscono uno ciascuno. Si scelgano il numero di permessi iniziali e l’ordine delle operazioni.',
      'Con valore iniziale 0 si confrontino la sequenza A, P, B, Q con la sequenza P, A, Q, B. Si osservi chi aspetta e quando una up aumenta il valore.'
    ],
    vedrai: [
      ['semaforo', 'Il semaforo', 'La riga superiore mostra valore, coda e ultima operazione.'],
      ['coda', 'La sequenza', 'La riga inferiore riporta le quattro operazioni nell’ordine scelto.']
    ]
  },
  lab: {
    titolo: 'Quattro operazioni su un semaforo',
    scena: { w: 860, h: 136 },
    atti: ['L’inizio', 'Le operazioni', 'La fine'],
    controlli: [
      { id: 's', tipo: 'scelta', eti: 'Valore iniziale', opzioni: [[0, '0'], [1, '1'], [2, '2']], valore: 1 },
      { id: 'ord', tipo: 'scelta', eti: 'Ordine', opzioni: ['ww', 'ws', 'prima'].map(id => [id, SL.unita556.ordine(id)]), valore: 'ww' }
    ],
    nota: 'Ogni up con richiedenti in attesa assegna il permesso al primo in coda. Una up a coda vuota fa salire il valore anche oltre 1.',
    previsione: {
      domanda: (p) => 'Il semaforo contatore parte da ' + p.s + ' con coda vuota. La sequenza è ' + SL.unita556.ordine(p.ord) + '. Quale valore ha il semaforo al termine?',
      opzioni: () => [0, 1, 2].map((v) => [v, String(v)])
    },
    confronto: (pred, esito, p) => 'La previsione indicava ' + pred + '. Al termine il semaforo vale ' + esito + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : 'Due down e due up si compensano: il semaforo torna al valore iniziale, ' + p.s + '. Una up che risveglia un thread in coda non modifica il valore.'),
    costruisci(p) {
      const U = SL.unita556, S = U.esegui(p), passi = [], fin = S[4].n;
      const P = (k, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: [['Valore', String(S[k].n), 'a'], ['In coda', S[k].coda.length ? S[k].coda.join(', ') : 'nessuno'], ['Operazione', S[k].op ? S[k].op[0] + ' ' + S[k].op[1] : '·', 'c']], els: U.scena('q', S[k], { x: 20, y: 6, w: 820, h: 56 }).concat(U.striscia('t', p, atto === 2 ? 5 : k, { x: 20, y: 74, w: 820, h: 56 })) }, extra));
      const D = (s, prec) => { const chi = s.op[0]; return s.nota === 'prende' ? chi + ' esegue down. Il valore è ' + prec.n + ', maggiore di zero: scende a ' + s.n + ', e ' + chi + ' prosegue.' : s.nota === 'blocca' ? chi + ' esegue down. Il valore è 0: ' + chi + ' è bloccato e posto in coda.' : s.nota === 'libera' ? chi + ' esegue up. La coda è vuota, e il valore sale da ' + prec.n + ' a ' + s.n + '.' : chi + ' esegue up. Il permesso va a ' + s.nota.slice(6) + ', in testa alla coda. Il thread torna pronto e il valore resta ' + s.n + '.'; };

      P(0, 0, 'Lo stato iniziale del semaforo', 'Il semaforo contatore ha valore ' + p.s + (p.s === 0 ? ': nessun permesso è disponibile.' : '.') + ' La coda dei bloccati è vuota.', {});
      let chiesto = false;
      for (let k = 1; k <= 4; k++) { const s = S[k], extra = { calc: s.op[0] + ' ' + s.op[1] + ' · valore ' + s.n };
        if (!chiesto && s.op[1] === 'up') { chiesto = true; extra.chiedi = { d: 'Dopo questa up, il valore del semaforo è salito?', o: ['Sì', 'No, un thread in coda è stato risvegliato'], g: s.nota === 'libera' ? 0 : 1, no: s.nota === 'libera' ? 'La coda era vuota, e la up ha incrementato il valore.' : 'La coda iniziava con ' + S[k - 1].coda[0] + ', che ha ricevuto il permesso.' }; }
        P(k, 1, s.op[0] + ' · ' + s.op[1], D(s, S[k - 1]), extra); }
      P(4, 2, 'Lo stato finale', 'Al termine il semaforo vale ' + fin + ' e la coda è vuota. Due down e due up si compensano: il semaforo è tornato al valore iniziale. A e B hanno ottenuto un permesso ciascuno. ' + (S.some(s => s.nota === 'blocca') ? 'Chi si era bloccato è tornato pronto.' : 'Nessuno dei due ha dovuto bloccarsi.'), { esito: ['valore ' + fin, ''] });
      return { passi, esito: fin };
    }
  },
  bilancio: {
    regola: [
      'Una down prende un permesso se disponibile. A valore 0 il richiedente si blocca e il valore resta 0.',
      'Nel modello del laboratorio una up assegna il permesso al primo in coda. Se la coda è vuota, il semaforo contatore aumenta di 1.'
    ],
    errori: [
      ['Incrementare il valore a ogni up.', 'Se più thread sono in coda, il primo riceve il permesso e gli altri aspettano. Il valore resta 0 anche se c’era un solo richiedente.'],
      ['Leggere soltanto il valore.', 'Uno zero con la coda vuota e uno zero con thread in attesa sono stati diversi.'],
      ['Trattare il semaforo come un mutex.', 'Un semaforo è privo di proprietario: la up può provenire da un thread che non ha mai eseguito down.']
    ],
    saFare: ['Aggiornare valore e coda dopo una down.', 'Aggiornare valore e coda dopo una up.', 'Distinguere una up che incrementa il valore da una up che risveglia un thread.'],
    esercizi: [
      { d: 'Un semaforo ha valore 2 e la coda vuota. Cinque thread eseguono down, in successione. Quanti restano bloccati in coda?', segnaposto: 'Un numero', giuste: ['3', 'tre'],
        ok: 'I primi due trovano il valore maggiore di zero e proseguono, gli altri tre si bloccano.',
        diagnosi: [
          { se: ['5', 'cinque'], msg: 'I primi due trovano il valore maggiore di zero e proseguono.' },
          { se: ['2', 'due'], msg: 'Due sono i thread che proseguono. Gli altri si bloccano.' }
        ],
        altro: 'Si separino i thread che hanno ottenuto un permesso da quelli che attendono.',
        indizi: ['Il valore iniziale è 2.', 'I thread sono 5.', '5 − 2 = 3.'],
        svolgimento: ['Proseguono: 2.', 'Si bloccano: 3.'] },
      { d: 'Il semaforo vale 0 e ha 3 thread in coda. Una up assegna il permesso al primo. Quanto vale il semaforo immediatamente dopo?', segnaposto: 'Un numero', giuste: ['0', 'zero'],
        ok: 'La up risveglia il primo thread in coda, e il valore resta 0.',
        diagnosi: [
          { se: ['1', 'uno'], msg: 'Il valore sale soltanto se la coda è vuota. In questo caso la up risveglia il primo thread in attesa.' },
          { se: ['2', 'due'], msg: 'Dopo la up restano due thread in coda. Il valore conta i permessi liberi.' }
        ],
        altro: 'Il permesso assegnato direttamente a chi aspetta non rientra fra quelli disponibili.',
        indizi: ['La coda non è vuota.', 'La up risveglia il primo thread in coda.', 'Il valore resta 0.'],
        svolgimento: ['Coda prima: 3 thread.', 'La up risveglia il primo.', 'Valore: 0. Coda: 2 thread.'] },
      { d: 'In che cosa un semaforo contatore differisce da un mutex?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il valore può superare 1 e può eseguire up anche chi non ha richiesto il permesso', ok: true, fb: 'Il mutex ammette un solo thread e ha un proprietario, il solo a poterlo rilasciare.' },
        { t: 'Non blocca mai i thread', fb: 'Una down con il valore a zero blocca il thread.' },
        { t: 'È utilizzabile soltanto su più core', fb: 'Semafori e mutex funzionano con qualunque numero di core.' }] }
    ],
    sfida: ['cslez5_5_03_semaphores', 'Stato del semaforo durante wait e signal']
  }
});
