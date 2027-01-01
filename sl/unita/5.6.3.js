'use strict';
SL.unita563 = (() => {
  const esito = (p) => (p.primo === 'c1' ? 'rimuove' : p.modo === 'while' ? 'attende' : 'errore');
  const traccia = (p) => {
    const c2 = p.primo === 'c2', spurio = p.primo === 'spurio', ciclo = p.modo === 'while', T = [];
    const stato = { n: 0, mutex: 'C1', cond: '', P: 'in arrivo', C1: 'ha il mutex', C2: c2 ? 'in arrivo' : 'assente', pred: 'falso', guasto: false };
    const S = (atto, titolo, testo, delta, acc, extra) => {
      Object.assign(stato, delta);
      T.push({ ...stato, atto, titolo, testo, acc, extra });
    };
    S(0, 'C1 controlla la coda', 'C1 possiede il mutex. La coda è vuota, quindi il predicato elementi > 0 è falso.', {}, '1q', { calc: 'elementi = 0' });
    const attesa = { mutex: '', cond: 'C1', C1: 'in attesa', pred: 'falso' };
    S(0, 'C1 attende', 'Con pthread_cond_wait C1 rilascia il mutex e si mette in attesa sulla condizione in un’unica operazione atomica. P può ora acquisire il mutex.', attesa, '1mc', { calc: 'mutex libero · C1 in attesa' });
    const risveglio = { cond: '', C1: 'senza mutex', pred: 'da ricontrollare' };
    if (spurio) {
      S(1, 'Risveglio spurio', 'C1 si risveglia prima che P abbia depositato o segnalato. Per tornare dalla chiamata deve ancora ottenere il mutex.', risveglio, '1c', { calc: 'nessun segnale · elementi = 0', chiedi: { d: 'Il solo risveglio di C1 prova che P ha depositato un elemento?', o: ['No, occorre controllare la coda sotto mutex', 'Sì, altrimenti C1 dormirebbe ancora'], g: 0, no: 'Un risveglio spurio può avvenire anche senza una segnalazione.' } });
    } else {
      S(1, 'P deposita e segnala', 'P acquisisce il mutex, deposita un elemento e segnala la condizione. C1 si risveglia. P trattiene il mutex fino al rilascio esplicito.', { ...risveglio, n: 1, mutex: 'P', P: 'ha il mutex' }, 'Pnmc', { calc: 'elementi 0 → 1 · mutex di P', chiedi: { d: 'C1 può già tornare dalla chiamata mentre P possiede il mutex?', o: ['No, C1 deve riacquisire il mutex', 'Sì, ha ricevuto il segnale'], g: 0, no: 'La segnalazione non trasferisce il mutex. C1 deve aspettare che P lo rilasci.' } });
      S(1, 'P rilascia il mutex', c2 ? 'Ora C1 e C2 possono contendersi il mutex. Il segnale non riserva l’elemento a C1.' : 'In questa sequenza C1 è l’unico consumatore e può riacquisire il mutex.', { mutex: '', P: 'ha depositato' }, 'Pm');
      if (c2) S(1, 'C2 precede C1', 'C2 ottiene il mutex prima di C1, verifica che la coda contenga un elemento, lo rimuove e rilascia il mutex.', { n: 0, C2: 'ha rimosso' }, '2n', { calc: 'elementi 1 → 0' });
    }
    const n = stato.n;
    S(2, 'C1 riacquisisce il mutex', 'La chiamata di attesa ritorna con il mutex di nuovo in possesso di C1. ' + (n ? 'L’elemento è ancora in coda.' : 'La coda è vuota.'), { mutex: 'C1', C1: 'ha il mutex' }, '1m', { calc: 'mutex di C1 · elementi = ' + n });
    if (ciclo && !n) {
      S(2, 'C1 torna in attesa', 'Con il mutex acquisito, C1 verifica di nuovo elementi > 0. Il predicato è falso. Il ciclo ripete l’attesa rilasciando il mutex.', attesa, '1qcm', { calc: 'predicato falso · C1 in attesa' });
    } else if (n) {
      S(2, 'C1 rimuove l’elemento', ciclo ? 'C1 verifica che elementi > 0 sia vero. Prima di rilasciare il mutex rimuove l’unico elemento.' : 'Con il controllo singolo C1 passa direttamente al prelievo. Questa volta trova ancora il dato.', { n: 0, C1: 'ha rimosso', pred: ciclo ? 'vero al controllo' : 'saltato' }, '1nq', { calc: 'elementi 1 → 0' });
    } else {
      S(2, 'Tentativo a coda vuota', 'Il controllo singolo lascia che C1 tenti il prelievo senza verificare la coda. La traccia si arresta prima dell’operazione non valida.', { C1: 'prelievo non valido', pred: 'saltato', guasto: true }, '1nq', { calc: 'controllo omesso · elementi = 0' });
    }
    const e = esito(p);
    const causa = spurio ? 'P deve ancora depositare il dato.' : c2 ? 'C2 ha preso l’unico elemento.' : 'Nessun altro consumatore è intervenuto.';
    S(3, e === 'rimuove' ? 'Prelievo riuscito' : e === 'attende' ? 'C1 attende un dato' : 'Prelievo impossibile', causa + ' ' + (e === 'rimuove' ? (ciclo ? 'C1 ha controllato la coda e ha eseguito il prelievo sotto lo stesso mutex.' : 'Il prelievo è riuscito anche senza un nuovo controllo. Con un altro ordine degli eventi potrebbe fallire.') : e === 'attende' ? 'Il ciclo ha riportato C1 in attesa senza tentare un prelievo a vuoto.' : 'Per evitare il tentativo a vuoto C1 avrebbe dovuto ripetere il controllo sotto mutex.'), {}, '', { esito: [e === 'rimuove' ? 'C1 rimuove l’elemento' : e === 'attende' ? 'C1 torna ad attendere' : 'tentativo a coda vuota', e === 'errore' ? 'no' : 'si'] });
    return T;
  };
  const quadro = (pre, s, o) => {
    const el = SL.el, w3 = (o.w - 20) / 3, a = (c) => s.acc.indexOf(c) >= 0, st = (acceso, rosso) => (rosso ? 'err' : acceso ? 'att' : 'on');
    return [
      el.box(pre + 'n', o.x, o.y, w3, 54, 'elementi in coda', String(s.n), st(a('n'), s.guasto), { cls: 'stretta' }),
      el.box(pre + 'm', o.x + w3 + 10, o.y, w3, 54, 'mutex', s.mutex ? 'di ' + s.mutex : 'libero', st(a('m'), false), { cls: 'stretta' }),
      el.box(pre + 'c', o.x + 2 * (w3 + 10), o.y, w3, 54, 'attende la condizione', s.cond || 'nessuno', st(a('c'), false), { cls: 'stretta' }),
      el.box(pre + 'P', o.x, o.y + 64, w3, 54, 'produttore P', s.P, a('P') ? 'att' : s.P === 'in arrivo' ? '' : 'on', { cls: 'stretta' }),
      el.box(pre + '1', o.x + w3 + 10, o.y + 64, w3, 54, 'consumatore C1', s.C1, st(a('1'), s.guasto), { cls: 'stretta' }),
      el.box(pre + '2', o.x + 2 * (w3 + 10), o.y + 64, w3, 54, 'consumatore C2', s.C2, a('2') ? 'att' : s.C2 === 'ha rimosso' ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'q', o.x, o.y + 128, o.w, 54, 'ultimo controllo di C1 · elementi > 0', s.pred, s.pred === 'saltato' ? 'err' : a('q') ? 'att' : s.pred === 'da ricontrollare' ? 'zero' : 'on', { cls: 'stretta' })
    ];
  };
  return { esito, traccia, quadro };
})();
SL.registra('5.6.3', {
  titolo: 'Attendere una condizione sotto mutex',
  obiettivo: 'Obiettivo: seguire il rilascio e la riacquisizione del mutex e spiegare perché il consumatore deve verificare il predicato a ogni ritorno dall’attesa.',
  concetti: [['lente', 'Un predicato: vero oppure falso'], ['coda', 'La sospensione con rilascio del mutex'], ['riproduci', 'Dopo il risveglio il controllo si ripete']],
  filigrana: ['lente', 'coda', 'lucchetto'],
  richiami: {
    carte: [
      { sim: 'lucchetto', da: 'Dall’unità 5.6.2', t: 'L’attesa in possesso di un lock', d: 'Un thread in attesa di un evento deve lasciare libere le risorse necessarie al thread che lo produce.' },
      { sim: 'conflitto', da: 'Dall’unità 5.5.7', t: 'Lo schema «controlla e poi agisci»', d: 'Controllo e azione vanno eseguiti insieme sotto il medesimo lock.' },
      { sim: 'coda', da: 'Dall’unità 5.1.4', t: 'Bloccato e risvegliato', d: 'Un thread bloccato non usa il processore. Dopo il risveglio deve attendere il proprio turno.' }
    ],
    domanda: { d: 'Prima di proseguire: un thread controlla una coda sotto mutex, la trova vuota e rilascia il mutex. In seguito lo riacquisisce. Quale informazione ha sulla coda?', o: [
      { t: 'Per sapere se è ancora vuota deve ricontrollarla', ok: true, fb: 'Mentre il mutex era libero, altri thread possono averla modificata.' },
      { t: 'È ancora vuota', fb: 'Un produttore può avere depositato nel frattempo.' },
      { t: 'Contiene un elemento', fb: 'Nessuna garanzia lo assicura. La coda va controllata nuovamente.' }
    ] }
  },
  idea: {
    titolo: 'L’attesa di una condizione vera',
    termini: ['predicato', 'variabile di condizione', 'pthread_cond_wait'],
    testo: [
      'Prima di prelevare un elemento, un consumatore verifica che la coda contenga almeno un dato. La condizione «elementi > 0» è un [[predicato]], cioè un’espressione che, nello stato considerato, è vera o falsa. Anche «il saldo copre l’importo richiesto» e «tutti i lavoratori hanno terminato» sono predicati.',
      'Tutti i thread che modificano la coda usano lo stesso mutex. Il consumatore lo tiene dal controllo fino al prelievo, così nessun altro può sottrargli il dato fra le due operazioni. Se trova la coda vuota, però, deve lasciare entrare il produttore. Rilasciare il mutex e soltanto più tardi mettersi in attesa rischia di perdere il segnale emesso nel frattempo.',
      'Una [[variabile di condizione]] offre un punto di attesa. Il consumatore chiama [[pthread_cond_wait]] mentre possiede il mutex. Il rilascio del mutex e l’ingresso in attesa sono atomici rispetto a chi acquisisce quel mutex e poi segnala. Il produttore può quindi entrare, depositare il dato, segnalare e infine rilasciare il mutex. Una segnalazione senza thread in attesa non si conserva per il futuro.',
      { fig: 'scena', w: 720, h: 190, titolo: 'C2 precede C1 dopo il segnale', nota: 'Il segnale è stato emesso quando la coda conteneva un elemento. Al turno di C1 la coda è di nuovo vuota.', els: SL.unita563.quadro('g', SL.unita563.traccia({ primo: 'c2', modo: 'while' })[4], { x: 10, y: 4, w: 700 }) },
      'La chiamata di attesa ritorna con successo solo dopo che il consumatore ha riacquisito il mutex. Il segnale non gli riserva il dato. Dopo il rilascio del produttore può entrare per primo un altro consumatore e svuotare la coda. POSIX ammette anche un risveglio spurio, cioè un ritorno dall’attesa senza che sia necessario un segnale.',
      'Il consumatore acquisisce il mutex e ripete «finché elementi = 0, attendi». Ogni volta che l’attesa ritorna, il ciclo verifica di nuovo la coda. Appena trova un dato, il consumatore lo preleva e rilascia il mutex. Con un solo «se» il programma passerebbe direttamente dall’attesa al prelievo, anche a coda vuota.'
    ]
  },
  esperimento: {
    faremo: [
      'C1 trova la coda vuota e attende. Nelle prime due sequenze P deposita un elemento e segnala. Può rientrare per primo C1 oppure precederlo C2. Nella terza sequenza C1 si risveglia prima che P intervenga.',
      'Il secondo controllo seleziona il ciclo oppure la verifica singola. La traccia termina al primo prelievo di C1, al ritorno in attesa o al tentativo non valido.'
    ],
    vedrai: [
      ['coda', 'La coda, il mutex e la condizione', 'In alto: gli elementi in coda, il proprietario del mutex, e il thread in attesa sulla condizione.'],
      ['thread', 'I thread', 'Al centro: lo stato del produttore P e dei consumatori C1 e C2.'],
      ['lente', 'Il predicato', 'In basso: il valore di elementi > 0 secondo l’ultimo controllo di C1.']
    ]
  },
  lab: {
    titolo: 'La coda al risveglio di C1',
    scena: { w: 860, h: 194 },
    atti: ['L’attesa', 'Il risveglio', 'La ripresa', 'L’esito'],
    controlli: [
      { id: 'primo', tipo: 'scelta', eti: 'Sequenza', opzioni: [['c1', 'segnale e rientro di C1'], ['c2', 'segnale e prelievo di C2 prima di C1'], ['spurio', 'risveglio spurio prima del deposito']], valore: 'c2' },
      { id: 'modo', tipo: 'scelta', eti: 'Al ritorno C1', opzioni: [['while', 'ripete il controllo del predicato (ciclo)'], ['if', 'prosegue senza nuovo controllo (se)']], valore: 'while' }
    ],
    nota: 'Ogni consumatore può prelevare un solo elemento. Il riquadro del predicato riporta il controllo di C1 prima dell’eventuale prelievo.',
    previsione: {
      domanda: (p) => 'C1 attende su una coda vuota. ' + (p.primo === 'spurio' ? 'C1 si risveglia e riacquisisce il mutex prima che P depositi.' : 'P deposita un elemento, segnala e rilascia il mutex. ' + (p.primo === 'c1' ? 'C1 rientra per primo.' : 'C2 rimuove l’elemento prima che C1 rientri.')) + ' C1 ' + (p.modo === 'while' ? 'ricontrolla il predicato nel ciclo.' : 'prosegue senza ricontrollare il predicato.') + ' Che cosa fa C1?',
      opzioni: () => [['rimuove', 'La rimozione dell’elemento'], ['attende', 'Il ritorno in attesa'], ['errore', 'Un tentativo di prelievo a coda vuota']]
    },
    confronto: (pred, esito, p) => {
      const azioni = { rimuove: 'prelievo riuscito', attende: 'ritorno in attesa', errore: 'tentativo a vuoto' };
      return 'Previsione: ' + azioni[pred] + '. Esito: ' + azioni[esito] + '. ' + (p.primo === 'c1' ? 'C1 trova ancora il dato.' : (p.primo === 'spurio' ? 'P deve ancora depositare.' : 'C2 ha già prelevato il dato.') + (p.modo === 'while' ? ' Il ciclo riporta C1 in attesa.' : ' Il controllo singolo lascia passare C1 anche a coda vuota.'));
    },
    costruisci(p) {
      const U = SL.unita563, T = U.traccia(p);
      const passi = T.map((s) => Object.assign({ atto: s.atto, titolo: s.titolo, testo: s.testo, hud: [['Elementi', String(s.n), 'a'], ['Mutex', s.mutex ? 'di ' + s.mutex : 'libero'], ['Controllo di C1', s.pred, 'c']], els: U.quadro('b', s, { x: 20, y: 4, w: 820 }) }, s.extra || {}));
      return { passi, esito: U.esito(p) };
    }
  },
  bilancio: {
    regola: [
      'L’attesa su una condizione rilascia il mutex e sospende il thread in un’unica operazione atomica. Al ritorno il thread possiede di nuovo il mutex.',
      'L’attesa va scritta all’interno di un ciclo: finché il predicato è falso, il thread attende. Il predicato va verificato nuovamente a ogni ritorno.'
    ],
    errori: [
      ['Scambiare il segnale per una garanzia.', 'Il predicato può essere tornato falso. Il risveglio può anche essere spurio.'],
      ['Proteggere l’attesa con un «se».', 'Dopo il risveglio il thread proseguirebbe senza verificare se la condizione vale ancora.'],
      ['Valutare il predicato senza mutex.', 'La coda potrebbe cambiare fra il controllo e l’azione.']
    ],
    saFare: ['Seguire mutex e condizione durante un’attesa.', 'Spiegare per quale ragione l’attesa rilascia il mutex.', 'Scrivere l’attesa all’interno di un ciclo sul predicato.'],
    esercizi: [
      { d: 'Per quale ragione l’attesa su una variabile di condizione rilascia il mutex?', guida: 'Si scelga la risposta.', o: [
        { t: 'Per consentire l’ingresso al thread che deve rendere vero il predicato', ok: true, fb: 'Il produttore richiede il mutex per depositare.' },
        { t: 'Per risparmiare memoria', fb: 'Un mutex occupa la medesima memoria da libero e da occupato.' },
        { t: 'Un mutex scade dopo un certo tempo', fb: 'Un mutex resta in possesso del proprietario fino al rilascio.' }] },
      { d: 'Una coda è vuota e 3 consumatori sono in attesa sulla medesima condizione. Un produttore deposita 1 elemento e li risveglia tutti e tre. Ognuno ripete il controllo nel ciclo e preleva al massimo un elemento. Nessun altro deposito avviene nel frattempo. Quanti tornano ad attendere?', segnaposto: 'Un numero', giuste: ['2', 'due'],
        ok: 'Il primo consumatore che ottiene il mutex rimuove l’elemento. Gli altri due trovano la coda vuota.',
        diagnosi: [
          { se: ['0', 'zero', 'nessuno'], msg: 'L’elemento è uno solo, ed è rimosso dal primo consumatore che ottiene il mutex.' },
          { se: ['3', 'tre'], msg: 'Il primo consumatore che ottiene il mutex trova l’elemento e lo rimuove.' },
          { se: ['1', 'uno'], msg: 'Uno è il consumatore che rimuove. Gli altri trovano la coda vuota.' }
        ],
        altro: 'Il numero è diverso. Si contino i consumatori che trovano il predicato vero.',
        indizi: ['L’elemento depositato è uno.', 'Un solo consumatore trova elementi > 0.', '3 − 1 = 2.'],
        svolgimento: ['Consumatori risvegliati: 3.', 'Trovano un elemento: 1.', 'Tornano ad attendere: 2.'] },
      { d: 'Il consumatore ha acquisito il mutex. Come deve attendere se vuole prelevare un dato?', guida: 'Si scelga la risposta.', o: [
        { t: 'Finché elementi vale 0, attesa sulla condizione', ok: true, fb: 'Il ciclo verifica nuovamente il predicato a ogni risveglio.' },
        { t: 'Se elementi vale 0, attesa sulla condizione', fb: 'Dopo il risveglio il thread proseguirebbe senza nuovo controllo.' },
        { t: 'Attesa sulla condizione, senza esaminare elementi', fb: 'Anche con un dato disponibile, il consumatore potrebbe attendere inutilmente una nuova segnalazione.' }] }
    ],
    sfida: ['cslez5_6_03_classical_sync', 'Posti occupati, prenotazioni e blocchi']
  }
});
